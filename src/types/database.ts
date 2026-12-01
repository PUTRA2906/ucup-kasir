export interface Category {
  id: string
  store_id?: string
  name: string
  description?: string
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  store_id?: string
  name: string
  description?: string
  category_id?: string
  price_buy: number
  price_sell: number
  stock: number
  minimum_stock?: number
  sku?: string
  code?: string
  barcode?: string
  unit?: string
  image_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CategoryWithProducts extends Category {
  products?: Product[]
}

export interface ProductWithCategory extends Product {
  category?: Category
}

export interface Customer {
  id: string
  store_id?: string
  name: string
  store_name?: string
  phone?: string
  kecamatan?: string
  address?: string
  notes?: string
  credit_limit: number
  created_at: string
  updated_at: string
}

export interface TransactionItem {
  id: string
  store_id?: string
  transaction_id: string
  product_id?: string
  product_name: string
  price: number
  quantity: number
  subtotal: number
  created_at: string
}

export interface TransactionPayment {
  id: string
  store_id?: string
  transaction_id: string
  amount: number
  payment_method: string
  notes?: string
  payment_date?: string
  created_at: string
}

/** Status fulfillment transaksi penjualan. */
export type TransactionStatus = 'disiapkan' | 'dikirim' | 'selesai'

export interface Transaction {
  id: string
  store_id?: string
  transaction_number: string
  customer_id?: string
  customer_name?: string
  subtotal: number
  discount: number
  return_amount?: number
  shipping_cost?: number
  /** Mode PPN saat transaksi dibuat (null/undefined = tanpa PPN). */
  tax_mode?: 'exclusive' | 'inclusive'
  /** Tarif PPN efektif (%) saat transaksi dibuat. */
  tax_rate?: number
  /** Dasar Pengenaan Pajak (DPP) dalam rupiah. */
  tax_base_amount?: number
  /** Nilai PPN (sudah termasuk dalam `total`). */
  tax_amount?: number
  total: number
  payment_method: string
  paid_amount: number
  change_amount: number
  remaining_amount: number
  payment_status: string
  status: string
  transaction_status: TransactionStatus
  notes?: string
  created_at: string
  updated_at: string
  items?: TransactionItem[]
  payments?: TransactionPayment[]
}

export type CategoryInsert = Omit<Category, 'id' | 'created_at' | 'updated_at'>
export type CategoryUpdate = Partial<CategoryInsert>

export type CustomerInsert = Omit<Customer, 'id' | 'created_at' | 'updated_at'>
export type CustomerUpdate = Partial<CustomerInsert>

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at'>
export type ProductUpdate = Partial<ProductInsert>

export interface TransactionItemInput {
  product_id: string
  quantity: number
  price?: number
}

export interface TransactionInput {
  customer_id?: string
  customer_name?: string
  payment_method: string
  paid_amount: number
  discount: number
  shipping_cost?: number
  return_amount?: number
  /** Kenakan PPN pada transaksi ini (dipakai bila setting global nonaktif). */
  apply_tax?: boolean
  notes?: string
  transaction_date?: string
  transaction_status?: 'disiapkan' | 'dikirim' | 'selesai'
  items: TransactionItemInput[]
}

export interface ReturnItem {
  id: string
  store_id?: string
  return_id: string
  product_id?: string
  product_name: string
  price: number
  quantity: number
  subtotal: number
  created_at: string
}

export interface TransactionReturn {
  id: string
  store_id?: string
  transaction_id: string
  return_number: string
  total_refund: number
  notes?: string
  created_at: string
  updated_at: string
  items?: ReturnItem[]
  transaction?: {
    id: string
    transaction_number: string
    customer_name?: string
    status: string
  }
}

export interface ReturnItemInput {
  product_id: string
  quantity: number
}

export interface StoreSettings {
  id: string
  store_name: string
  store_subtitle?: string
  store_address?: string
  store_phone?: string
  store_email?: string
  tax_enabled?: boolean
  tax_rate?: number
  /** Mode PPN: exclusive (ditambahkan) / inclusive (sudah termasuk). */
  tax_mode?: 'exclusive' | 'inclusive'
  /** Dasar pengenaan PPN. */
  tax_base?: 'before_discount' | 'after_discount' | 'after_discount_shipping'
  default_credit_limit?: number
  loading_rate_per_sack?: number
  /** Tarif bongkar per karung (default untuk item muatan). */
  unloading_rate_per_sack?: number
  /** Ongkos supir default per surat jalan (prefill driver_fee). */
  driver_fee_default?: number
  currency?: string
  receipt_footer?: string
  // Profil usaha (migrasi 20261128050858 store_profile_fields)
  logo_url?: string
  npwp?: string
  city?: string
  /** Kode hari buka: sen, sel, rab, kam, jum, sab, min. */
  open_days?: string[]
  open_time?: string
  close_time?: string
  bank_name?: string
  bank_number?: string
  bank_holder?: string
  show_on_receipt?: boolean
  created_at: string
  updated_at: string
}

export type StoreSettingsUpdate = Partial<Omit<StoreSettings, 'id' | 'created_at' | 'updated_at'>>

// ============================================================
// Modul Finance — Double-entry Accounting
// ============================================================

export interface Account {
  id: string
  store_id?: string
  code: string
  name: string
  type: 'aset' | 'kewajiban' | 'ekuitas' | 'pendapatan' | 'beban'
  normal_balance: 'debit' | 'kredit'
  is_active: boolean
  is_system: boolean
  parent_id?: string
  created_at: string
  updated_at: string
}

export type AccountInsert = Omit<Account, 'id' | 'created_at' | 'updated_at'>
export type AccountUpdate = Partial<AccountInsert>

export interface JournalLine {
  id: string
  store_id?: string
  journal_id: string
  account_id: string
  account_code: string
  account_name: string
  debit: number
  credit: number
  created_at: string
}

export interface JournalEntry {
  id: string
  store_id?: string
  journal_number: string
  entry_date: string
  description: string
  reference_type?:
    | 'manual' | 'transaction' | 'return' | 'payment' | 'void'
    | 'purchase' | 'purchase_payment' | 'purchase_return'
    | 'payroll' | 'closing' | 'reclassify' | 'stock_adjustment'
    | 'adjusting'
  reference_id?: string
  status: 'draft' | 'posted' | 'void'
  created_at: string
  updated_at: string
  lines?: JournalLine[]
}

export interface JournalLineInput {
  account_id: string
  debit: number
  credit: number
}

export interface JournalInput {
  /** Tanggal bisnis 'YYYY-MM-DD'. */
  entry_date: string
  /** Jam posting 'HH:mm' (WIB). Kosong = jam posting saat ini. */
  entry_time?: string | null
  description: string
  lines: JournalLineInput[]
}

/**
 * Jurnal penyesuaian (Adjusting Journal Entry / AJP).
 * Struktur sama dengan jurnal umum, tetapi ditandai reference_type='adjusting'
 * sehingga bisa dipisahkan dari transaksi operasional di Neraca Saldo.
 */
export interface AdjustingJournalInput extends JournalInput {
  /** Opsional: kode akun yang disesuaikan, untuk penanda di UI. */
  account_code?: string
}

/** Saldo akun (untuk Buku Besar & Neraca) */
export interface AccountBalance {
  account_id: string
  account_code: string
  account_name: string
  account_type: Account['type']
  normal_balance: 'debit' | 'kredit'
  total_debit: number
  total_credit: number
  balance: number  // saldo akhir (debit - credit, disesuaikan normal_balance)
}

/**
 * Baris Neraca Saldo & Penyesuaian (worksheet / kertas kerja).
 *
 * Kolom mengikuti standar akuntansi:
 *   - Saldo sebelum penyesuaian (unadjusted trial balance)
 *   - Jurnal penyesuaian periode berjalan (adjusting entries)
 *   - Saldo setelah penyesuaian (adjusted trial balance)
 */
export interface TrialBalanceRow {
  account_id: string
  account_code: string
  account_name: string
  account_type: Account['type']
  normal_balance: 'debit' | 'kredit'
  unadjusted_debit: number
  unadjusted_credit: number
  adjustment_debit: number
  adjustment_credit: number
  adjusted_debit: number
  adjusted_credit: number
}

export interface TrialBalanceWorksheet {
  /** Baris akun dengan saldo/penyesuaian tidak nol. */
  rows: TrialBalanceRow[]
  /** Jurnal penyesuaian dalam periode (lengkap dengan baris akun). */
  adjustments: JournalEntry[]
  period_start?: string
  period_end?: string
  totals: {
    unadjusted_debit: number
    unadjusted_credit: number
    adjustment_debit: number
    adjustment_credit: number
    adjusted_debit: number
    adjusted_credit: number
  }
}

/** Baris Buku Besar */
export interface LedgerEntry {
  entry_date: string
  journal_number: string
  description: string
  reference_type?: string
  debit: number
  credit: number
  balance: number  // saldo berjalan
}

/** Hasil perhitungan Laba Terealisasi (cash-based profit) */
export interface RealisedProfitResult {
  realisedProfit: number        // Laba yang sudah dibayar tunai
  unrealisedProfit: number      // Laba yang masih piutang
  totalProfit: number           // Total laba (akrual)
  realisedRevenue: number       // Pendapatan tunai
  unrealisedRevenue: number     // Pendapatan masih piutang
  totalRevenue: number          // Total pendapatan
  totalCOGS: number             // Total HPP
}

// ============================================================
// Laporan Keuangan Lengkap
// (Laba Rugi, Perubahan Ekuitas, Posisi Keuangan)
// ============================================================

/** Satu baris akun di dalam laporan keuangan. */
export interface StatementAccountRow {
  account_id: string
  account_code: string
  account_name: string
  amount: number
}

/** Laporan Laba Rugi periode berjalan. */
export interface IncomeStatement {
  period_start: string
  period_end: string
  /** Akun pendapatan (4-xxxx). */
  revenue: StatementAccountRow[]
  total_revenue: number
  /** Akun HPP (5-50xx). */
  cogs: StatementAccountRow[]
  total_cogs: number
  /** Laba kotor = pendapatan − HPP. */
  gross_profit: number
  /** Beban operasional (akun beban selain HPP). */
  operating_expenses: StatementAccountRow[]
  total_operating_expenses: number
  /** Total seluruh beban (HPP + operasional). */
  total_expenses: number
  /** Laba bersih = pendapatan − total beban. */
  net_profit: number
  /** Margin laba bersih terhadap pendapatan (persen). */
  profit_margin: number
}

/** Perubahan satu akun ekuitas dalam periode. */
export interface EquityMovementRow {
  account_id: string
  account_code: string
  account_name: string
  /** Positif = penambahan ekuitas (kredit), negatif = pengurangan (debit). */
  amount: number
}

/** Laporan Perubahan Ekuitas. */
export interface EquityStatement {
  period_start: string
  period_end: string
  /** Saldo akun ekuitas sebelum periode dimulai. */
  opening_equity_accounts: StatementAccountRow[]
  /** Laba kumulatif yang belum ditutup ke akun ekuitas (sebelum periode). */
  opening_unclosed_profit: number
  /** Total ekuitas awal = saldo akun ekuitas + laba belum ditutup. */
  opening_total: number
  /** Laba bersih periode berjalan (dari laporan laba rugi). */
  net_profit: number
  /** Setoran modal / penambahan ekuitas periode berjalan. */
  contributions: EquityMovementRow[]
  total_contributions: number
  /** Prive / penarikan modal periode berjalan (nilai positif). */
  withdrawals: EquityMovementRow[]
  total_withdrawals: number
  /** Saldo akun ekuitas pada akhir periode. */
  ending_equity_accounts: StatementAccountRow[]
  /** Total ekuitas akhir = awal + laba − prive + setoran. */
  ending_total: number
}

/** Laporan Posisi Keuangan (Neraca) per tanggal tertentu. */
export interface PositionStatement {
  as_of: string
  assets: StatementAccountRow[]
  total_assets: number
  liabilities: StatementAccountRow[]
  total_liabilities: number
  equity_accounts: StatementAccountRow[]
  total_equity_accounts: number
  /** Laba kumulatif yang belum ditutup (akun pendapatan − beban). */
  unclosed_profit: number
  total_equity: number
  total_liabilities_equity: number
  is_balanced: boolean
  /** Total aset − (kewajiban + ekuitas). */
  difference: number
}

/** Paket laporan keuangan lengkap untuk satu periode. */
export interface FinancialStatements {
  income_statement: IncomeStatement
  equity_statement: EquityStatement
  position_statement: PositionStatement
  generated_at: string
}

/**
 * Laporan Laba Terealisasi.
 *
 * Tiga sudut pandang laba dalam satu periode:
 *  1. Akrual      — laba kotor dari seluruh penjualan yang terjadi di periode.
 *  2. Realisasi   — bagian laba akrual itu yang sudah dibayar pelanggan
 *                   (cohort penjualan periode); sisanya masih tertahan.
 *  3. Kas laba    — laba dari uang pembayaran yang benar-benar masuk selama
 *                   periode, termasuk pelunasan penjualan periode sebelumnya.
 */
export interface RealizedProfitStatement {
  period_start: string
  period_end: string
  /** Laba kotor akrual penjualan periode (pendapatan bersih − HPP). */
  accrual_profit: number
  /** Pendapatan bersih penjualan periode (setelah diskon, retur, PPN inklusif). */
  net_sales: number
  /** HPP bersih penjualan periode (setelah HPP barang retur). */
  net_cogs: number
  /** Bagian laba akrual yang sudah terealisasi (dibayar pelanggan). */
  realized_from_period: number
  /** Bagian laba akrual yang masih tertahan di piutang. */
  unrealized_from_period: number
  /** Rasio realisasi = realized / accrual (0–100). */
  realization_rate: number
  /** Laba dari kas pembayaran yang masuk selama periode (cash basis). */
  cash_realized_profit: number
  /** Total kas pembayaran yang masuk selama periode. */
  cash_received: number
  /** Total transaksi penjualan (status selesai) dalam periode. */
  transaction_count: number
}

/** Piutang satu pelanggan, dikelompokkan per umur tagihan. */
export interface ReceivableCustomerRow {
  customer_id: string
  customer_name: string
  kecamatan: string
  /** 0–3 bulan (0–90 hari). */
  current: number
  /** 3–6 bulan (91–180 hari). */
  days3_6: number
  /** 6 bulan–1 tahun (181–365 hari). */
  days6_12: number
  /** > 1 tahun (>365 hari). */
  over1year: number
  total: number
  /** Tanggal transaksi paling tua yang masih berpiutang. */
  oldest_date: string
}

/**
 * Mutasi piutang satu periode (rekonsiliasi saldo awal → saldo akhir).
 *
 *   sisa akhir = piutang awal + penjualan kredit − pembayaran diterima − retur
 */
export interface ReceivablesMovement {
  period_start: string
  period_end: string
  /** Sisa piutang dari transaksi sebelum periode (per awal periode). */
  opening_balance: number
  /** Piutang baru dari penjualan kredit yang terjadi di periode. */
  new_receivables: number
  /** Pembayaran pelanggan yang diterima selama periode. */
  payments_received: number
  /** Retur penjualan periode yang mengurangi piutang. */
  returns: number
  /** Sisa piutang per akhir periode. */
  closing_balance: number
}

/**
 * Laporan Piutang (aging receivables) per tanggal acuan.
 *
 * Menjumlahkan sisa piutang (`remaining_amount > 0`) seluruh transaksi aktif
 * per pelanggan, lalu mengelompokkannya menurut umur tagihan sejak tanggal
 * transaksi. `as_of_date` adalah tanggal acuan (default: akhir periode).
 */
export interface ReceivablesStatement {
  as_of_date: string
  customer_count: number
  /** Total piutang belum lunas. */
  grand_total: number
  total_current: number
  total_3_6: number
  total_6_12: number
  total_over1year: number
  /** Rincian per pelanggan, urut dari piutang terbesar. */
  rows: ReceivableCustomerRow[]
  /** Mutasi piutang periode (bila periode awal diberikan). */
  movement?: ReceivablesMovement | null
}

// ============================================================
// Analitik Tren Keuangan
// ============================================================

/** Satu titik tren keuangan bulanan. */
export interface FinancialTrendPoint {
  /** Bulan dalam format 'YYYY-MM'. */
  month: string
  revenue: number
  expenses: number
  net_profit: number
}

/** Total pendapatan/beban/laba satu periode. */
export interface FinancialTrendTotals {
  revenue: number
  expenses: number
  net_profit: number
}

/**
 * Perbandingan periode sekarang vs periode sebelumnya (panjang sama,
 * tepat sebelum periode sekarang).
 */
export interface FinancialTrendComparison {
  current_start: string
  current_end: string
  previous_start: string
  previous_end: string
  current: FinancialTrendTotals
  previous: FinancialTrendTotals
  /** Perubahan absolut = sekarang − sebelumnya. */
  revenue_delta: number
  expenses_delta: number
  net_profit_delta: number
  /** Persentase perubahan; null bila pembanding 0. */
  revenue_delta_pct: number | null
  expenses_delta_pct: number | null
  net_profit_delta_pct: number | null
}

/** Tren keuangan bulanan + perbandingan periode. */
export interface FinancialTrend {
  period_start: string
  period_end: string
  points: FinancialTrendPoint[]
  comparison: FinancialTrendComparison
}

// ============================================================
// Tutup Buku (Closing Period)
// ============================================================

export interface ClosingPeriod {
  id: string
  store_id?: string
  period_start: string  // 'YYYY-MM-DD'
  period_end: string    // 'YYYY-MM-DD'
  closed_at: string     // ISO timestamp
  closed_by: string     // auth user id (orang)
  notes?: string
  status: 'closed' | 'reopened'
  snapshot_balances?: AccountBalance[]  // JSON parsed dari JSONB
  created_at: string
  updated_at: string
}

export interface ClosePeriodInput {
  period_start: string  // 'YYYY-MM-DD'
  period_end: string    // 'YYYY-MM-DD'
  notes?: string
}

// ============================================================
// Modul Pembelian Barang — Purchasing / Procurement
// ============================================================

export interface Supplier {
  id: string
  store_id?: string
  name: string
  contact_person?: string
  phone?: string
  email?: string
  address?: string
  supplier_type: 'langsung' | 'distributor' | 'grosir' | 'importir'
  payment_term: 'tunai' | '7' | '14' | '30'
  credit_limit: number
  notes?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type SupplierInsert = Omit<Supplier, 'id' | 'created_at' | 'updated_at'>
export type SupplierUpdate = Partial<SupplierInsert>

export interface SupplierWithStats extends Supplier {
  total_purchases?: number
  outstanding_balance?: number
}

export interface PurchaseOrderItem {
  id: string
  store_id?: string
  po_id: string
  product_id?: string
  product_name: string
  quantity: number
  price: number
  discount: number
  subtotal: number
  received_quantity: number
  created_at: string
}

export interface PurchaseOrder {
  id: string
  store_id?: string
  po_number: string
  supplier_id?: string
  supplier_name?: string
  po_date: string
  expected_date?: string
  status: 'draft' | 'submitted' | 'confirmed' | 'partial' | 'completed' | 'cancelled'
  subtotal: number
  discount: number
  tax: number
  shipping_cost: number
  total: number
  notes?: string
  created_at: string
  updated_at: string
  items?: PurchaseOrderItem[]
  supplier?: Pick<Supplier, 'id' | 'name' | 'phone'>
}

export interface POItemInput {
  product_id: string
  product_name: string
  quantity: number
  price: number
  discount?: number
}

export interface PurchaseOrderInput {
  supplier_id?: string
  supplier_name?: string
  po_date: string
  expected_date?: string
  discount?: number
  tax?: number
  shipping_cost?: number
  notes?: string
  items: POItemInput[]
}

export type PurchaseOrderInsert = Omit<PurchaseOrder, 'id' | 'created_at' | 'updated_at'>
export type PurchaseOrderUpdate = Partial<PurchaseOrderInsert>

export interface GoodsReceiptItem {
  id: string
  store_id?: string
  grn_id: string
  po_item_id?: string
  product_id?: string
  product_name: string
  quantity_received: number
  quantity_rejected: number
  price: number
  subtotal: number
  created_at: string
}

export interface GoodsReceipt {
  id: string
  store_id?: string
  grn_number: string
  po_id?: string
  supplier_id?: string
  supplier_name?: string
  receipt_date: string
  status: 'draft' | 'completed' | 'cancelled'
  total: number
  notes?: string
  created_at: string
  updated_at: string
  items?: GoodsReceiptItem[]
}

export interface GRNItemInput {
  po_item_id?: string
  product_id: string
  product_name: string
  quantity_received: number
  quantity_rejected?: number
  price: number
}

export interface GoodsReceiptInput {
  po_id?: string
  supplier_id?: string
  supplier_name?: string
  receipt_date: string
  notes?: string
  items: GRNItemInput[]
}

export interface PurchaseInvoiceItem {
  id: string
  store_id?: string
  pi_id: string
  grn_item_id?: string
  product_id?: string
  product_name: string
  quantity: number
  price: number
  subtotal: number
  created_at: string
}

export interface PurchaseInvoicePayment {
  id: string
  store_id?: string
  pi_id: string
  amount: number
  payment_method: string
  notes?: string
  created_at: string
}

export interface PurchaseInvoice {
  id: string
  store_id?: string
  pi_number: string
  grn_id?: string
  po_id?: string
  supplier_id?: string
  supplier_name?: string
  invoice_date: string
  due_date?: string
  subtotal: number
  discount: number
  tax: number
  shipping_cost: number
  total: number
  paid_amount: number
  remaining_amount: number
  payment_status: 'belum_lunas' | 'sebagian' | 'lunas'
  notes?: string
  created_at: string
  updated_at: string
  items?: PurchaseInvoiceItem[]
  payments?: PurchaseInvoicePayment[]
}

export interface PurchaseInvoiceInput {
  grn_id?: string
  po_id?: string
  supplier_id?: string
  supplier_name?: string
  invoice_date: string
  due_date?: string
  discount?: number
  tax?: number
  shipping_cost?: number
  notes?: string
  items: GRNItemInput[]
}

export interface PurchaseReturnItem {
  id: string
  store_id?: string
  pr_id: string
  product_id?: string
  product_name: string
  quantity: number
  price: number
  price_buy: number
  subtotal: number
  created_at: string
}

export interface PurchaseReturn {
  id: string
  store_id?: string
  pr_number: string
  grn_id?: string
  pi_id?: string
  supplier_id?: string
  supplier_name?: string
  return_date: string
  total_refund: number
  reason: 'cacat' | 'salah_produk' | 'kadaluarsa' | 'rusak_kirim' | 'lainnya'
  notes?: string
  status: 'draft' | 'completed' | 'cancelled'
  created_at: string
  updated_at: string
  items?: PurchaseReturnItem[]
}

export interface PurchaseReturnInput {
  grn_id?: string
  pi_id?: string
  supplier_id?: string
  supplier_name?: string
  return_date: string
  reason: 'cacat' | 'salah_produk' | 'kadaluarsa' | 'rusak_kirim' | 'lainnya'
  notes?: string
  items: GRNItemInput[]
}

// ============================================================
// Modul HR & Payroll — Manajemen Karyawan
// ============================================================

// Jabatan di sistem ini hanya 2 (teks tetap): 'supir' | 'loader'.
// Master departemen/jabatan sudah dihapus — tidak ada tabel relasi lagi.
export type PositionName = 'supir' | 'loader'

/** Tipe gaji karyawan. 'per_perjalanan' = upah dihitung dari surat jalan. */
export type SalaryType = 'bulanan' | 'harian' | 'mingguan' | 'per_perjalanan'

export interface Employee {
  id: string
  store_id?: string
  employee_code: string
  name: string
  gender?: 'laki_laki' | 'perempuan'
  birth_place?: string
  birth_date?: string
  phone?: string
  email?: string
  address?: string
  identity_type?: string
  identity_number?: string
  position?: PositionName | ''
  join_date?: string
  resign_date?: string
  status: 'aktif' | 'cuti' | 'nonaktif' | 'keluar'
  salary_type: SalaryType
  /** Gaji pokok (bulanan) atau upah per hari (harian). Tidak dipakai per_perjalanan. */
  base_salary: number
  bank_name?: string
  bank_account_number?: string
  bank_account_name?: string
  npwp?: string
  notes?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type EmployeeInsert = Omit<Employee, 'id' | 'created_at' | 'updated_at'>
export type EmployeeUpdate = Partial<EmployeeInsert>

export interface EmployeeWithStats extends Employee {
  total_attendance?: number
  total_absences?: number
}

export interface Attendance {
  id: string
  store_id?: string
  employee_id: string
  attendance_date: string
  check_in?: string
  check_out?: string
  status: 'hadir' | 'izin' | 'sakit' | 'cuti' | 'alpa'
  notes?: string
  created_at: string
  updated_at: string
  employee?: Employee
}

export type AttendanceInsert = Omit<Attendance, 'id' | 'created_at' | 'updated_at'>
export type AttendanceUpdate = Partial<AttendanceInsert>

// Payroll Component & PayrollItem sudah dihapus dari sistem baru
// Komponen otomatis tidak dipakai lagi, hanya potongan kasbon manual

export interface Payroll {
  id: string
  store_id?: string
  employee_id: string
  period_code: string
  period_start: string
  period_end: string
  /** Tipe gaji slip ini: bulanan / harian / per_perjalanan (mingguan legacy). */
  salary_type?: SalaryType
  base_salary: number
  incentive_amount: number
  kasbon_deduction: number
  total_net: number
  incentive_details?: Array<{
    type: 'loader' | 'driver' | 'harian'
    date: string
    do_number: string
    description: string
    quantity?: number
    unit_price?: number
    amount: number
  }>
  status: 'draft' | 'paid'
  journal_entry_id?: string
  paid_at?: string
  notes?: string
  created_at: string
  updated_at: string
  employee?: Employee
  /** Pengiriman (surat jalan) yang dibayar di slip ini */
  delivery_items?: PayrollDeliveryItem[]
}

export type PayrollInsert = Omit<Payroll, 'id' | 'created_at' | 'updated_at' | 'employee' | 'delivery_items'>
export type PayrollUpdate = Partial<PayrollInsert>

/** Baris penghubung slip gaji <-> surat jalan (satu DO bisa supir + loader). */
export interface PayrollDeliveryItem {
  id: string
  store_id?: string
  payroll_id: string
  delivery_order_id: string
  employee_id: string
  role: 'loader' | 'driver'
  amount: number
  created_at: string
  delivery_order?: {
    id: string
    do_number: string
    do_date: string
    customer_name?: string
  }
}

/** Pengiriman selesai yang belum dibayar untuk seorang karyawan. */
export interface PayableDelivery {
  delivery_order_id: string
  do_number: string
  do_date: string
  customer_name?: string | null
  roles: string
  amount: number
  description: string
}

// ============================================================
// Kasbon Karyawan (Employee Loans)
// ============================================================

export interface EmployeeLoan {
  id: string
  store_id?: string
  employee_id: string
  loan_date: string
  amount: number
  remaining_amount: number
  description?: string
  status: 'active' | 'paid' | 'cancelled'
  created_at: string
  updated_at: string
  created_by?: string
  updated_by?: string
  employee?: Employee
  payments?: EmployeeLoanPayment[]
}

export type EmployeeLoanInsert = Omit<EmployeeLoan, 'id' | 'created_at' | 'updated_at' | 'employee' | 'payments'>
export type EmployeeLoanUpdate = Partial<EmployeeLoanInsert>

export interface EmployeeLoanPayment {
  id: string
  loan_id: string
  payroll_id?: string
  payment_date: string
  amount: number
  notes?: string
  created_at: string
  created_by?: string
  loan?: EmployeeLoan
  payroll?: Payroll
}

export type EmployeeLoanPaymentInsert = Omit<EmployeeLoanPayment, 'id' | 'created_at' | 'loan' | 'payroll'>
export type EmployeeLoanPaymentUpdate = Partial<EmployeeLoanPaymentInsert>

/**
 * Pilihan potongan kasbon per karyawan saat generate payroll.
 * 'all' = potong semua sisa, 'half' = potong setengah, 'none' = jangan potong,
 * string angka (mis. '500000') = potong sesuai nominal.
 */
export type KasbonChoice = 'all' | 'half' | 'none' | (string & {})

/** Hasil RPC apply_kasbon_deductions */
export interface KasbonDeductionResult {
  applied_count: number
  applied_amount: number
}

// ============================================================
// Modul Shipping / Pengiriman — Surat Jalan
// ============================================================

export interface Vehicle {
  id: string
  store_id?: string
  plate_number: string
  vehicle_type: string
  brand?: string
  capacity_kg: number
  status: 'tersedia' | 'dipakai' | 'service'
  is_active: boolean
  created_at: string
  updated_at: string
}

export type VehicleInsert = Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>
export type VehicleUpdate = Partial<VehicleInsert>

/** Master tipe kendaraan per toko (menggantikan opsi hardcode di form). */
export interface VehicleType {
  id: string
  store_id?: string
  name: string
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type VehicleTypeInsert = Omit<VehicleType, 'id' | 'created_at' | 'updated_at'> & {
  name: string
}
export type VehicleTypeUpdate = Partial<Pick<VehicleType, 'name' | 'is_active' | 'sort_order'>>

// ------------------------------------------------------------
// Anak Surat Jalan: referensi transaksi (1 DO → banyak transaksi),
// tim muat, dan daftar barang dimuat (input manual).
// Upah loader: CEIL( Σ(jumlah × harga) ÷ jumlah loader ) per DO selesai.
// ------------------------------------------------------------

export interface DeliveryOrderTransaction {
  id: string
  store_id?: string
  delivery_order_id: string
  transaction_id: string
  created_at: string
}

export type DeliveryOrderTransactionInput = {
  transaction_id: string
}

export interface DeliveryLoader {
  id: string
  store_id?: string
  delivery_order_id: string
  employee_id: string
  employee_name?: string
  created_at: string
}

export type DeliveryLoaderInput = {
  employee_id: string
  employee_name?: string
}

export interface DeliveryLoadItem {
  id: string
  store_id?: string
  delivery_order_id: string
  product_name: string
  quantity: number
  unit_price: number
  created_at: string
}

export type DeliveryLoadItemInput = {
  product_name: string
  quantity: number
  unit_price: number
}

export interface DeliveryOrder {
  id: string
  store_id?: string
  do_number: string
  do_date: string
  customer_id?: string
  customer_name?: string
  customer_address?: string
  vehicle_id?: string
  driver_id?: string
  driver_name?: string
  driver_fee?: number
  notes?: string
  status: 'draft' | 'disiapkan' | 'dikirim' | 'selesai' | 'batal'
  created_at: string
  updated_at: string
  vehicle?: Vehicle
  driver?: Employee
  items?: DeliveryItem[]
  tracking?: DeliveryTracking[]
  /** ID transaksi yang dirujuk surat jalan ini (banyak) */
  transaction_ids?: string[]
  transactions?: Transaction[]
  /** Tim muat (karyawan) */
  loaders?: DeliveryLoader[]
  /** Daftar barang dimuat (input manual) */
  load_items?: DeliveryLoadItem[]
  /** Total karung (SUM quantity items) — dihitung dinamis */
  qty_total?: number
}

export type DeliveryOrderInsert = Omit<DeliveryOrder, 'id' | 'created_at' | 'updated_at'>
export type DeliveryOrderUpdate = Partial<DeliveryOrderInsert>

export interface DeliveryItem {
  id: string
  store_id?: string
  delivery_order_id: string
  product_id?: string
  product_name: string
  quantity: number
  created_at: string
}

export type DeliveryItemInsert = Omit<DeliveryItem, 'id' | 'created_at'>

export interface DeliveryTracking {
  id: string
  store_id?: string
  delivery_order_id: string
  status: 'draft' | 'disiapkan' | 'dikirim' | 'selesai' | 'batal'
  note?: string
  created_at: string
}

export type DeliveryTrackingInsert = Omit<DeliveryTracking, 'id' | 'created_at'>
