-- ============================================================
-- Fix: Jurnal pembayaran awal dobel -> Piutang minus pada transaksi lunas
-- Tanggal: 2026-11-30
--
-- MASALAH
-- create_transaction() mencatat pembayaran awal (DP / lunas) ke
-- transaction_payments. Baris itu memicu trigger_auto_journal_payment yang
-- membuat jurnal "Pembayaran cicilan" (Debit Kas / Kredit Piutang).
--
-- Jurnal penjualan (reference_type='transaction') SUDAH mencatat Debit Kas
-- sebesar paid_amount dan Debit Piutang sebesar remaining_amount. Akibatnya
-- untuk transaksi lunas, Piutang dikredit tanpa pernah didebit -> saldo
-- Piutang minus, dan Kas tercatat dobel. Untuk transaksi DP, Piutang juga
-- berkurang terlalu cepat sebesar DP.
--
-- SOLUSI
-- Trigger auto_journal_payment melewati pembayaran yang dicatat oleh
-- create_transaction (pembayaran awal). Pembayaran awal selalu memakai
-- created_at = p_transaction_date, yaitu sama persis dengan
-- transactions.created_at. Cicilan berikutnya (add_transaction_payment)
-- selalu memakai created_at = now(), sehingga tidak pernah sama.
--
-- DATA HISTORIS
-- Jurnal "Pembayaran cicilan" yang terlanjur dibuat untuk pembayaran awal
-- di-void. Pencocokan memakai 8 karakter awal payment id yang juga dipakai
-- sebagai suffix journal_number ('PAY-YYYYMMDD-xxxxxxxx').
-- ============================================================

-- ------------------------------------------------------------
-- 1. auto_journal_payment: skip pembayaran awal
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.auto_journal_payment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pg_temp
AS $function$
DECLARE
  v_transaction transactions%ROWTYPE;
  v_cash_account chart_of_accounts%ROWTYPE;
  v_receivables_account chart_of_accounts%ROWTYPE;
  v_journal_id uuid;
  v_journal_number text;
BEGIN
  -- Ambil data transaksi
  SELECT * INTO v_transaction
  FROM transactions
  WHERE id = NEW.transaction_id;

  -- Skip jika transaksi tidak ditemukan
  IF v_transaction IS NULL THEN
    RETURN NEW;
  END IF;

  -- Skip pembayaran awal yang dicatat oleh create_transaction.
  -- Pembayaran awal sudah tercakup di jurnal penjualan (Debit Kas + Debit
  -- Piutang sisa), sehingga membuat jurnal pembayaran lagi akan
  -- mengkredit Piutang tanpa debit (Piutang minus) dan mendebit Kas dobel.
  IF NEW.created_at IS NOT DISTINCT FROM v_transaction.created_at THEN
    RETURN NEW;
  END IF;

  -- Skip jika transaksi sudah dibatalkan
  IF v_transaction.status IN ('batal', 'void') THEN
    RETURN NEW;
  END IF;

  -- Ambil account untuk Kas atau Bank (berdasarkan payment_method)
  SELECT * INTO v_cash_account
  FROM chart_of_accounts
  WHERE code = CASE
    WHEN NEW.payment_method IN ('transfer', 'qris') THEN '1-1010'  -- Bank
    ELSE '1-1000'  -- Kas (tunai)
  END
  AND store_id = NEW.store_id
  AND is_active = true
  LIMIT 1;

  -- Ambil account untuk Piutang Usaha
  SELECT * INTO v_receivables_account
  FROM chart_of_accounts
  WHERE code = '1-1100'  -- Piutang Usaha
  AND store_id = NEW.store_id
  AND is_active = true
  LIMIT 1;

  -- Skip jika akun tidak ditemukan (user belum setup COA)
  IF v_cash_account IS NULL OR v_receivables_account IS NULL THEN
    RAISE NOTICE 'Akun Kas/Bank atau Piutang tidak ditemukan untuk user %. Auto-jurnal pembayaran tidak dibuat.', NEW.store_id;
    RETURN NEW;
  END IF;

  -- Generate journal number
  v_journal_number := 'PAY-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || SUBSTRING(NEW.id::text, 1, 8);

  -- Buat jurnal otomatis
  INSERT INTO journal_entries (
    store_id,
    journal_number,
    entry_date,
    description,
    reference_type,
    reference_id,
    status,
    created_at,
    updated_at
  ) VALUES (
    NEW.store_id,
    v_journal_number,
    COALESCE(NEW.payment_date, CURRENT_DATE),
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

  -- Jurnal lines: Debit Kas/Bank, Kredit Piutang
  INSERT INTO journal_lines (
    store_id,
    journal_id,
    account_id,
    account_code,
    account_name,
    debit,
    credit,
    created_at
  ) VALUES
    -- Debit Kas/Bank (uang masuk)
    (
      NEW.store_id,
      v_journal_id,
      v_cash_account.id,
      v_cash_account.code,
      v_cash_account.name,
      NEW.amount,
      0,
      NOW()
    ),
    -- Kredit Piutang (mengurangi piutang)
    (
      NEW.store_id,
      v_journal_id,
      v_receivables_account.id,
      v_receivables_account.code,
      v_receivables_account.name,
      0,
      NEW.amount,
      NOW()
    );

  RETURN NEW;
END;
$function$;

-- ------------------------------------------------------------
-- 2. Perbaiki data historis: void jurnal pembayaran awal yang dobel
-- ------------------------------------------------------------
UPDATE public.journal_entries je
SET status = 'void',
    updated_at = now()
WHERE je.reference_type = 'payment'
  AND je.status = 'posted'
  AND je.journal_number IS NOT NULL
  AND EXISTS (
    SELECT 1
    FROM public.transaction_payments tp
    JOIN public.transactions t ON t.id = tp.transaction_id
    WHERE tp.transaction_id = je.reference_id
      AND tp.store_id = je.store_id
      AND tp.created_at = t.created_at
      AND right(je.journal_number, 8) = substring(tp.id::text, 1, 8)
  );

COMMENT ON FUNCTION public.auto_journal_payment() IS
'Auto-create jurnal akuntansi saat cicilan pembayaran dicatat.
Debit: Kas (1-1000) atau Bank (1-1010) berdasarkan payment_method.
Kredit: Piutang Usaha (1-1100).
Melewati pembayaran awal yang dicatat oleh create_transaction (created_at sama
dengan transactions.created_at) karena sudah tercakup di jurnal penjualan.';
