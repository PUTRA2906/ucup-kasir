-- ============================================================
-- Payroll: auto-post jurnal PEMBAYARAN gaji
-- Tanggal: 2026-12-01
--
-- Sebelumnya post_payroll_journal() hanya mencatat jurnal beban:
--     Debit  Beban Gaji
--     Kredit Hutang Gaji
-- lalu langsung menandai slip "Dibayar". Akibatnya tidak ada jurnal
-- kas keluar saat gaji dibayarkan: saldo Hutang Gaji terus menumpuk
-- dan Kas/Bank tidak pernah berkurang (laporan arus kas & neraca jadi
-- tidak mencerminkan pembayaran gaji yang nyata).
--
-- Perbaikan:
--   Jurnal 1 (beban/akrual) : Debit Beban Gaji  / Kredit Hutang Gaji
--   Jurnal 2 (pembayaran)   : Debit Hutang Gaji / Kredit Kas
--
-- Keduanya memakai reference_type = 'payroll' dengan reference_id = id
-- slip, sehingga dapat ditemukan bersama. payrolls.journal_entry_id
-- menyimpan id jurnal beban (kompatibel dengan data & kode lama).
-- delete_payroll() diperluas agar menghapus kedua jurnal sekaligus.
-- Migrasi ini juga mem-backfill jurnal pembayaran untuk slip lama yang
-- sudah "paid" tetapi belum punya jurnal pembayaran.
-- ============================================================

-- ------------------------------------------------------------
-- 1) post_payroll_journal: catat jurnal beban + jurnal pembayaran
-- ------------------------------------------------------------
create or replace function public.post_payroll_journal(p_payroll_id uuid)
returns payrolls
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
DECLARE
  v_store_id uuid;
  v_payroll RECORD;
  v_journal_id uuid;
  v_payment_journal_id uuid;
  v_journal_number TEXT;
  v_payment_number TEXT;
  v_expense_account uuid;
  v_liability_account uuid;
  v_liability_code TEXT;
  v_liability_name TEXT;
  v_cash_account uuid;
  v_cash_code TEXT;
  v_cash_name TEXT;
  v_journal_count BIGINT;
  v_result payrolls;
BEGIN
  if not public.has_permission('hr.write') then
    raise exception 'Akses ditolak: butuh permission hr.write' using errcode = '42501';
  end if;

  v_store_id := public.current_store_id();

  -- Ambil data payroll (kunci baris agar dua permintaan bayar bersamaan
  -- tidak bisa sama-sama lolos dan memposting jurnal ganda).
  SELECT p.*, e.name as employee_name
  INTO v_payroll
  FROM payrolls p
  JOIN employees e ON e.id = p.employee_id
  WHERE p.id = p_payroll_id AND p.store_id = v_store_id
  FOR UPDATE OF p;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Slip gaji tidak ditemukan';
  END IF;

  IF v_payroll.status = 'paid' THEN
    RAISE EXCEPTION 'Slip gaji sudah dibayar';
  END IF;

  IF v_payroll.total_net <= 0 THEN
    RAISE EXCEPTION 'Gaji bersih harus lebih dari 0';
  END IF;

  -- Cari akun biaya gaji (beban)
  SELECT id INTO v_expense_account
  FROM chart_of_accounts
  WHERE store_id = v_store_id
    AND type = 'beban'
    AND (LOWER(name) LIKE '%gaji%' OR LOWER(name) LIKE '%salary%')
  ORDER BY created_at
  LIMIT 1;

  IF v_expense_account IS NULL THEN
    RAISE EXCEPTION 'Akun biaya gaji tidak ditemukan. Buat dulu akun dengan tipe Beban dan nama mengandung "Gaji"';
  END IF;

  -- Cari akun hutang gaji (kewajiban)
  SELECT id, code, name INTO v_liability_account, v_liability_code, v_liability_name
  FROM chart_of_accounts
  WHERE store_id = v_store_id
    AND type = 'kewajiban'
    AND (LOWER(name) LIKE '%hutang%' AND LOWER(name) LIKE '%gaji%')
  ORDER BY created_at
  LIMIT 1;

  IF v_liability_account IS NULL THEN
    RAISE EXCEPTION 'Akun hutang gaji tidak ditemukan. Buat dulu akun dengan tipe Kewajiban dan nama mengandung "Hutang Gaji"';
  END IF;

  -- Cari akun kas untuk pembayaran gaji
  SELECT id, code, name INTO v_cash_account, v_cash_code, v_cash_name
  FROM chart_of_accounts
  WHERE store_id = v_store_id
    AND code = '1-1000'
    AND is_active = true
  LIMIT 1;

  IF v_cash_account IS NULL THEN
    RAISE EXCEPTION 'Akun Kas (1-1000) tidak ditemukan atau tidak aktif. Lengkapi Chart of Accounts terlebih dahulu';
  END IF;

  -- Nomor jurnal berurutan untuk dua entri (beban lalu pembayaran)
  SELECT COUNT(*) INTO v_journal_count
  FROM journal_entries WHERE store_id = v_store_id;

  v_journal_number := 'JV-' || to_char(now(), 'YYYYMMDD') || '-' ||
    LPAD((v_journal_count + 1)::TEXT, 4, '0');
  v_payment_number := 'JV-' || to_char(now(), 'YYYYMMDD') || '-' ||
    LPAD((v_journal_count + 2)::TEXT, 4, '0');

  -- ----------------------------------------------------------
  -- Jurnal 1 — Beban gaji (akrual)
  --   Debit  Beban Gaji
  --   Kredit Hutang Gaji
  -- ----------------------------------------------------------
  v_journal_id := gen_random_uuid();

  INSERT INTO journal_entries (
    id, store_id, journal_number, entry_date,
    description, reference_type, reference_id,
    created_at, updated_at
  ) VALUES (
    v_journal_id, v_store_id, v_journal_number, (now() at time zone 'Asia/Jakarta')::date,
    'Beban gaji ' || v_payroll.employee_name || ' periode ' ||
      v_payroll.period_start || ' s/d ' || v_payroll.period_end,
    'payroll', p_payroll_id,
    now(), now()
  );

  INSERT INTO journal_lines (
    id, store_id, journal_id, account_id,
    account_code, account_name,
    debit, credit, created_at
  )
  SELECT
    gen_random_uuid(), v_store_id, v_journal_id, v_expense_account,
    coa.code, coa.name,
    v_payroll.total_net, 0, now()
  FROM chart_of_accounts coa
  WHERE coa.id = v_expense_account;

  INSERT INTO journal_lines (
    id, store_id, journal_id, account_id,
    account_code, account_name,
    debit, credit, created_at
  )
  SELECT
    gen_random_uuid(), v_store_id, v_journal_id, v_liability_account,
    coa.code, coa.name,
    0, v_payroll.total_net, now()
  FROM chart_of_accounts coa
  WHERE coa.id = v_liability_account;

  -- ----------------------------------------------------------
  -- Jurnal 2 — Pembayaran gaji (kas keluar)
  --   Debit  Hutang Gaji
  --   Kredit Kas
  -- ----------------------------------------------------------
  v_payment_journal_id := gen_random_uuid();

  INSERT INTO journal_entries (
    id, store_id, journal_number, entry_date,
    description, reference_type, reference_id,
    created_at, updated_at
  ) VALUES (
    v_payment_journal_id, v_store_id, v_payment_number, (now() at time zone 'Asia/Jakarta')::date,
    'Pembayaran gaji ' || v_payroll.employee_name || ' periode ' ||
      v_payroll.period_start || ' s/d ' || v_payroll.period_end,
    'payroll', p_payroll_id,
    now(), now()
  );

  INSERT INTO journal_lines (
    id, store_id, journal_id, account_id,
    account_code, account_name,
    debit, credit, created_at
  ) VALUES (
    gen_random_uuid(), v_store_id, v_payment_journal_id, v_liability_account,
    v_liability_code, v_liability_name,
    v_payroll.total_net, 0, now()
  );

  INSERT INTO journal_lines (
    id, store_id, journal_id, account_id,
    account_code, account_name,
    debit, credit, created_at
  ) VALUES (
    gen_random_uuid(), v_store_id, v_payment_journal_id, v_cash_account,
    v_cash_code, v_cash_name,
    0, v_payroll.total_net, now()
  );

  -- Update payroll
  UPDATE payrolls
  SET status = 'paid',
      journal_entry_id = v_journal_id,
      paid_at = now(),
      updated_at = now()
  WHERE id = p_payroll_id
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$function$;

comment on function public.post_payroll_journal(uuid) is
'Bayar slip gaji + posting dua jurnal: (1) Debit Beban Gaji / Kredit Hutang Gaji,
(2) Debit Hutang Gaji / Kredit Kas. Slip ditandai paid.';

-- ------------------------------------------------------------
-- 2) delete_payroll: hapus jurnal beban + pembayaran
-- ------------------------------------------------------------
create or replace function public.delete_payroll(p_payroll_id uuid)
returns boolean
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
DECLARE
  v_store_id uuid;
BEGIN
  if not public.has_permission('hr.write') then
    raise exception 'Akses ditolak: butuh permission hr.write' using errcode = '42501';
  end if;

  v_store_id := public.current_store_id();

  IF NOT EXISTS (
    SELECT 1 FROM payrolls WHERE id = p_payroll_id AND store_id = v_store_id
  ) THEN
    RAISE EXCEPTION 'Slip gaji tidak ditemukan';
  END IF;

  -- Hapus semua jurnal milik slip ini (jurnal beban + jurnal pembayaran).
  -- journal_lines ikut terhapus via ON DELETE CASCADE.
  DELETE FROM journal_entries
  WHERE store_id = v_store_id
    AND reference_type = 'payroll'
    AND reference_id = p_payroll_id;

  -- Kompatibilitas data lama: jurnal yang terhubung lewat
  -- payrolls.journal_entry_id tetapi belum punya reference_id.
  DELETE FROM journal_entries je
  USING payrolls p
  WHERE p.id = p_payroll_id
    AND p.store_id = v_store_id
    AND p.journal_entry_id = je.id;

  DELETE FROM payrolls WHERE id = p_payroll_id AND store_id = v_store_id;

  RETURN true;
END;
$function$;

comment on function public.delete_payroll(uuid) is
'Hapus slip gaji beserta seluruh jurnal payroll-nya (beban + pembayaran).';

-- ------------------------------------------------------------
-- 3) Backfill: jurnal pembayaran untuk slip "paid" lama
-- ------------------------------------------------------------
-- Slip lama yang sudah dibayar sebelum migrasi ini hanya punya jurnal
-- beban, sehingga Hutang Gaji tidak pernah terbayar di buku besar.
-- Buatkan jurnal pembayaran (Debit Hutang Gaji / Kredit Kas) untuk
-- slip tersebut. Periode yang sudah ditutup dilewati.
do $do$
declare
  r record;
  v_liability_account uuid;
  v_liability_code text;
  v_liability_name text;
  v_cash record;
  v_journal_id uuid;
  v_journal_number text;
  v_paid_date date;
begin
  for r in
    select p.*, e.name as employee_name
    from public.payrolls p
    join public.employees e on e.id = p.employee_id
    where p.status = 'paid'
      -- sudah punya jurnal beban (kredit Hutang Gaji)
      and exists (
        select 1
        from public.journal_entries je
        join public.journal_lines jl on jl.journal_id = je.id
        where je.reference_type = 'payroll'
          and je.reference_id = p.id
          and jl.account_code = '2-2100'
          and jl.credit > 0
      )
      -- belum punya jurnal pembayaran (debit Hutang Gaji)
      and not exists (
        select 1
        from public.journal_entries je
        join public.journal_lines jl on jl.journal_id = je.id
        where je.reference_type = 'payroll'
          and je.reference_id = p.id
          and jl.account_code = '2-2100'
          and jl.debit > 0
      )
    order by p.created_at
  loop
    v_paid_date := coalesce(
      (r.paid_at at time zone 'Asia/Jakarta')::date,
      (now() at time zone 'Asia/Jakarta')::date
    );

    -- Jangan sentuh periode yang sudah ditutup.
    if public.check_period_closed(v_paid_date, r.store_id) then
      raise notice 'Lewati backfill jurnal pembayaran payroll % (periode % tertutup)',
        r.period_code, v_paid_date;
      continue;
    end if;

    select id, code, name
      into v_liability_account, v_liability_code, v_liability_name
    from public.chart_of_accounts
    where store_id = r.store_id
      and code = '2-2100'
    limit 1;

    select id, code, name into v_cash
    from public.chart_of_accounts
    where store_id = r.store_id
      and code = '1-1000'
      and is_active = true
    limit 1;

    if v_liability_account is null or v_cash.id is null then
      raise notice 'Lewati backfill jurnal pembayaran payroll % (akun Hutang Gaji/Kas tidak ada)',
        r.period_code;
      continue;
    end if;

    v_journal_id := gen_random_uuid();
    v_journal_number := 'JV-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(
      (select count(*) + 1 from public.journal_entries where store_id = r.store_id)::text,
      4, '0'
    );

    insert into public.journal_entries (
      id, store_id, journal_number, entry_date,
      description, reference_type, reference_id, created_at, updated_at
    ) values (
      v_journal_id, r.store_id, v_journal_number, v_paid_date,
      'Pembayaran gaji ' || r.employee_name || ' periode ' ||
        r.period_start || ' s/d ' || r.period_end,
      'payroll', r.id, now(), now()
    );

    insert into public.journal_lines (
      id, store_id, journal_id, account_id, account_code, account_name,
      debit, credit, created_at
    ) values (
      gen_random_uuid(), r.store_id, v_journal_id, v_liability_account,
      v_liability_code, v_liability_name, r.total_net, 0, now()
    );

    insert into public.journal_lines (
      id, store_id, journal_id, account_id, account_code, account_name,
      debit, credit, created_at
    ) values (
      gen_random_uuid(), r.store_id, v_journal_id, v_cash.id,
      v_cash.code, v_cash.name, 0, r.total_net, now()
    );
  end loop;
end;
$do$;

-- ------------------------------------------------------------
-- 4) Hardening: RPC payroll hanya untuk user terautentikasi
-- ------------------------------------------------------------
revoke all on function public.post_payroll_journal(uuid) from public, anon;
revoke all on function public.delete_payroll(uuid) from public, anon;
grant execute on function public.post_payroll_journal(uuid) to authenticated, service_role;
grant execute on function public.delete_payroll(uuid) to authenticated, service_role;
