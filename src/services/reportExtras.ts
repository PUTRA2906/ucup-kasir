import { supabase } from '@/lib/supabase'

// ============================================================
// Service laporan tambahan (ERP)
//
// Kumpulan query agregasi yang belum tercakup service laporan lama:
// - Laporan produk terjual (seluruh produk, bukan hanya top-10)
// - Laporan retur penjualan
//
// Catatan HPP: `price_buy` dibaca dari `v_products` / `v_return_items`
// sehingga otomatis dimasker (NULL) bagi role tanpa `hpp.read`. Nilai laba
// yang dihasilkan akan 0 untuk role tersebut — halaman laporan wajib
// menyembunyikan kolom laba bila user tidak berhak.
// ============================================================

export interface ProductSalesRow {
  product_id: string
  product_name: string
  category_name: string
  quantity: number
  returned_quantity: number
  net_quantity: number
  revenue: number
  cogs: number
  profit: number
}

export interface SalesReturnRow {
  id: string
  return_number: string
  created_at: string
  total_refund: number
  transaction_number: string
  customer_name: string
  item_count: number
  quantity: number
}

export interface TaxReportRow {
  id: string
  transaction_number: string
  created_at: string
  customer_name: string
  tax_mode: 'exclusive' | 'inclusive' | null
  tax_rate: number
  tax_base_amount: number
  tax_amount: number
  total: number
}

export interface TaxReportData {
  rows: TaxReportRow[]
  total_base: number
  total_tax: number
  total_gross: number
}

const toNumber = (value: unknown): number => Number(value) || 0

export const reportExtrasService = {
  /**
   * Laporan produk terjual pada rentang tanggal transaksi (`created_at`).
   * Retur pada periode yang sama dikurangkan dari qty & pendapatan.
   */
  async getProductSalesReport(startDate: string, endDate: string): Promise<ProductSalesRow[]> {
    const { data: txns, error: txError } = await supabase
      .from('transactions')
      .select(`
        id,
        items:transaction_items(
          product_id,
          product_name,
          quantity,
          subtotal,
          product:v_products(id, name, category_id, price_buy)
        )
      `)
      .eq('status', 'selesai')
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')

    if (txError) throw txError

    const { data: categories, error: catError } = await supabase
      .from('categories')
      .select('id, name')

    if (catError) throw catError

    const categoryName = new Map<string, string>(
      (categories || []).map((c: { id: string; name: string }) => [c.id, c.name]),
    )

    const rows = new Map<string, ProductSalesRow>()
    const ensureRow = (id: string, name: string, categoryId?: string): ProductSalesRow => {
      let row = rows.get(id)
      if (!row) {
        row = {
          product_id: id,
          product_name: name,
          category_name: categoryId ? categoryName.get(categoryId) || 'Tanpa kategori' : 'Tanpa kategori',
          quantity: 0,
          returned_quantity: 0,
          net_quantity: 0,
          revenue: 0,
          cogs: 0,
          profit: 0,
        }
        rows.set(id, row)
      }
      return row
    }

    for (const txn of (txns || []) as any[]) {
      for (const item of txn.items || []) {
        const product = item.product
        if (!product?.id) continue
        const row = ensureRow(product.id, product.name || item.product_name, product.category_id)
        const qty = toNumber(item.quantity)
        const revenue = toNumber(item.subtotal)
        const cogs = toNumber(product.price_buy) * qty

        row.quantity += qty
        row.revenue += revenue
        row.cogs += cogs
      }
    }

    // Kurangi retur pada periode yang sama
    const { data: returns, error: retError } = await supabase
      .from('returns')
      .select('id, items:v_return_items(product_id, quantity, price, price_buy)')
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')

    if (retError) throw retError

    for (const ret of (returns || []) as any[]) {
      for (const item of ret.items || []) {
        const pid = item.product_id
        if (!pid) continue
        const row = rows.get(pid)
        if (!row) continue
        const qty = toNumber(item.quantity)
        row.returned_quantity += qty
        row.revenue -= toNumber(item.price) * qty
        row.cogs -= toNumber(item.price_buy) * qty
      }
    }

    return Array.from(rows.values())
      .map((row) => ({
        ...row,
        net_quantity: row.quantity - row.returned_quantity,
        profit: row.revenue - row.cogs,
      }))
      .sort((a, b) => b.revenue - a.revenue)
  },

  /**
   * Laporan PPN (Pajak Pertambahan Nilai) dari transaksi penjualan.
   * Hanya transaksi yang dikenakan PPN (`tax_amount > 0`) yang dihitung.
   */
  async getTaxReport(startDate: string, endDate: string): Promise<TaxReportData> {
    const { data, error } = await supabase
      .from('transactions')
      .select(
        'id, transaction_number, customer_name, created_at, tax_mode, tax_rate, tax_base_amount, tax_amount, total',
      )
      .eq('status', 'selesai')
      .gt('tax_amount', 0)
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')
      .order('created_at', { ascending: false })

    if (error) throw error

    const rows: TaxReportRow[] = ((data || []) as any[]).map((row) => ({
      id: row.id,
      transaction_number: row.transaction_number || '-',
      created_at: row.created_at,
      customer_name: row.customer_name || 'Umum',
      tax_mode: row.tax_mode ?? null,
      tax_rate: toNumber(row.tax_rate),
      tax_base_amount: toNumber(row.tax_base_amount),
      tax_amount: toNumber(row.tax_amount),
      total: toNumber(row.total),
    }))

    return {
      rows,
      total_base: rows.reduce((sum, row) => sum + row.tax_base_amount, 0),
      total_tax: rows.reduce((sum, row) => sum + row.tax_amount, 0),
      total_gross: rows.reduce((sum, row) => sum + row.total, 0),
    }
  },

  /** Daftar retur penjualan pada rentang tanggal `returns.created_at`. */
  async getSalesReturnsReport(startDate: string, endDate: string): Promise<SalesReturnRow[]> {
    const { data, error } = await supabase
      .from('returns')
      .select(`
        id,
        return_number,
        total_refund,
        created_at,
        items:v_return_items(quantity),
        transaction:transactions(transaction_number, customer_name)
      `)
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')
      .order('created_at', { ascending: false })

    if (error) throw error

    return ((data || []) as any[]).map((row) => {
      const items = row.items || []
      return {
        id: row.id,
        return_number: row.return_number || '-',
        created_at: row.created_at,
        total_refund: toNumber(row.total_refund),
        transaction_number: row.transaction?.transaction_number || '-',
        customer_name: row.transaction?.customer_name || 'Umum',
        item_count: items.length,
        quantity: items.reduce((sum: number, item: any) => sum + toNumber(item.quantity), 0),
      }
    })
  },
}
