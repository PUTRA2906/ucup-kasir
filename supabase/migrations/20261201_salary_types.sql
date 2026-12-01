-- ============================================================
-- Opsi tipe gaji karyawan: bulanan, harian, per perjalanan
-- (+ 'mingguan' legacy tetap diizinkan agar data lama tidak rusak)
-- ============================================================

-- 1) Perluas CHECK salary_type karyawan
alter table public.employees drop constraint if exists employees_salary_type_check;
alter table public.employees add constraint employees_salary_type_check
  check (salary_type = any (array['bulanan', 'harian', 'mingguan', 'per_perjalanan']));

-- 2) Simpan tipe gaji pada slip agar label cetak & rekap benar
alter table public.payrolls add column if not exists salary_type text;

update public.payrolls p
set salary_type = case
  when exists (
    select 1 from public.payroll_delivery_items pdi where pdi.payroll_id = p.id
  ) then 'per_perjalanan'
  else 'bulanan'
end
where p.salary_type is null;

alter table public.payrolls alter column salary_type set default 'bulanan';
alter table public.payrolls alter column salary_type set not null;
alter table public.payrolls drop constraint if exists payrolls_salary_type_check;
alter table public.payrolls add constraint payrolls_salary_type_check
  check (salary_type = any (array['bulanan', 'harian', 'mingguan', 'per_perjalanan']));

-- 3) generate_payroll_for_employee: bulanan / harian
--    - bulanan: base_salary per periode
--    - harian : upah harian × jumlah hari (p_days, fallback hitung absensi hadir)
--    - per_perjalanan: ditolak — pakai generate_payroll_from_deliveries
--    Overload lama (4 argumen) dihapus agar tidak ambigu.
drop function if exists public.generate_payroll_for_employee(uuid, date, date, numeric);

create or replace function public.generate_payroll_for_employee(
  p_employee_id uuid,
  p_period_start date,
  p_period_end date,
  p_kasbon_deduction numeric default 0,
  p_days integer default null,
  p_post_journal boolean default true
)
returns public.payrolls
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_store_id uuid := public.current_store_id();
  v_employee record;
  v_payroll_id uuid := gen_random_uuid();
  v_period_code text;
  v_salary_type text;
  v_rate numeric;
  v_days int := 0;
  v_base_total numeric := 0;
  v_incentive numeric := 0;
  v_details jsonb := '[]'::jsonb;
  v_net numeric;
  v_result public.payrolls;
begin
  if not public.has_permission('hr.write') then
    raise exception 'Akses ditolak: butuh permission hr.write' using errcode = '42501';
  end if;

  if v_store_id is null then
    raise exception 'Tidak ada sesi pengguna';
  end if;

  select e.* into v_employee
  from public.employees e
  where e.id = p_employee_id and e.store_id = v_store_id;

  if not found then
    raise exception 'Karyawan tidak ditemukan';
  end if;

  if v_employee.status <> 'aktif' or v_employee.is_active = false then
    raise exception 'Karyawan tidak aktif';
  end if;

  if p_period_start is null or p_period_end is null or p_period_start > p_period_end then
    raise exception 'Rentang tanggal tidak valid';
  end if;

  v_salary_type := coalesce(v_employee.salary_type, 'bulanan');
  v_rate := coalesce(v_employee.base_salary, 0);

  if v_salary_type = 'per_perjalanan' then
    raise exception 'Karyawan dengan upah per perjalanan dibuat dari pengiriman (pilih surat jalan).';
  end if;

  if v_salary_type = 'harian' then
    if v_rate <= 0 then
      raise exception 'Upah harian karyawan belum diisi. Lengkapi di data karyawan.';
    end if;

    if p_days is not null and p_days > 0 then
      v_days := p_days;
    else
      select count(*) into v_days
      from public.attendance a
      where a.store_id = v_store_id
        and a.employee_id = p_employee_id
        and a.attendance_date between p_period_start and p_period_end
        and a.status = 'hadir';
    end if;

    if v_days <= 0 then
      raise exception 'Jumlah hari kerja harus lebih dari 0.';
    end if;

    v_base_total := v_rate * v_days;
    v_details := jsonb_build_array(
      jsonb_build_object(
        'type', 'harian',
        'date', p_period_end,
        'do_number', '',
        'description', 'Gaji harian',
        'quantity', v_days,
        'unit_price', v_rate,
        'amount', v_base_total
      )
    );
  else
    -- bulanan (dan mingguan legacy)
    if v_rate <= 0 then
      raise exception 'Gaji pokok karyawan belum diisi. Lengkapi di data karyawan.';
    end if;
    v_base_total := v_rate;
  end if;

  v_period_code := public.generate_payroll_code();
  v_net := v_base_total + v_incentive - coalesce(p_kasbon_deduction, 0);

  insert into public.payrolls (
    id, store_id, employee_id,
    period_code, period_start, period_end,
    salary_type, base_salary, incentive_amount, kasbon_deduction, total_net,
    incentive_details,
    status, created_at, updated_at
  ) values (
    v_payroll_id, v_store_id, p_employee_id,
    v_period_code, p_period_start, p_period_end,
    v_salary_type, v_base_total, v_incentive, coalesce(p_kasbon_deduction, 0), v_net,
    v_details,
    'draft', now(), now()
  )
  returning * into v_result;

  if p_post_journal and v_net > 0 then
    v_result := public.post_payroll_journal(v_payroll_id);
  end if;

  return v_result;
end;
$function$;

-- 4) generate_payroll_from_deliveries: tandai slip sebagai per_perjalanan
create or replace function public.generate_payroll_from_deliveries(
  p_employee_id uuid,
  p_delivery_order_ids uuid[],
  p_kasbon_deduction numeric default 0,
  p_post_journal boolean default true
)
returns public.payrolls
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_store_id uuid := public.current_store_id();
  v_employee record;
  v_payroll_id uuid := gen_random_uuid();
  v_period_code text;
  v_period_start date;
  v_period_end date;
  v_incentive numeric := 0;
  v_net numeric;
  v_details jsonb := '[]'::jsonb;
  v_rows jsonb := '[]'::jsonb;
  v_do record;
  v_loader_share numeric;
  v_driver_pay numeric;
  v_item_desc text;
  v_item record;
  v_count int := 0;
  v_result public.payrolls;
begin
  if not public.has_permission('hr.write') then
    raise exception 'Akses ditolak: butuh permission hr.write' using errcode = '42501';
  end if;

  if v_store_id is null then
    raise exception 'Tidak ada sesi pengguna';
  end if;

  if p_delivery_order_ids is null or array_length(p_delivery_order_ids, 1) is null then
    raise exception 'Pilih minimal satu pengiriman.';
  end if;

  select e.* into v_employee
  from public.employees e
  where e.id = p_employee_id and e.store_id = v_store_id;

  if not found then
    raise exception 'Karyawan tidak ditemukan';
  end if;

  if v_employee.status <> 'aktif' or v_employee.is_active = false then
    raise exception 'Karyawan tidak aktif';
  end if;

  -- Pastikan semua DO valid, selesai, milik toko, dan karyawan terlibat.
  select count(*) into v_count
  from public.delivery_orders dor
  where dor.id = any(p_delivery_order_ids)
    and dor.store_id = v_store_id
    and dor.status = 'selesai'
    and (
      dor.driver_id = p_employee_id
      or exists (
        select 1 from public.delivery_loaders l
        where l.delivery_order_id = dor.id and l.employee_id = p_employee_id
      )
    );

  if v_count <> array_length(p_delivery_order_ids, 1) then
    raise exception 'Sebagian pengiriman tidak valid, belum selesai, atau bukan milik karyawan ini.';
  end if;

  -- Tolak bila ada DO yang sudah pernah dibayar untuk karyawan ini.
  if exists (
    select 1 from public.payroll_delivery_items pdi
    where pdi.delivery_order_id = any(p_delivery_order_ids)
      and pdi.employee_id = p_employee_id
  ) then
    raise exception 'Sebagian pengiriman sudah dibayarkan untuk karyawan ini.';
  end if;

  -- Rentang periode dari tanggal DO terpilih.
  select min(dor.do_date), max(dor.do_date)
  into v_period_start, v_period_end
  from public.delivery_orders dor
  where dor.id = any(p_delivery_order_ids);

  v_period_code := public.generate_payroll_code();

  for v_do in
    select
      dor.id,
      dor.do_number,
      dor.do_date,
      dor.driver_id,
      dor.driver_fee,
      coalesce((
        select sum(li.quantity * li.unit_price)
        from public.delivery_load_items li
        where li.delivery_order_id = dor.id
      ), 0) as nilai_muatan,
      (
        select count(*) from public.delivery_loaders l
        where l.delivery_order_id = dor.id
      ) as jumlah_loader,
      exists(
        select 1 from public.delivery_loaders l
        where l.delivery_order_id = dor.id and l.employee_id = p_employee_id
      ) as is_loader,
      (dor.driver_id = p_employee_id) as is_driver
    from public.delivery_orders dor
    where dor.id = any(p_delivery_order_ids)
    order by dor.do_date asc, dor.do_number asc
  loop
    v_loader_share := 0;
    v_driver_pay := 0;

    if v_do.is_loader and v_do.jumlah_loader > 0 and v_do.nilai_muatan > 0 then
      v_loader_share := ceil(v_do.nilai_muatan / v_do.jumlah_loader);
    end if;
    if v_do.is_driver then
      v_driver_pay := coalesce(v_do.driver_fee, 0);
    end if;

    if v_loader_share > 0 then
      v_rows := v_rows || jsonb_build_object(
        'delivery_order_id', v_do.id,
        'role', 'loader',
        'amount', v_loader_share
      );
      v_incentive := v_incentive + v_loader_share;
    end if;

    if v_driver_pay > 0 then
      v_rows := v_rows || jsonb_build_object(
        'delivery_order_id', v_do.id,
        'role', 'driver',
        'amount', v_driver_pay
      );
      v_incentive := v_incentive + v_driver_pay;
    end if;

    -- Deskripsi detail (gabungkan nama barang untuk loader)
    v_item_desc := '';
    if v_loader_share > 0 then
      for v_item in
        select product_name, quantity, unit_price
        from public.delivery_load_items
        where delivery_order_id = v_do.id
      loop
        if v_item_desc <> '' then v_item_desc := v_item_desc || ', '; end if;
        v_item_desc := v_item_desc || v_item.product_name || ' (' ||
                       v_item.quantity || ' x ' ||
                       to_char(v_item.unit_price, 'FM999G999G999G999') || ')';
      end loop;
    end if;

    v_details := v_details || jsonb_build_object(
      'type', case when v_do.is_driver and v_do.is_loader then 'driver'
                   when v_do.is_driver then 'driver' else 'loader' end,
      'date', v_do.do_date,
      'do_number', coalesce(v_do.do_number, substring(v_do.id::text, 1, 8)),
      'description',
        case
          when v_do.is_driver and v_do.is_loader then
            'Ongkos supir' ||
            case when v_loader_share > 0
              then ' + bongkar muat: ' || v_item_desc || ' — Dibagi ' || v_do.jumlah_loader || ' orang'
              else '' end
          when v_do.is_driver then 'Ongkos supir'
          else 'Bongkar muat: ' || v_item_desc || ' — Dibagi ' || v_do.jumlah_loader || ' orang'
        end,
      'amount', (v_loader_share + v_driver_pay)
    );
  end loop;

  if v_incentive <= 0 then
    raise exception 'Tidak ada upah yang bisa dihitung dari pengiriman terpilih.';
  end if;

  v_net := v_incentive - coalesce(p_kasbon_deduction, 0);

  -- 1) Buat baris payroll dulu.
  insert into public.payrolls (
    id, store_id, employee_id,
    period_code, period_start, period_end,
    salary_type, base_salary, incentive_amount, kasbon_deduction, total_net,
    incentive_details,
    status, created_at, updated_at
  ) values (
    v_payroll_id, v_store_id, p_employee_id,
    v_period_code, v_period_start, v_period_end,
    'per_perjalanan', 0, v_incentive, coalesce(p_kasbon_deduction, 0), v_net,
    v_details,
    'draft', now(), now()
  )
  returning * into v_result;

  -- 2) Baru simpan item pengiriman (FK payroll_id sudah terpenuhi).
  insert into public.payroll_delivery_items
    (store_id, payroll_id, delivery_order_id, employee_id, role, amount)
  select
    v_store_id, v_payroll_id, r.delivery_order_id, p_employee_id, r.role, r.amount
  from jsonb_to_recordset(v_rows)
    as r(delivery_order_id uuid, role text, amount numeric);

  -- 3) Auto jurnal (post_payroll_journal menandai slip 'paid').
  if p_post_journal and v_net > 0 then
    v_result := public.post_payroll_journal(v_payroll_id);
  end if;

  return v_result;
end;
$function$;

-- 5) Hardening: RPC payroll hanya untuk user terautentikasi
revoke execute on function public.generate_payroll_for_employee(uuid, date, date, numeric, integer, boolean) from public, anon;
revoke execute on function public.generate_payroll_from_deliveries(uuid, uuid[], numeric, boolean) from public, anon;
revoke execute on function public.get_payable_deliveries(uuid) from public, anon;
grant execute on function public.generate_payroll_for_employee(uuid, date, date, numeric, integer, boolean) to authenticated;
grant execute on function public.generate_payroll_from_deliveries(uuid, uuid[], numeric, boolean) to authenticated;
grant execute on function public.get_payable_deliveries(uuid) to authenticated;
