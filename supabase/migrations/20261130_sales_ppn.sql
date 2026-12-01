-- ============================================================
-- Fitur PPN (Pajak Pertambahan Nilai) pada Transaksi Penjualan
-- Tanggal: 2026-11-30
--
-- MASALAH
-- stores.tax_enabled & stores.tax_rate sudah ada tetapi tidak pernah dipakai:
-- tabel transactions tidak punya kolom pajak, create_transaction mengabaikan
-- pajak, dan jurnal tidak mencatat kewajiban PPN.
--
-- SOLUSI
-- 1. stores: tambah tax_mode (exclusive/inclusive) dan tax_base (dasar DPP).
-- 2. transactions: tambah tax_mode, tax_rate, tax_base_amount (DPP), tax_amount.
-- 3. COA: tambah akun 2-2200 "Utang PPN" (kewajiban) + backfill semua toko.
-- 4. create_transaction: terima p_shipping_cost & p_apply_tax, hitung PPN,
--    simpan kolom pajak, dan kredit Utang PPN di jurnal (Pendapatan = total - PPN).
-- 5. create_return & void_transaction: memisahkan PPN agar jurnal tetap balance.
--
-- RUMUS (harus sama dengan src/composables/useSalesTax.ts)
--   gross     = Σ(price × qty)
--   merchNet  = max(gross - discount - return, 0)
--   dpp       = before_discount          -> gross
--               after_discount           -> merchNet
--               after_discount_shipping  -> merchNet + shipping
--   exclusive : tax = ROUND(dpp × rate/100),        total = merchNet + shipping + tax
--   inclusive : tax = ROUND(dpp × rate/(100+rate)), total = merchNet + shipping
--   revenue   = total - tax
-- ============================================================

set check_function_bodies = off;

-- ============================================================
-- 1. KOLOM SETTING & TRANSAKSI
-- ============================================================

alter table public.stores
  add column if not exists tax_mode text not null default 'exclusive'
    check (tax_mode in ('exclusive', 'inclusive')),
  add column if not exists tax_base text not null default 'after_discount'
    check (tax_base in ('before_discount', 'after_discount', 'after_discount_shipping'));

comment on column public.stores.tax_mode is
  'Mode PPN: exclusive (ditambahkan di atas harga) / inclusive (sudah termasuk harga).';
comment on column public.stores.tax_base is
  'Dasar pengenaan PPN: before_discount / after_discount / after_discount_shipping.';

alter table public.transactions
  add column if not exists tax_mode text,
  add column if not exists tax_rate numeric(5,2) not null default 0,
  add column if not exists tax_base_amount numeric(12,2) not null default 0,
  add column if not exists tax_amount numeric(12,2) not null default 0;

comment on column public.transactions.tax_mode is
  'Mode PPN saat transaksi dibuat (null = tanpa PPN).';
comment on column public.transactions.tax_rate is
  'Tarif PPN efektif (%) saat transaksi dibuat.';
comment on column public.transactions.tax_base_amount is
  'Dasar Pengenaan Pajak (DPP) dalam rupiah.';
comment on column public.transactions.tax_amount is
  'Nilai PPN dalam rupiah (sudah termasuk dalam transactions.total).';

-- ============================================================
-- 2. COA: tambah akun Utang PPN + backfill semua toko
-- ============================================================

create or replace function public.init_default_coa_for_store(p_store_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_store_id is null then
    return;
  end if;

  insert into public.chart_of_accounts
    (store_id, code, name, type, normal_balance, is_active, is_system)
  values
    -- ASET
    (p_store_id, '1-1000', 'Kas',                         'aset',       'debit',  true, true),
    (p_store_id, '1-1010', 'Bank',                        'aset',       'debit',  true, true),
    (p_store_id, '1-1100', 'Piutang Usaha',               'aset',       'debit',  true, true),
    (p_store_id, '1-1200', 'Persediaan Barang Dagangan',  'aset',       'debit',  true, true),
    -- KEWAJIBAN
    (p_store_id, '2-2000', 'Utang Usaha',                 'kewajiban',  'kredit', true, true),
    (p_store_id, '2-2100', 'Hutang Gaji',                 'kewajiban',  'kredit', true, true),
    (p_store_id, '2-2200', 'Utang PPN',                   'kewajiban',  'kredit', true, true),
    -- EKUITAS
    (p_store_id, '3-3000', 'Modal Pemilik',               'ekuitas',    'kredit', true, true),
    (p_store_id, '3-3100', 'Laba Piutang',                'ekuitas',    'kredit', true, true),
    (p_store_id, '3-3200', 'Laba Direalisasi',            'ekuitas',    'kredit', true, true),
    -- PENDAPATAN
    (p_store_id, '4-4000', 'Pendapatan Penjualan',        'pendapatan', 'kredit', true, true),
    (p_store_id, '4-4100', 'Pendapatan Lainnya',          'pendapatan', 'kredit', true, true),
    -- BEBAN
    (p_store_id, '5-5000', 'Harga Pokok Penjualan (HPP)', 'beban',      'debit',  true, true),
    (p_store_id, '5-5100', 'Beban Operasional',           'beban',      'debit',  true, true),
    (p_store_id, '5-5200', 'Beban Gaji',                  'beban',      'debit',  true, true),
    (p_store_id, '5-5300', 'Beban Sewa',                  'beban',      'debit',  true, true),
    (p_store_id, '5-5400', 'Beban Utilitas',              'beban',      'debit',  true, true),
    (p_store_id, '5-5500', 'Beban Transportasi',          'beban',      'debit',  true, true),
    (p_store_id, '5-5600', 'Beban Lainnya',               'beban',      'debit',  true, true)
  on conflict (store_id, code) do nothing;
end;
$$;

comment on function public.init_default_coa_for_store(uuid) is
  'Seed/melengkapi 19 akun COA default untuk sebuah toko (idempotent).';

-- Backfill akun PPN untuk toko yang sudah ada.
do $$
declare
  r record;
begin
  for r in select id from public.stores loop
    perform public.init_default_coa_for_store(r.id);
  end loop;
end $$;

-- ============================================================
-- 3. create_transaction: dukung ongkir + PPN
-- ============================================================

drop function if exists public.create_transaction(
  uuid, text, text, numeric, numeric, text, jsonb, numeric, timestamptz
);

create or replace function public.create_transaction(
  p_customer_id uuid,
  p_customer_name text,
  p_payment_method text,
  p_paid_amount numeric,
  p_discount numeric,
  p_notes text,
  p_items jsonb,
  p_return_amount numeric default 0,
  p_transaction_date timestamptz default now(),
  p_shipping_cost numeric default 0,
  p_apply_tax boolean default false
)
 returns uuid
 language plpgsql
 security definer
 set search_path = public, pg_temp
as $function$
DECLARE
  v_transaction_id uuid;
  v_payment_id uuid;
  v_gross numeric := 0;
  v_merch_net numeric;
  v_shipping numeric;
  v_total numeric;
  v_revenue numeric;
  v_revenue_credit numeric;
  v_cash_debit numeric;
  v_total_cogs numeric := 0;
  v_paid numeric;
  v_remaining numeric;
  v_payment_status text;
  v_item jsonb;
  v_product products%ROWTYPE;
  v_price numeric;
  v_subtotal numeric;
  v_quantity integer;
  v_cogs numeric;
  -- Pajak
  v_store_tax_enabled boolean;
  v_store_tax_rate numeric;
  v_store_tax_mode text;
  v_store_tax_base text;
  v_tax_on boolean;
  v_dpp numeric;
  v_tax numeric := 0;
  v_tax_mode_used text;
  v_tax_rate_used numeric := 0;
  v_tax_base_used numeric := 0;
  -- Penegakan limit kredit
  v_credit_limit numeric;
  v_current_debt numeric;
  -- Akun untuk auto-jurnal
  v_account_kas uuid;
  v_account_piutang uuid;
  v_account_pendapatan uuid;
  v_account_ppn uuid;
  v_account_hpp uuid;
  v_account_persediaan uuid;
  v_journal_id uuid;
BEGIN
  if not public.has_permission('transaction.write') then
    raise exception 'Akses ditolak: butuh permission transaction.write' using errcode = '42501';
  end if;

  -- Validasi & hitung total kotor dari tiap item
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT * INTO v_product
    FROM products
    WHERE id = (v_item->>'product_id')::uuid
      AND store_id = public.current_store_id();

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produk tidak ditemukan';
    END IF;

    v_quantity := (v_item->>'quantity')::integer;
    IF v_quantity <= 0 THEN
      RAISE EXCEPTION 'Jumlah tidak valid';
    END IF;

    IF v_product.stock < v_quantity THEN
      RAISE EXCEPTION 'Stok % tidak mencukupi (sisa %)', v_product.name, v_product.stock;
    END IF;

    v_price := COALESCE(NULLIF((v_item->>'price')::numeric, 0), v_product.price_sell);
    v_subtotal := v_price * v_quantity;
    v_gross := v_gross + v_subtotal;

    -- Hitung HPP (Harga Pokok Penjualan)
    v_cogs := COALESCE(v_product.price_buy, 0) * v_quantity;
    v_total_cogs := v_total_cogs + v_cogs;
  END LOOP;

  v_shipping := GREATEST(COALESCE(p_shipping_cost, 0), 0);
  v_merch_net := GREATEST(v_gross - COALESCE(p_discount, 0) - COALESCE(p_return_amount, 0), 0);

  -- Baca setting PPN toko
  SELECT COALESCE(tax_enabled, false),
         COALESCE(tax_rate, 0),
         COALESCE(tax_mode, 'exclusive'),
         COALESCE(tax_base, 'after_discount')
    INTO v_store_tax_enabled, v_store_tax_rate, v_store_tax_mode, v_store_tax_base
  FROM public.stores
  WHERE id = public.current_store_id()
  LIMIT 1;

  v_tax_on := (COALESCE(v_store_tax_enabled, false) OR COALESCE(p_apply_tax, false))
              AND COALESCE(v_store_tax_rate, 0) > 0;

  -- Dasar Pengenaan Pajak
  v_dpp := CASE v_store_tax_base
    WHEN 'before_discount' THEN v_gross
    WHEN 'after_discount_shipping' THEN v_merch_net + v_shipping
    ELSE v_merch_net
  END;
  v_dpp := GREATEST(COALESCE(v_dpp, 0), 0);

  IF v_tax_on THEN
    IF v_store_tax_mode = 'inclusive' THEN
      v_tax := ROUND(v_dpp * v_store_tax_rate / (100 + v_store_tax_rate), 0);
      v_total := v_merch_net + v_shipping;
      -- Jaga agar pendapatan tidak negatif (mis. basis sebelum diskon > total)
      v_tax := LEAST(v_tax, v_total);
    ELSE
      v_tax := ROUND(v_dpp * v_store_tax_rate / 100, 0);
      v_total := v_merch_net + v_shipping + v_tax;
    END IF;
    v_tax_mode_used := v_store_tax_mode;
    v_tax_rate_used := v_store_tax_rate;
    v_tax_base_used := v_dpp;
  ELSE
    v_tax := 0;
    v_total := v_merch_net + v_shipping;
    v_tax_mode_used := NULL;
    v_tax_rate_used := 0;
    v_tax_base_used := 0;
  END IF;

  v_revenue := v_total - v_tax;

  v_paid := COALESCE(p_paid_amount, 0);
  -- Kas yang benar-benar diterima toko = min(dibayar, total); kelebihan
  -- (kembalian) tidak boleh mendebit Kas agar jurnal tetap balance.
  v_cash_debit := LEAST(v_paid, v_total);
  v_remaining := GREATEST(v_total - v_paid, 0);
  v_payment_status := CASE WHEN v_paid >= v_total THEN 'lunas' ELSE 'belum_lunas' END;

  -- ============================================================
  -- PENEGAKAN LIMIT KREDIT (hard stop)
  -- ============================================================
  IF p_customer_id IS NOT NULL AND v_remaining > 0 THEN
    SELECT credit_limit INTO v_credit_limit
    FROM customers
    WHERE id = p_customer_id AND store_id = public.current_store_id();

    -- 0 / tidak ada → pakai default global
    IF COALESCE(v_credit_limit, 0) = 0 THEN
      SELECT default_credit_limit INTO v_credit_limit
      FROM public.stores
      WHERE id = public.current_store_id()
      LIMIT 1;
    END IF;

    -- 0 lagi → unlimited, tidak ada batasan
    IF COALESCE(v_credit_limit, 0) > 0 THEN
      SELECT COALESCE(SUM(remaining_amount), 0) INTO v_current_debt
      FROM transactions
      WHERE customer_id = p_customer_id
        AND store_id = public.current_store_id()
        AND remaining_amount > 0
        AND status <> 'batal';

      IF v_current_debt + v_remaining > v_credit_limit THEN
        RAISE EXCEPTION
          'Limit kredit terlampaui. Limit: Rp %, Hutang saat ini: Rp %, Sisa transaksi ini: Rp %',
          replace(to_char(v_credit_limit, 'FM999G999G999G999'), ',', '.'),
          replace(to_char(v_current_debt, 'FM999G999G999G999'), ',', '.'),
          replace(to_char(v_remaining, 'FM999G999G999G999'), ',', '.');
      END IF;
    END IF;
  END IF;

  -- Simpan header transaksi dengan custom date
  INSERT INTO transactions (
    store_id, customer_id, customer_name, subtotal, discount, total,
    payment_method, paid_amount, change_amount, remaining_amount, payment_status, notes,
    shipping_cost, tax_mode, tax_rate, tax_base_amount, tax_amount,
    created_at, updated_at
  ) VALUES (
    public.current_store_id(), p_customer_id, p_customer_name,
    v_gross,
    COALESCE(p_discount, 0) + COALESCE(p_return_amount, 0),
    v_total,
    COALESCE(p_payment_method, 'tunai'), v_paid,
    GREATEST(v_paid - v_total, 0),
    v_remaining, v_payment_status,
    p_notes,
    v_shipping, v_tax_mode_used, v_tax_rate_used, v_tax_base_used, v_tax,
    p_transaction_date, p_transaction_date
  )
  RETURNING id INTO v_transaction_id;

  -- Simpan rincian item + kurangi stok
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT * INTO v_product
    FROM products
    WHERE id = (v_item->>'product_id')::uuid
      AND store_id = public.current_store_id();

    v_quantity := (v_item->>'quantity')::integer;
    v_price := COALESCE(NULLIF((v_item->>'price')::numeric, 0), v_product.price_sell);
    v_subtotal := v_price * v_quantity;

    INSERT INTO transaction_items (
      store_id, transaction_id, product_id, product_name, price, quantity, subtotal,
      created_at
    ) VALUES (
      public.current_store_id(), v_transaction_id, v_product.id, v_product.name,
      v_price, v_quantity, v_subtotal,
      p_transaction_date
    );

    UPDATE products
    SET stock = stock - v_quantity,
        updated_at = now()
    WHERE id = v_product.id AND store_id = public.current_store_id();
  END LOOP;

  -- Catat pembayaran awal ke riwayat pembayaran (jika ada bayaran)
  IF v_paid > 0 THEN
    INSERT INTO transaction_payments (
      store_id, transaction_id, amount, payment_method, notes,
      payment_date, created_at
    ) VALUES (
      public.current_store_id(), v_transaction_id, v_paid,
      COALESCE(p_payment_method, 'tunai'), NULL,
      DATE(p_transaction_date), p_transaction_date
    )
    RETURNING id INTO v_payment_id;

    -- ✅ AUTO-ALLOCATE: Alokasikan pembayaran ke items (FIFO)
    PERFORM allocate_payment_to_items(v_transaction_id, v_payment_id, v_paid);
  END IF;

  -- ============================================================
  -- AUTO-JURNAL
  -- ============================================================
  SELECT id INTO v_account_kas FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1000';
  SELECT id INTO v_account_piutang FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1100';
  SELECT id INTO v_account_pendapatan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '4-4000';
  SELECT id INTO v_account_ppn FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '2-2200';
  SELECT id INTO v_account_hpp FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '5-5000';
  SELECT id INTO v_account_persediaan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1200';

  IF v_account_kas IS NOT NULL AND v_account_pendapatan IS NOT NULL THEN
    INSERT INTO journal_entries (store_id, entry_date, description, reference_type, reference_id)
    VALUES (public.current_store_id(), p_transaction_date, 'Penjualan ' || COALESCE(p_customer_name, 'eceran'), 'transaction', v_transaction_id)
    RETURNING id INTO v_journal_id;

    IF v_cash_debit > 0 THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_kas, '1-1000', 'Kas', v_cash_debit, 0;
    END IF;

    IF v_remaining > 0 THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_piutang, '1-1100', 'Piutang Usaha', v_remaining, 0;
    END IF;

    -- Pendapatan bersih (tanpa PPN). Jika akun Utang PPN tidak ada,
    -- masukkan PPN ke pendapatan agar jurnal tetap balance.
    v_revenue_credit := v_revenue;
    IF v_tax > 0 AND v_account_ppn IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_ppn, '2-2200', 'Utang PPN', 0, v_tax;
    ELSE
      v_revenue_credit := v_revenue + v_tax;
    END IF;

    INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
    SELECT public.current_store_id(), v_journal_id, v_account_pendapatan, '4-4000', 'Pendapatan Penjualan', 0, v_revenue_credit;

    IF v_total_cogs > 0 AND v_account_hpp IS NOT NULL AND v_account_persediaan IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_hpp, '5-5000', 'Harga Pokok Penjualan (HPP)', v_total_cogs, 0;
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_persediaan, '1-1200', 'Persediaan Barang', 0, v_total_cogs;
    END IF;
  END IF;

  RETURN v_transaction_id;
END;
$function$;

comment on function public.create_transaction(uuid,text,text,numeric,numeric,text,jsonb,numeric,timestamptz,numeric,boolean) is
'Membuat transaksi penjualan + item + stok + pembayaran awal + auto-jurnal.
Mendukung ongkir (p_shipping_cost) dan PPN (p_apply_tax / setting toko).
Pendapatan dikredit sebesar total - PPN; PPN dikredit ke akun 2-2200 Utang PPN.';

-- ============================================================
-- 4. create_return: pisahkan PPN agar jurnal balance
-- ============================================================

create or replace function public.create_return(p_transaction_id uuid, p_items jsonb, p_notes text)
 returns uuid
 language plpgsql
 security definer
 set search_path = public, pg_temp
as $function$
DECLARE
  v_return_id uuid;
  v_item jsonb;
  v_product_id uuid;
  v_qty integer;
  v_product_name text;
  v_price numeric;
  v_price_buy numeric;
  v_subtotal numeric;
  v_total_refund numeric := 0;
  v_bought integer;
  v_returned integer;
  v_status text;
  v_transaction_number text;
  v_paid_amount numeric;
  v_remaining_amount numeric;
  v_tax_mode text;
  v_tax_rate numeric;
  v_tax_amount numeric;
  v_tax_return numeric := 0;
  v_account_kas uuid;
  v_account_piutang uuid;
  v_account_pendapatan uuid;
  v_account_ppn uuid;
  v_account_hpp uuid;
  v_account_persediaan uuid;
  v_journal_id uuid;
  v_total_cogs_returned numeric := 0;
  v_cogs numeric;
BEGIN
  if not public.has_permission('transaction.write') then
    raise exception 'Akses ditolak: butuh permission transaction.write' using errcode = '42501';
  end if;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Tidak ada item yang diretur';
  END IF;

  SELECT status, transaction_number, paid_amount, remaining_amount,
         tax_mode, COALESCE(tax_rate, 0), COALESCE(tax_amount, 0)
    INTO v_status, v_transaction_number, v_paid_amount, v_remaining_amount,
         v_tax_mode, v_tax_rate, v_tax_amount
  FROM transactions
  WHERE id = p_transaction_id AND store_id = public.current_store_id();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan';
  END IF;

  IF v_status = 'batal' THEN
    RAISE EXCEPTION 'Transaksi batal tidak dapat diretur';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::int;

    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Jumlah retur harus lebih dari 0';
    END IF;

    SELECT quantity INTO v_bought
    FROM transaction_items
    WHERE transaction_id = p_transaction_id AND product_id = v_product_id AND store_id = public.current_store_id();

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produk tidak ada di transaksi ini';
    END IF;

    SELECT COALESCE(SUM(ri.quantity), 0) INTO v_returned
    FROM return_items ri
    JOIN returns r ON r.id = ri.return_id
    WHERE r.transaction_id = p_transaction_id AND ri.product_id = v_product_id AND r.store_id = public.current_store_id();

    IF v_qty > v_bought - v_returned THEN
      RAISE EXCEPTION 'Jumlah retur melebihi sisa produk (maks %)', v_bought - v_returned;
    END IF;
  END LOOP;

  INSERT INTO returns (store_id, transaction_id, notes, total_refund)
  VALUES (public.current_store_id(), p_transaction_id, p_notes, 0)
  RETURNING id INTO v_return_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::int;

    SELECT product_name, price INTO v_product_name, v_price
    FROM transaction_items
    WHERE transaction_id = p_transaction_id AND product_id = v_product_id;

    SELECT price_buy INTO v_price_buy
    FROM products
    WHERE id = v_product_id AND store_id = public.current_store_id();

    v_subtotal := v_price * v_qty;
    v_total_refund := v_total_refund + v_subtotal;

    v_cogs := COALESCE(v_price_buy, 0) * v_qty;
    v_total_cogs_returned := v_total_cogs_returned + v_cogs;

    INSERT INTO return_items (store_id, return_id, product_id, product_name, price, price_buy, quantity, subtotal)
    VALUES (public.current_store_id(), v_return_id, v_product_id, v_product_name, v_price, COALESCE(v_price_buy, 0), v_qty, v_subtotal);

    UPDATE products SET stock = stock + v_qty, updated_at = now()
    WHERE id = v_product_id AND store_id = public.current_store_id();
  END LOOP;

  UPDATE returns SET total_refund = v_total_refund WHERE id = v_return_id;

  -- Hitung porsi PPN yang ikut dikembalikan
  IF COALESCE(v_tax_amount, 0) > 0 AND COALESCE(v_tax_rate, 0) > 0 THEN
    IF v_tax_mode = 'inclusive' THEN
      v_tax_return := ROUND(v_total_refund * v_tax_rate / (100 + v_tax_rate), 0);
    ELSE
      v_tax_return := ROUND(v_total_refund * v_tax_rate / 100, 0);
    END IF;
    v_tax_return := LEAST(v_tax_return, v_tax_amount, v_total_refund);
  END IF;

  UPDATE transactions
  SET subtotal = GREATEST(subtotal - v_total_refund, 0),
      total = GREATEST(total - v_total_refund, 0),
      tax_amount = GREATEST(tax_amount - v_tax_return, 0),
      tax_base_amount = GREATEST(tax_base_amount - v_total_refund, 0),
      remaining_amount = GREATEST(GREATEST(total - v_total_refund, 0) - paid_amount, 0),
      payment_status = CASE WHEN paid_amount >= GREATEST(total - v_total_refund, 0)
                            THEN 'lunas' ELSE 'belum_lunas' END,
      updated_at = now()
  WHERE id = p_transaction_id AND store_id = public.current_store_id();

  SELECT id INTO v_account_kas FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1000';
  SELECT id INTO v_account_piutang FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1100';
  SELECT id INTO v_account_pendapatan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '4-4000';
  SELECT id INTO v_account_ppn FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '2-2200';
  SELECT id INTO v_account_hpp FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '5-5000';
  SELECT id INTO v_account_persediaan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1200';

  IF v_account_pendapatan IS NOT NULL THEN
    INSERT INTO journal_entries (store_id, entry_date, description, reference_type, reference_id)
    VALUES (public.current_store_id(), now(), 'Retur ' || v_transaction_number, 'return', v_return_id)
    RETURNING id INTO v_journal_id;

    -- Debit pendapatan bersih (tanpa PPN)
    INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
    SELECT public.current_store_id(), v_journal_id, v_account_pendapatan, '4-4000', 'Pendapatan Penjualan', v_total_refund - v_tax_return, 0;

    -- Debit Utang PPN (pengembalian kewajiban pajak)
    IF v_tax_return > 0 AND v_account_ppn IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_ppn, '2-2200', 'Utang PPN', v_tax_return, 0;
    END IF;

    IF v_paid_amount > 0 AND v_account_kas IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_kas, '1-1000', 'Kas', 0, LEAST(v_total_refund, v_paid_amount);
    END IF;

    IF v_remaining_amount > 0 AND v_account_piutang IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_piutang, '1-1100', 'Piutang Usaha', 0, LEAST(v_total_refund, v_remaining_amount);
    END IF;

    IF v_total_cogs_returned > 0 AND v_account_hpp IS NOT NULL AND v_account_persediaan IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_persediaan, '1-1200', 'Persediaan Barang', v_total_cogs_returned, 0;
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_hpp, '5-5000', 'Harga Pokok Penjualan (HPP)', 0, v_total_cogs_returned;
    END IF;
  END IF;

  RETURN v_return_id;
END;
$function$;

-- ============================================================
-- 5. void_transaction: pisahkan PPN agar jurnal balance
-- ============================================================

create or replace function public.void_transaction(p_transaction_id uuid)
 returns void
 language plpgsql
 security definer
 set search_path = public, pg_temp
as $function$
DECLARE
  v_item RECORD;
  v_status text;
  v_transaction_number text;
  v_total numeric;
  v_paid_amount numeric;
  v_remaining_amount numeric;
  v_tax_amount numeric;
  v_total_cogs numeric := 0;
  v_account_kas uuid;
  v_account_piutang uuid;
  v_account_pendapatan uuid;
  v_account_ppn uuid;
  v_account_hpp uuid;
  v_account_persediaan uuid;
  v_journal_id uuid;
BEGIN
  if not public.has_permission('transaction.void') then
    raise exception 'Akses ditolak: butuh permission transaction.void' using errcode = '42501';
  end if;

  SELECT status, transaction_number, total, paid_amount, remaining_amount, COALESCE(tax_amount, 0)
    INTO v_status, v_transaction_number, v_total, v_paid_amount, v_remaining_amount, v_tax_amount
  FROM transactions
  WHERE id = p_transaction_id AND store_id = public.current_store_id();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan';
  END IF;

  IF v_status = 'batal' THEN
    RAISE EXCEPTION 'Transaksi sudah dibatalkan sebelumnya';
  END IF;

  FOR v_item IN
    SELECT ti.product_id, ti.quantity, p.price_buy
    FROM transaction_items ti
    LEFT JOIN products p ON p.id = ti.product_id
    WHERE ti.transaction_id = p_transaction_id AND ti.store_id = public.current_store_id()
  LOOP
    v_total_cogs := v_total_cogs + (COALESCE(v_item.price_buy, 0) * v_item.quantity);
  END LOOP;

  FOR v_item IN
    SELECT ti.product_id, ti.quantity
    FROM transaction_items ti
    WHERE ti.transaction_id = p_transaction_id AND ti.store_id = public.current_store_id()
  LOOP
    IF v_item.product_id IS NOT NULL THEN
      UPDATE products SET stock = stock + v_item.quantity, updated_at = now()
      WHERE id = v_item.product_id AND store_id = public.current_store_id();
    END IF;
  END LOOP;

  UPDATE transactions SET status = 'batal', updated_at = now()
  WHERE id = p_transaction_id AND store_id = public.current_store_id();

  UPDATE journal_entries
  SET status = 'void', updated_at = now()
  WHERE reference_type = 'transaction' AND reference_id = p_transaction_id AND store_id = public.current_store_id();

  SELECT id INTO v_account_kas FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1000';
  SELECT id INTO v_account_piutang FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1100';
  SELECT id INTO v_account_pendapatan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '4-4000';
  SELECT id INTO v_account_ppn FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '2-2200';
  SELECT id INTO v_account_hpp FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '5-5000';
  SELECT id INTO v_account_persediaan FROM chart_of_accounts WHERE store_id = public.current_store_id() AND code = '1-1200';

  IF v_account_pendapatan IS NOT NULL THEN
    INSERT INTO journal_entries (store_id, entry_date, description, reference_type, reference_id)
    VALUES (public.current_store_id(), now(), 'Pembatalan ' || v_transaction_number, 'void', p_transaction_id)
    RETURNING id INTO v_journal_id;

    -- Debit pendapatan (bersih dari PPN bila akun PPN tersedia)
    IF v_tax_amount > 0 AND v_account_ppn IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_pendapatan, '4-4000', 'Pendapatan Penjualan', v_total - v_tax_amount, 0;
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_ppn, '2-2200', 'Utang PPN', v_tax_amount, 0;
    ELSE
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_pendapatan, '4-4000', 'Pendapatan Penjualan', v_total, 0;
    END IF;

    IF v_paid_amount > 0 AND v_account_kas IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_kas, '1-1000', 'Kas', 0, LEAST(v_paid_amount, v_total);
    END IF;

    IF v_remaining_amount > 0 AND v_account_piutang IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_piutang, '1-1100', 'Piutang Usaha', 0, v_remaining_amount;
    END IF;

    IF v_total_cogs > 0 AND v_account_hpp IS NOT NULL AND v_account_persediaan IS NOT NULL THEN
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_persediaan, '1-1200', 'Persediaan Barang', v_total_cogs, 0;
      INSERT INTO journal_lines (store_id, journal_id, account_id, account_code, account_name, debit, credit)
      SELECT public.current_store_id(), v_journal_id, v_account_hpp, '5-5000', 'Harga Pokok Penjualan (HPP)', 0, v_total_cogs;
    END IF;
  END IF;
END;
$function$;

-- ============================================================
-- 6. GRANT
-- ============================================================

revoke all on function public.create_transaction(uuid,text,text,numeric,numeric,text,jsonb,numeric,timestamptz,numeric,boolean) from public, anon;
grant execute on function public.create_transaction(uuid,text,text,numeric,numeric,text,jsonb,numeric,timestamptz,numeric,boolean) to authenticated, service_role;

revoke all on function public.create_return(uuid,jsonb,text) from public, anon;
grant execute on function public.create_return(uuid,jsonb,text) to authenticated, service_role;

revoke all on function public.void_transaction(uuid) from public, anon;
grant execute on function public.void_transaction(uuid) to authenticated, service_role;

revoke all on function public.init_default_coa_for_store(uuid) from public, anon;
grant execute on function public.init_default_coa_for_store(uuid) to authenticated, service_role;
