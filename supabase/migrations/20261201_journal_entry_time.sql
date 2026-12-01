-- ============================================================
-- Jurnal Umum: simpan jam & menit, dan jamin waktu konsisten
--
-- Konvensi `journal_entries.entry_date` (sudah dipakai di seluruh app):
--   bagian TANGGAL UTC = tanggal bisnis, bagian JAM = jam bisnis (WIB),
--   disimpan sebagai pseudo-UTC (tanggal bisnis + jam WIB apa adanya).
--
-- Perubahan:
--   1) Backfill baris lama: jam = jam WIB dari created_at (tanggal tetap).
--   2) Trigger normalisasi:
--        - entry_date tepat 00:00 -> tanggal + jam WIB saat posting
--        - jurnal otomatis (bukan manual/adjusting) -> tanggal + jam WIB
--          dari entry_date (konversi instan -> jam lokal)
--      Dengan ini tidak ada lagi jurnal yang tersimpan tanpa jam.
--   3) post_journal / post_adjusting_journal menerima p_entry_time (jam pilihan
--      pengguna) sehingga jam yang tampil = jam yang dipilih saat posting.
-- ============================================================

-- ------------------------------------------------------------
-- 1) Backfill data lama ke jam WIB (tanggal bisnis tidak berubah)
--    Trigger "prevent closed period" dimatikan sementara: backfill hanya
--    memperbaiki jam, bukan mengubah tanggal/periode.
-- ------------------------------------------------------------
alter table public.journal_entries disable trigger trg_prevent_closed_period_journal;

update public.journal_entries je
set entry_date = (
      (je.entry_date at time zone 'UTC')::date
      + (je.created_at at time zone 'Asia/Jakarta')::time
    ) at time zone 'UTC'
where (je.entry_date at time zone 'UTC')::time
      <> (je.created_at at time zone 'Asia/Jakarta')::time;

alter table public.journal_entries enable trigger trg_prevent_closed_period_journal;

-- ------------------------------------------------------------
-- 2) Trigger normalisasi waktu jurnal
-- ------------------------------------------------------------
create or replace function public.normalize_journal_entry_time()
returns trigger
language plpgsql
set search_path to 'public', 'pg_temp'
as $function$
begin
  -- Jurnal manual/penyesuaian: jam sudah dikirim RPC (p_entry_time), biarkan.
  if coalesce(NEW.reference_type, 'manual') in ('manual', 'adjusting') then
    return NEW;
  end if;

  -- Jangan bergantung pada timezone sesi (Supabase = UTC, tetapi eksplisit).
  if (NEW.entry_date at time zone 'UTC')::time = time '00:00:00' then
    -- Caller mengirim tanggal saja -> pertahankan tanggal bisnis, isi jam WIB sekarang
    NEW.entry_date := (
      (NEW.entry_date at time zone 'UTC')::date
      + (now() at time zone 'Asia/Jakarta')::time
    ) at time zone 'UTC';
  else
    -- Instan waktu nyata -> simpan tanggal + jam WIB apa adanya (pseudo-UTC)
    NEW.entry_date := (NEW.entry_date at time zone 'Asia/Jakarta') at time zone 'UTC';
  end if;
  return NEW;
end;
$function$;

drop trigger if exists trg_normalize_journal_entry_time on public.journal_entries;
create trigger trg_normalize_journal_entry_time
  before insert on public.journal_entries
  for each row execute function public.normalize_journal_entry_time();

-- ------------------------------------------------------------
-- 3) post_journal: tambah p_entry_time
-- ------------------------------------------------------------
drop function if exists public.post_journal(date, text, jsonb);

create or replace function public.post_journal(
  p_entry_date date,
  p_description text,
  p_lines jsonb,
  p_entry_time time default null
)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_journal_id uuid;
  v_line jsonb;
  v_total_debit numeric := 0;
  v_total_credit numeric := 0;
  v_account chart_of_accounts%ROWTYPE;
  v_store_id uuid;
  v_entry_timestamp timestamptz;
begin
  if not public.has_permission('finance.write') then
    raise exception 'Akses ditolak: butuh permission finance.write' using errcode = '42501';
  end if;

  v_store_id := public.current_store_id();

  if v_store_id is null then
    raise exception 'Tidak ada sesi pengguna';
  end if;

  if check_period_closed(p_entry_date, v_store_id) then
    raise exception 'Periode % sudah ditutup. Buka kembali periode tersebut sebelum mencatat jurnal.',
      p_entry_date;
  end if;

  if p_lines is null or jsonb_array_length(p_lines) = 0 then
    raise exception 'Jurnal harus memiliki minimal 1 baris';
  end if;

  if p_description is null or trim(p_description) = '' then
    raise exception 'Deskripsi jurnal wajib diisi';
  end if;

  for v_line in select * from jsonb_array_elements(p_lines)
  loop
    select * into v_account
    from chart_of_accounts
    where id = (v_line->>'account_id')::uuid
      and store_id = v_store_id;

    if not found then
      raise exception 'Akun tidak ditemukan';
    end if;

    if not v_account.is_active then
      raise exception 'Akun % tidak aktif', v_account.name;
    end if;

    v_total_debit := v_total_debit + coalesce((v_line->>'debit')::numeric, 0);
    v_total_credit := v_total_credit + coalesce((v_line->>'credit')::numeric, 0);
  end loop;

  if v_total_debit <= 0 and v_total_credit <= 0 then
    raise exception 'Jurnal harus memiliki nilai debit atau kredit';
  end if;

  if round(v_total_debit, 2) <> round(v_total_credit, 2) then
    raise exception 'Total debit (%) tidak sama dengan total kredit (%)',
      v_total_debit, v_total_credit;
  end if;

  -- Jam pilihan pengguna (WIB) atau jam posting saat ini.
  -- Dikonversi eksplisit ke UTC agar bagian jam tersimpan literal apa pun
  -- timezone sesi database.
  v_entry_timestamp := (p_entry_date::date
    + coalesce(p_entry_time, (now() at time zone 'Asia/Jakarta')::time)) at time zone 'UTC';

  insert into journal_entries (store_id, entry_date, description, reference_type)
  values (v_store_id, v_entry_timestamp, p_description, 'manual')
  returning id into v_journal_id;

  for v_line in select * from jsonb_array_elements(p_lines)
  loop
    select * into v_account
    from chart_of_accounts
    where id = (v_line->>'account_id')::uuid
      and store_id = v_store_id;

    insert into journal_lines (store_id, journal_id, account_id, account_code, account_name,
                                debit, credit)
    values (v_store_id, v_journal_id, v_account.id, v_account.code, v_account.name,
            coalesce((v_line->>'debit')::numeric, 0),
            coalesce((v_line->>'credit')::numeric, 0));
  end loop;

  return v_journal_id;
end;
$function$;

revoke all on function public.post_journal(date, text, jsonb, time) from public, anon;
grant execute on function public.post_journal(date, text, jsonb, time) to authenticated, service_role;

-- ------------------------------------------------------------
-- 4) post_adjusting_journal: tambah p_entry_time
-- ------------------------------------------------------------
drop function if exists public.post_adjusting_journal(date, text, jsonb);

create or replace function public.post_adjusting_journal(
  p_entry_date date,
  p_description text,
  p_lines jsonb,
  p_entry_time time default null
)
returns uuid
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_journal_id uuid;
  v_line jsonb;
  v_total_debit numeric := 0;
  v_total_credit numeric := 0;
  v_account chart_of_accounts%ROWTYPE;
  v_store_id uuid;
  v_entry_timestamp timestamptz;
begin
  if not public.has_permission('finance.write') then
    raise exception 'Akses ditolak: butuh permission finance.write' using errcode = '42501';
  end if;

  v_store_id := public.current_store_id();

  if v_store_id is null then
    raise exception 'Tidak ada sesi pengguna';
  end if;

  if check_period_closed(p_entry_date, v_store_id) then
    raise exception 'Periode % sudah ditutup. Buka kembali periode tersebut sebelum mencatat jurnal penyesuaian.',
      p_entry_date;
  end if;

  if p_lines is null or jsonb_array_length(p_lines) = 0 then
    raise exception 'Jurnal penyesuaian harus memiliki minimal 1 baris';
  end if;

  if p_description is null or trim(p_description) = '' then
    raise exception 'Keterangan jurnal penyesuaian wajib diisi';
  end if;

  for v_line in select * from jsonb_array_elements(p_lines)
  loop
    select * into v_account
    from chart_of_accounts
    where id = (v_line->>'account_id')::uuid
      and store_id = v_store_id;

    if not found then
      raise exception 'Akun tidak ditemukan';
    end if;

    if not v_account.is_active then
      raise exception 'Akun % tidak aktif', v_account.name;
    end if;

    v_total_debit := v_total_debit + coalesce((v_line->>'debit')::numeric, 0);
    v_total_credit := v_total_credit + coalesce((v_line->>'credit')::numeric, 0);
  end loop;

  if v_total_debit <= 0 and v_total_credit <= 0 then
    raise exception 'Jurnal penyesuaian harus memiliki nilai debit atau kredit';
  end if;

  if round(v_total_debit, 2) <> round(v_total_credit, 2) then
    raise exception 'Total debit (%) tidak sama dengan total kredit (%)',
      v_total_debit, v_total_credit;
  end if;

  v_entry_timestamp := p_entry_date::date
    + coalesce(p_entry_time, (now() at time zone 'Asia/Jakarta')::time);

  insert into journal_entries (store_id, entry_date, description, reference_type)
  values (v_store_id, v_entry_timestamp, p_description, 'adjusting')
  returning id into v_journal_id;

  for v_line in select * from jsonb_array_elements(p_lines)
  loop
    select * into v_account
    from chart_of_accounts
    where id = (v_line->>'account_id')::uuid
      and store_id = v_store_id;

    insert into journal_lines (store_id, journal_id, account_id, account_code, account_name,
                                debit, credit)
    values (v_store_id, v_journal_id, v_account.id, v_account.code, v_account.name,
            coalesce((v_line->>'debit')::numeric, 0),
            coalesce((v_line->>'credit')::numeric, 0));
  end loop;

  return v_journal_id;
end;
$function$;

revoke all on function public.post_adjusting_journal(date, text, jsonb, time) from public, anon;
grant execute on function public.post_adjusting_journal(date, text, jsonb, time) to authenticated, service_role;
