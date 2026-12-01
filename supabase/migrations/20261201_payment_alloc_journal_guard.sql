-- ============================================================
-- Migrasi: Alokasi FIFO otomatis pada cicilan + validasi hapus jurnal
-- Tanggal: 2026-12-01
--
-- 1. add_transaction_payment() sekarang otomatis memanggil
--    allocate_payment_to_items() (FIFO) setelah mencatat cicilan.
--    Sebelumnya hanya create_transaction() yang mengalokasikan pembayaran
--    awal, sehingga cicilan tidak pernah punya baris
--    transaction_item_payments -> laba riil under-state.
--
-- 2. delete_journal() menggantikan hapus langsung ke tabel
--    journal_entries. Fungsi ini:
--      - menolak hapus jurnal OTOMATIS (transaction, payment, return,
--        purchase, payroll, closing, reclassify, stock_adjustment, void)
--        agar buku besar tidak lepas dari dokumen sumber;
--      - mewajibkan konfirmasi eksplisit untuk jurnal PENARIKAN LABA
--        ("Tarik Laba") supaya laba tersedia tidak naik diam-diam;
--      - tetap mengizinkan hapus jurnal manual & penyesuaian.
-- ============================================================

-- ============================================================
-- 1. add_transaction_payment: auto-allocate FIFO
-- ============================================================
CREATE OR REPLACE FUNCTION public.add_transaction_payment(p_transaction_id uuid, p_amount numeric, p_payment_method text, p_notes text, p_payment_date date DEFAULT CURRENT_DATE)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pg_temp
AS $function$
DECLARE
  v_payment_id uuid;
  v_total numeric;
  v_paid numeric;
  v_remaining numeric;
BEGIN
  if not (public.has_permission('transaction.write') or public.has_permission('invoice.payment.write')) then
    raise exception 'Akses ditolak: butuh permission transaction.write atau invoice.payment.write' using errcode = '42501';
  end if;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Jumlah pembayaran tidak valid';
  END IF;

  SELECT total, paid_amount, remaining_amount
    INTO v_total, v_paid, v_remaining
  FROM transactions
  WHERE id = p_transaction_id AND store_id = public.current_store_id();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan';
  END IF;

  IF p_amount > v_remaining THEN
    RAISE EXCEPTION 'Pembayaran melebihi sisa cicilan (sisa %)', v_remaining;
  END IF;

  -- Catat pembayaran dengan tanggal kustom
  INSERT INTO transaction_payments (
    store_id, transaction_id, amount, payment_method, notes, payment_date
  ) VALUES (
    public.current_store_id(), p_transaction_id, p_amount,
    COALESCE(p_payment_method, 'tunai'), p_notes, p_payment_date
  )
  RETURNING id INTO v_payment_id;

  -- Update status transaksi
  v_paid := v_paid + p_amount;
  v_remaining := v_remaining - p_amount;

  UPDATE transactions
  SET paid_amount = v_paid,
      remaining_amount = v_remaining,
      payment_status = CASE WHEN v_remaining <= 0 THEN 'lunas' ELSE 'belum_lunas' END,
      updated_at = now()
  WHERE id = p_transaction_id;

  -- ✅ AUTO-ALLOCATE (FIFO): alokasikan cicilan ke item tertua yang belum
  -- lunas. Ini membuat laba riil per item langsung terealisasi saat uang
  -- masuk — tidak perlu menunggu transaksi lunas penuh.
  PERFORM public.allocate_payment_to_items(p_transaction_id, v_payment_id, p_amount);

  RETURN v_payment_id;
END;
$function$;

COMMENT ON FUNCTION public.add_transaction_payment(uuid, numeric, text, text, date) IS
'Catat cicilan + update status transaksi + alokasi FIFO otomatis ke item
(transaction_item_payments) agar laba riil per item langsung terealisasi.';

-- ============================================================
-- 2. delete_journal: validasi hapus jurnal
-- ============================================================
CREATE OR REPLACE FUNCTION public.delete_journal(p_journal_id uuid, p_confirm_withdrawal boolean DEFAULT false)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pg_temp
AS $function$
DECLARE
  v_store_id uuid := public.current_store_id();
  v_entry_date timestamptz;
  v_reference_type text;
  v_description text;
  v_is_withdrawal boolean;
BEGIN
  if not public.has_permission('finance.write') then
    raise exception 'Akses ditolak: butuh permission finance.write' using errcode = '42501';
  end if;

  SELECT entry_date, reference_type, description
    INTO v_entry_date, v_reference_type, v_description
  FROM journal_entries
  WHERE id = p_journal_id AND store_id = v_store_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Jurnal tidak ditemukan';
  END IF;

  -- Periode tertutup tidak boleh dihapus (juga dijaga trigger, dicek di sini
  -- agar pesan lebih jelas).
  IF check_period_closed(v_entry_date::date, v_store_id) THEN
    RAISE EXCEPTION 'Tidak dapat menghapus jurnal di periode yang sudah ditutup (%).',
      v_entry_date::date;
  END IF;

  -- Jurnal otomatis sistem tidak boleh dihapus langsung. Menghapusnya akan
  -- membuat buku besar lepas dari dokumen sumber (mis. jurnal penjualan,
  -- pembayaran, reklasifikasi laba, tutup buku). Batalkan lewat dokumen
  -- sumber atau gunakan void.
  IF v_reference_type IS NOT NULL
     AND v_reference_type NOT IN ('manual', 'adjusting') THEN
    RAISE EXCEPTION
      'Jurnal otomatis (%) tidak dapat dihapus langsung. Batalkan melalui dokumen sumbernya atau gunakan pembatalan (void) agar buku besar tetap konsisten.',
      v_reference_type;
  END IF;

  -- Penarikan laba (prive) didebit ke Modal Pemilik lewat jurnal manual
  -- berdeskripsi "Tarik Laba". Menghapusnya akan menaikkan kembali laba
  -- tersedia secara diam-diam, jadi butuh konfirmasi eksplisit.
  v_is_withdrawal :=
    (v_reference_type IS NULL OR v_reference_type = 'manual')
    AND lower(btrim(coalesce(v_description, ''))) LIKE 'tarik laba%';

  IF v_is_withdrawal AND NOT COALESCE(p_confirm_withdrawal, false) THEN
    RAISE EXCEPTION
      'WITHDRAWAL_CONFIRM: Jurnal penarikan laba akan dihapus dan laba tersedia bertambah kembali. Kirim ulang dengan konfirmasi untuk melanjutkan.';
  END IF;

  -- journal_lines ikut terhapus via ON DELETE CASCADE.
  DELETE FROM journal_entries
  WHERE id = p_journal_id AND store_id = v_store_id;
END;
$function$;

COMMENT ON FUNCTION public.delete_journal(uuid, boolean) IS
'Hapus jurnal dengan validasi: menolak jurnal otomatis sistem dan meminta
konfirmasi eksplisit untuk jurnal penarikan laba. Hanya jurnal manual &
penyesuaian yang boleh dihapus langsung.';

REVOKE ALL ON FUNCTION public.delete_journal(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.delete_journal(uuid, boolean) TO authenticated, service_role;
