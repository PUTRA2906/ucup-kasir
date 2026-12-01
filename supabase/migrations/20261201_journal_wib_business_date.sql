-- ============================================================
-- Jurnal otomatis: tanggal bisnis memakai tanggal WIB, bukan UTC
--
-- Trigger normalize_journal_entry_time() mengisi jam WIB untuk baris yang
-- dikirim tanpa jam (00:00). Tetapi dua fungsi ini masih mengirim
-- CURRENT_DATE (UTC) sebagai tanggal, sehingga jurnal yang dibuat antara
-- 00:00–07:00 WIB tercatat di tanggal kemarin (tanggal UTC) padahal jamnya
-- jam WIB hari ini — pasangan tanggal+jam jadi tidak konsisten.
--
-- Perbaikan: pakai (now() at time zone 'Asia/Jakarta')::date sebagai
-- tanggal bisnis. Trigger lalu mengisi jam WIB pada tanggal yang sama.
-- ============================================================

-- ------------------------------------------------------------
-- 1) post_payroll_journal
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
  v_journal_number TEXT;
  v_expense_account uuid;
  v_liability_account uuid;
  v_result payrolls;
BEGIN
  if not public.has_permission('hr.write') then
    raise exception 'Akses ditolak: butuh permission hr.write' using errcode = '42501';
  end if;

  v_store_id := public.current_store_id();

  -- Ambil data payroll
  SELECT p.*, e.name as employee_name
  INTO v_payroll
  FROM payrolls p
  JOIN employees e ON e.id = p.employee_id
  WHERE p.id = p_payroll_id AND p.store_id = v_store_id;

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
  SELECT id INTO v_liability_account
  FROM chart_of_accounts
  WHERE store_id = v_store_id
    AND type = 'kewajiban'
    AND (LOWER(name) LIKE '%hutang%' AND LOWER(name) LIKE '%gaji%')
  ORDER BY created_at
  LIMIT 1;

  IF v_liability_account IS NULL THEN
    RAISE EXCEPTION 'Akun hutang gaji tidak ditemukan. Buat dulu akun dengan tipe Kewajiban dan nama mengandung "Hutang Gaji"';
  END IF;

  -- Generate nomor jurnal
  v_journal_number := 'JV-' || to_char(now(), 'YYYYMMDD') || '-' || LPAD(
    (SELECT COUNT(*) + 1 FROM journal_entries WHERE store_id = v_store_id)::TEXT,
    4, '0'
  );

  v_journal_id := gen_random_uuid();

  -- Insert jurnal entry (tanggal bisnis = tanggal WIB)
  INSERT INTO journal_entries (
    id, store_id, journal_number, entry_date,
    description, reference_type, reference_id,
    created_at, updated_at
  ) VALUES (
    v_journal_id, v_store_id, v_journal_number, (now() at time zone 'Asia/Jakarta')::date,
    'Pembayaran gaji ' || v_payroll.employee_name || ' periode ' ||
      v_payroll.period_start || ' s/d ' || v_payroll.period_end,
    'payroll', p_payroll_id,
    now(), now()
  );

  -- Insert journal lines
  -- Debit: Biaya Gaji (TANPA field description)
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

  -- Credit: Hutang Gaji (TANPA field description)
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

-- ------------------------------------------------------------
-- 2) auto_update_realized_profit
-- ------------------------------------------------------------
create or replace function public.auto_update_realized_profit()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
DECLARE
  v_store_id uuid;
  v_journal_id uuid;
  v_journal_number text;
  v_laba_piutang_id uuid;
  v_laba_direalisasi_id uuid;
  v_payment_profit numeric := 0;
  v_available numeric := 0;
  v_tx record;
BEGIN
  SELECT store_id, total, created_at
  INTO v_tx
  FROM transactions
  WHERE id = NEW.transaction_id;

  IF NOT FOUND THEN
    RETURN NEW;
  END IF;

  v_store_id := v_tx.store_id;

  IF NOT check_period_closed(v_tx.created_at::date, v_store_id) THEN
    RETURN NEW;
  END IF;

  SELECT id INTO v_laba_piutang_id
  FROM chart_of_accounts
  WHERE store_id = v_store_id AND code = '3-3100' AND is_active = true
  LIMIT 1;

  SELECT id INTO v_laba_direalisasi_id
  FROM chart_of_accounts
  WHERE store_id = v_store_id AND code = '3-3200' AND is_active = true
  LIMIT 1;

  IF v_laba_piutang_id IS NULL OR v_laba_direalisasi_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT
    (NEW.amount / NULLIF(v_tx.total, 0)) *
    (v_tx.total - COALESCE(SUM(ti.quantity * COALESCE(p.price_buy, 0)), 0))
  INTO v_payment_profit
  FROM transaction_items ti
  LEFT JOIN products p ON p.id = ti.product_id
  WHERE ti.transaction_id = NEW.transaction_id;

  v_payment_profit := COALESCE(v_payment_profit, 0);

  IF v_payment_profit <= 0.01 THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(SUM(jl.credit - jl.debit), 0)
  INTO v_available
  FROM journal_lines jl
  INNER JOIN journal_entries je ON je.id = jl.journal_id
  WHERE jl.store_id = v_store_id
    AND jl.account_id = v_laba_piutang_id
    AND je.status = 'posted';

  IF v_available <= 0.01 THEN
    RETURN NEW;
  END IF;

  IF v_payment_profit > v_available THEN
    v_payment_profit := v_available;
  END IF;

  v_journal_number := 'REALIZE-' || TO_CHAR(now(), 'YYYYMMDD-HH24MISS') || '-' || SUBSTRING(gen_random_uuid()::text, 1, 6);
  v_journal_id := gen_random_uuid();

  INSERT INTO journal_entries (
    id, store_id, journal_number, entry_date, description,
    reference_type, reference_id, status, created_at, updated_at
  ) VALUES (
    v_journal_id, v_store_id, v_journal_number, (now() at time zone 'Asia/Jakarta')::date,
    'Realisasi Laba: Pembayaran Piutang',
    'reclassify', NEW.id, 'posted', now(), now()
  );

  INSERT INTO journal_lines (id, store_id, journal_id, account_id, account_code, account_name, debit, credit, created_at)
  VALUES (gen_random_uuid(), v_store_id, v_journal_id, v_laba_piutang_id,
          '3-3100', 'Laba Piutang', v_payment_profit, 0, now());

  INSERT INTO journal_lines (id, store_id, journal_id, account_id, account_code, account_name, debit, credit, created_at)
  VALUES (gen_random_uuid(), v_store_id, v_journal_id, v_laba_direalisasi_id,
          '3-3200', 'Laba Direalisasi', 0, v_payment_profit, now());

  RETURN NEW;
END;
$function$;

-- ------------------------------------------------------------
-- 3) auto_journal_payment: default tanggal pembayaran = tanggal WIB
-- ------------------------------------------------------------
create or replace function public.auto_journal_payment()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
DECLARE
  v_transaction transactions%ROWTYPE;
  v_cash_account chart_of_accounts%ROWTYPE;
  v_receivables_account chart_of_accounts%ROWTYPE;
  v_journal_id uuid;
  v_journal_number text;
BEGIN
  SELECT * INTO v_transaction
  FROM transactions
  WHERE id = NEW.transaction_id;

  IF v_transaction IS NULL THEN
    RETURN NEW;
  END IF;

  -- Skip pembayaran awal yang dicatat oleh create_transaction: sudah tercakup
  -- di jurnal penjualan (Debit Kas + Debit Piutang sisa).
  IF NEW.created_at IS NOT DISTINCT FROM v_transaction.created_at THEN
    RETURN NEW;
  END IF;

  IF v_transaction.status IN ('batal', 'void') THEN
    RETURN NEW;
  END IF;

  SELECT * INTO v_cash_account
  FROM chart_of_accounts
  WHERE code = CASE
    WHEN NEW.payment_method IN ('transfer', 'qris') THEN '1-1010'
    ELSE '1-1000'
  END
  AND store_id = NEW.store_id
  AND is_active = true
  LIMIT 1;

  SELECT * INTO v_receivables_account
  FROM chart_of_accounts
  WHERE code = '1-1100'
  AND store_id = NEW.store_id
  AND is_active = true
  LIMIT 1;

  IF v_cash_account IS NULL OR v_receivables_account IS NULL THEN
    RAISE NOTICE 'Akun Kas/Bank atau Piutang tidak ditemukan untuk store %. Auto-jurnal pembayaran tidak dibuat.', NEW.store_id;
    RETURN NEW;
  END IF;

  v_journal_number := 'PAY-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || SUBSTRING(NEW.id::text, 1, 8);

  INSERT INTO journal_entries (
    store_id, journal_number, entry_date, description,
    reference_type, reference_id, status, created_at, updated_at
  ) VALUES (
    NEW.store_id,
    v_journal_number,
    COALESCE(NEW.payment_date, (now() at time zone 'Asia/Jakarta')::date),
    'Pembayaran cicilan ' || v_transaction.transaction_number ||
    CASE WHEN v_transaction.customer_name IS NOT NULL
         THEN ' - ' || v_transaction.customer_name
         ELSE ''
    END,
    'payment',
    NEW.transaction_id,
    'posted',
    NOW(),
    NOW()
  ) RETURNING id INTO v_journal_id;

  INSERT INTO journal_lines (
    store_id, journal_id, account_id, account_code, account_name, debit, credit, created_at
  ) VALUES
    (NEW.store_id, v_journal_id, v_cash_account.id, v_cash_account.code, v_cash_account.name, NEW.amount, 0, NOW()),
    (NEW.store_id, v_journal_id, v_receivables_account.id, v_receivables_account.code, v_receivables_account.name, 0, NEW.amount, NOW());

  RETURN NEW;
END;
$function$;

-- ------------------------------------------------------------
-- 4) add_transaction_payment: default p_payment_date = tanggal WIB
-- ------------------------------------------------------------
do $do$
declare
  v_def text;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'add_transaction_payment';

  v_def := replace(
    v_def,
    'p_payment_date date DEFAULT CURRENT_DATE',
    'p_payment_date date DEFAULT (now() at time zone ''Asia/Jakarta'')::date'
  );

  execute v_def;
end;
$do$;
