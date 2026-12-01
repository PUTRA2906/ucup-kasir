import { supabase } from '@/lib/supabase'
import type { Transaction } from '@/types/database'

// ============================================================
// INTERFACES & TYPES
// ============================================================

export interface EnhancedSalesSummary {
  // Penjualan
  gross_sales: number           // Total penjualan kotor (subtotal sebelum diskon & retur)
  total_discount: number         // Total diskon transaksi
  total_returns: number          // Total nilai retur (harga jual)
  total_tax?: number             // Total PPN (kewajiban, bukan pendapatan)
  net_sales: number              // Penjualan bersih = gross_sales - discount - returns (- PPN inklusif)

  // Modal & Laba Kotor (Akrual - semua transaksi)
  raw_cogs: number               // HPP kotor (modal barang terjual)
  returned_cogs: number          // Modal barang yang diretur
  net_cogs: number               // HPP bersih = raw_cogs - returned_cogs
  gross_profit: number           // Laba kotor = net_sales - net_cogs
  gross_profit_margin: number    // Margin laba kotor (%)

  // Arus Kas (Realisasi)
  total_cash_received: number    // Total uang kas masuk (lunas + DP)
  total_receivables: number      // Total piutang (tempo)

  // Laba Terealisasi (berdasarkan kas masuk)
  realized_profit: number        // Laba yang sudah terealisasi (kas)
  unrealized_profit: number      // Laba tertahan di piutang

  // Statistik
  total_transactions: number
  average_transaction: number
  total_items: number

  // Breakdown Status Pembayaran
  lunas_count: number            // Jumlah transaksi lunas
  lunas_amount: number           // Total nilai transaksi lunas
  tempo_count: number            // Jumlah transaksi tempo
  tempo_amount: number           // Total nilai transaksi tempo
  partial_count: number          // Jumlah transaksi cicilan/DP
  partial_amount: number         // Total nilai transaksi cicilan
}

export interface TransactionDetail extends Transaction {
  // Perhitungan tambahan per transaksi
  transaction_cogs: number       // HPP transaksi ini
  transaction_profit: number     // Laba kotor transaksi ini
  profit_margin: number          // Margin laba (%)
  cash_received: number          // Uang kas diterima
  receivable: number             // Piutang
  realized_profit: number        // Laba terealisasi
  unrealized_profit: number      // Laba tertahan
}

export interface ProductPerformance {
  product_id: string
  product_name: string
  quantity_sold: number
  quantity_returned: number
  net_quantity: number
  revenue: number
  cogs: number
  profit: number
  profit_margin: number
  return_rate: number            // % barang yang diretur
}

export interface EnhancedReportData {
  summary: EnhancedSalesSummary
  transactions: TransactionDetail[]
  top_products: ProductPerformance[]
  top_returns: ProductPerformance[]
}

export interface TransactionProfitItem {
  product_id?: string
  product_name: string
  quantity: number
  price: number
  subtotal: number
  price_buy: number
  cogs: number          // HPP item ini
  profit: number        // Laba kotor item ini
  margin: number        // Margin % item ini
  returned_qty: number  // Jumlah yang diretur
  returned_value: number // Nilai retur item ini
}

export interface TransactionProfitDetail {
  transaction: TransactionDetail
  items: TransactionProfitItem[]
  returns: any[]         // Data retur terkait
  return_cogs: number    // HPP barang yang diretur
}

// ============================================================
// PERHITUNGAN LABA DARI ALOKASI PEMBAYARAN
// ============================================================

/**
 * Hitung laba terealisasi & tertahan dari alokasi pembayaran per item.
 *
 * Formula per item:
 *   laba item        = (subtotal − diskon proporsional − retur) − (HPP − HPP retur)
 *   rasio realisasi  = min(terbayar item / subtotal bersih item, 1)
 *   laba terealisasi = laba item × rasio realisasi
 *
 * `paidByItem` memetakan item_id → total `allocated_amount` dari
 * `transaction_item_payments`. Item tanpa alokasi dianggap belum terealisasi.
 *
 * Dipakai oleh laporan penjualan (per transaksi) dan dashboard keuangan
 * (agregat semua transaksi) agar keduanya memakai rumus yang sama.
 */
export function computeRealizedProfit(input: {
  items: any[]
  returns: any[]
  transactionDiscount?: number
  paidByItem: Map<string, number>
}): { totalProfit: number; realizedProfit: number; unrealizedProfit: number } {
  const { items, returns, transactionDiscount = 0, paidByItem } = input

  // Map: product_id -> total returned (untuk distribusi retur)
  const returnsByProduct = new Map<string, { qty: number; cogs: number; value: number }>()
  returns.forEach((r: any) => {
    r.items?.forEach((item: any) => {
      const pid = item.product_id || 'unknown'
      const existing = returnsByProduct.get(pid) || { qty: 0, cogs: 0, value: 0 }
      existing.qty += item.quantity || 0
      existing.cogs += (item.price_buy || 0) * (item.quantity || 0)
      existing.value += (item.price || 0) * (item.quantity || 0)
      returnsByProduct.set(pid, existing)
    })
  })

  let totalProfit = 0
  let realizedProfit = 0

  // Total subtotal untuk alokasi diskon proporsional
  const totalSubtotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0)

  items.forEach((item: any) => {
    const itemId = item.id
    const productId = item.product_id || 'unknown'
    const priceBuy = item.product?.price_buy || 0
    const qty = item.quantity || 0
    const subtotal = item.subtotal || 0

    // COGS item ini
    const itemCogs = priceBuy * qty

    // Alokasi diskon proporsional dari transaksi
    const itemDiscount = totalSubtotal > 0 ? (subtotal / totalSubtotal) * transactionDiscount : 0

    // Alokasi retur proporsional - berdasarkan product_id
    const returnData = returnsByProduct.get(productId) || { qty: 0, cogs: 0, value: 0 }

    // Asumsi: retur dibagi rata ke semua item dengan product_id yang sama
    const sameProductItems = items.filter((i: any) => i.product_id === productId)
    const totalQtySameProduct = sameProductItems.reduce(
      (sum: number, i: any) => sum + (i.quantity || 0),
      0
    )
    const itemReturnRatio = totalQtySameProduct > 0 ? qty / totalQtySameProduct : 0

    const itemReturnValue = returnData.value * itemReturnRatio
    const itemReturnCogs = returnData.cogs * itemReturnRatio

    // Revenue bersih item = subtotal - diskon proporsional - retur proporsional
    const netSubtotal = subtotal - itemDiscount - itemReturnValue
    const netCogs = itemCogs - itemReturnCogs

    // Laba item (setelah dikurangi diskon & retur)
    const itemProfit = netSubtotal - netCogs
    totalProfit += itemProfit

    // Pembayaran untuk item ini (dari alokasi pembayaran)
    const paidAmount = paidByItem.get(itemId) || 0

    // Laba terealisasi item = profit × (terbayar / subtotal bersih)
    const realizationRatio = netSubtotal > 0 ? Math.min(paidAmount / netSubtotal, 1) : 0
    realizedProfit += itemProfit * realizationRatio
  })

  // Pastikan realized tidak melebihi total_profit,
  // dan realized + unrealized == totalProfit (tidak ada sisa yang hilang)
  const clampedRealized =
    totalProfit >= 0
      ? Math.min(Math.max(0, realizedProfit), totalProfit)
      : Math.max(Math.min(0, realizedProfit), totalProfit)

  return {
    totalProfit,
    realizedProfit: clampedRealized,
    unrealizedProfit: totalProfit - clampedRealized,
  }
}

// ============================================================
// SERVICE IMPLEMENTATION
// ============================================================

export const salesReportEnhancedService = {
  /**
   * Mengambil laporan penjualan & laba rugi yang komprehensif
   * dengan pemisahan antara laba akrual dan laba terealisasi
   *
   * ✅ UPDATED: Include transaksi yang punya pembayaran dalam periode
   */
  async getEnhancedSalesReport(
    startDate: string,
    endDate: string,
    paymentStatusFilter?: 'lunas' | 'belum_lunas' | 'all',
    customerIds?: string[]
  ): Promise<EnhancedReportData> {
    // 1. Ambil transaksi yang dibuat dalam periode (existing logic)
    let queryCreated = supabase
      .from('transactions')
      .select(`
        *,
        items:transaction_items(
          *,
          product:v_products(id, name, category_id, price_buy, price_sell)
        ),
        payments:transaction_payments(*)
      `)
      .eq('status', 'selesai')

    if (startDate) {
      queryCreated = queryCreated.gte('created_at', startDate)
    }
    if (endDate) {
      queryCreated = queryCreated.lte('created_at', endDate + 'T23:59:59')
    }

    // Filter status pembayaran
    if (paymentStatusFilter && paymentStatusFilter !== 'all') {
      queryCreated = queryCreated.eq('payment_status', paymentStatusFilter)
    }

    // Filter customer
    if (customerIds && customerIds.length > 0) {
      queryCreated = queryCreated.in('customer_id', customerIds)
    }

    const { data: txnsCreated, error: errorCreated } = await queryCreated

    if (errorCreated) throw errorCreated

    // 2. Ambil ID transaksi yang punya pembayaran dalam periode (NEW)
    let paymentsQuery = supabase
      .from('transaction_payments')
      .select('transaction_id')

    if (startDate) {
      paymentsQuery = paymentsQuery.gte('payment_date', startDate)
    }
    if (endDate) {
      paymentsQuery = paymentsQuery.lte('payment_date', endDate + 'T23:59:59')
    }

    const { data: paymentsInPeriod, error: errorPayments } = await paymentsQuery

    if (errorPayments) throw errorPayments

    const txnIdsWithPayments = [...new Set((paymentsInPeriod || []).map(p => p.transaction_id))]

    // 3. Ambil transaksi yang punya pembayaran dalam periode (tapi belum terambil di query pertama)
    const existingTxnIds = new Set((txnsCreated || []).map(t => t.id))
    const missingTxnIds = txnIdsWithPayments.filter(id => !existingTxnIds.has(id))

    let txnsWithPayments: any[] = []
    if (missingTxnIds.length > 0) {
      let queryPayments = supabase
        .from('transactions')
        .select(`
          *,
          items:transaction_items(
            *,
            product:v_products(id, name, category_id, price_buy, price_sell)
          ),
          payments:transaction_payments(*)
        `)
        .eq('status', 'selesai')
        .in('id', missingTxnIds)

      // Apply same filters
      if (paymentStatusFilter && paymentStatusFilter !== 'all') {
        queryPayments = queryPayments.eq('payment_status', paymentStatusFilter)
      }
      if (customerIds && customerIds.length > 0) {
        queryPayments = queryPayments.in('customer_id', customerIds)
      }

      const { data: txnsPaymentsData, error: errorTxnsPayments } = await queryPayments
      if (errorTxnsPayments) throw errorTxnsPayments
      txnsWithPayments = txnsPaymentsData || []
    }

    // 4. Merge dan deduplikasi transaksi
    const txns = [...(txnsCreated || []), ...txnsWithPayments] as Transaction[]

    // 5. Fetch data retur
    let returnsQuery = supabase
      .from('returns')
      .select('*, items:v_return_items(*, product:v_products(id, name))')

    if (startDate) {
      returnsQuery = returnsQuery.gte('created_at', startDate)
    }
    if (endDate) {
      returnsQuery = returnsQuery.lte('created_at', endDate + 'T23:59:59')
    }

    const { data: returns, error: returnsError } = await returnsQuery

    if (returnsError) throw returnsError

    const returnData = (returns || []) as any[]

    // 6. Hitung summary dengan logika enhanced (passing date filter untuk payment filtering)
    const summary = await this.calculateEnhancedSummary(txns, returnData, startDate, endDate)

    // 7. Hitung detail per transaksi (passing date filter untuk payment filtering)
    const transactionDetails = await this.calculateTransactionDetails(txns, returnData, startDate, endDate)

    // Hitung performa produk
    const topProducts = this.calculateProductPerformance(txns, returnData, 'top')
    const topReturns = this.calculateProductPerformance(txns, returnData, 'returns')

    return {
      summary,
      transactions: transactionDetails,
      top_products: topProducts,
      top_returns: topReturns,
    }
  },

  /**
   * Menghitung summary dengan pemisahan laba akrual vs terealisasi
   *
   * ✅ UPDATED: Laba terealisasi dihitung dari item_payments (bukan proporsional)
   * ✅ UPDATED: Hanya hitung kas dari pembayaran dalam periode (startDate, endDate)
   */
  async calculateEnhancedSummary(
    transactions: Transaction[],
    returns: any[],
    startDate?: string,
    endDate?: string
  ): Promise<EnhancedSalesSummary> {
    let gross_sales = 0
    let total_discount = 0
    let total_returns = 0
    let total_tax = 0
    let tax_inclusive = 0
    let total_items = 0

    let raw_cogs = 0
    let returned_cogs = 0

    let total_cash_received = 0
    let total_receivables = 0

    let lunas_count = 0
    let lunas_amount = 0
    let tempo_count = 0
    let tempo_amount = 0
    let partial_count = 0
    let partial_amount = 0

    let realized_profit = 0
    let unrealized_profit = 0

    // Kelompokkan retur per transaksi agar laba dihitung per transaksi
    const returnsByTx = new Map<string, any[]>()
    returns.forEach((r: any) => {
      const list = returnsByTx.get(r.transaction_id) || []
      list.push(r)
      returnsByTx.set(r.transaction_id, list)
    })

    // Hitung dari transaksi
    for (const t of transactions) {
      // Gross sales dari items (sebelum diskon & retur)
      let txGrossSales = 0
      let txCogs = 0

      t.items?.forEach((item: any) => {
        const itemSubtotal = item.subtotal || 0
        const priceBuy = item.product?.price_buy || 0
        const qty = item.quantity || 0

        txGrossSales += itemSubtotal
        txCogs += priceBuy * qty
        total_items += qty
      })

      gross_sales += txGrossSales
      raw_cogs += txCogs
      total_discount += t.discount || 0

      // PPN: kewajiban, bukan pendapatan. Mode inklusif → PPN terkandung
      // di harga item sehingga dikurangi dari penjualan bersih.
      const txTax = t.tax_amount || 0
      total_tax += txTax
      if (t.tax_mode === 'inclusive') tax_inclusive += txTax

      // ✅ NEW: Filter pembayaran hanya yang dalam periode
      let paymentsInPeriod: any[] = t.payments || []
      if (startDate || endDate) {
        paymentsInPeriod = (t.payments || []).filter((p: any) => {
          const paymentDate = p.payment_date
          if (!paymentDate) return false

          // Compare date only (payment_date is DATE type, startDate/endDate is string YYYY-MM-DD)
          if (startDate && paymentDate < startDate) return false
          if (endDate && paymentDate > endDate) return false

          return true
        })
      }

      // Hitung kas masuk HANYA dari pembayaran dalam periode
      const paidInPeriod = paymentsInPeriod.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0)

      // Total paid amount dari semua pembayaran (untuk status)
      const paidAmount = t.paid_amount || 0
      const remainingAmount = t.remaining_amount || 0

      // Kas efektif: dibatasi agar tidak melebihi nilai bersih transaksi
      const txReturns = returnsByTx.get(t.id) || []
      let txReturnValue = 0
      txReturns.forEach((r: any) => {
        txReturnValue += parseFloat(r.total_refund || 0)
      })

      const txNetSales = txGrossSales - (t.discount || 0) - txReturnValue
      const effectiveCash = Math.max(0, Math.min(paidInPeriod, txNetSales))

      total_cash_received += effectiveCash
      total_receivables += remainingAmount

      // ✅ Hitung laba terealisasi dari item_payments dalam periode
      const { realizedProfit, unrealizedProfit } = await this.calculateRealizedProfitFromItems(
        t.id,
        t.items || [],
        txReturns,
        startDate,
        endDate
      )

      realized_profit += realizedProfit
      unrealized_profit += unrealizedProfit

      // Breakdown status pembayaran
      if (t.payment_status === 'lunas') {
        lunas_count++
        lunas_amount += t.total || 0
      } else if (paidAmount === 0) {
        tempo_count++
        tempo_amount += t.total || 0
      } else {
        partial_count++
        partial_amount += t.total || 0
      }
    }

    // Hitung total retur SEKALI di sini (sumber kebenaran tunggal).
    // Loop sebelumnya TIDAK menambah ke returned_cogs / total_returns agar
    // tidak terjadi double-counting.
    returns.forEach((r: any) => {
      total_returns += parseFloat(r.total_refund || 0)

      r.items?.forEach((item: any) => {
        const priceBuy = item.price_buy || 0
        const qty = item.quantity || 0
        returned_cogs += priceBuy * qty
      })
    })

    // Perhitungan final (PPN inklusif bukan pendapatan)
    const net_sales = gross_sales - total_discount - total_returns - tax_inclusive
    const net_cogs = raw_cogs - returned_cogs
    const gross_profit = net_sales - net_cogs
    const gross_profit_margin = net_sales > 0 ? (gross_profit / net_sales) * 100 : 0

    const total_transactions = transactions.length
    const average_transaction = total_transactions > 0 ? net_sales / total_transactions : 0

    return {
      gross_sales,
      total_discount,
      total_returns,
      total_tax,
      net_sales,
      raw_cogs,
      returned_cogs,
      net_cogs,
      gross_profit,
      gross_profit_margin,
      total_cash_received,
      total_receivables,
      realized_profit,
      unrealized_profit,
      total_transactions,
      average_transaction,
      total_items,
      lunas_count,
      lunas_amount,
      tempo_count,
      tempo_amount,
      partial_count,
      partial_amount,
    }
  },

  /**
   * Menghitung detail per transaksi dengan breakdown laba
   *
   * ✅ UPDATED: Laba terealisasi dihitung dari item_payments (bukan proporsional)
   * ✅ UPDATED: Filter pembayaran berdasarkan periode (startDate, endDate)
   */
  async calculateTransactionDetails(
    transactions: Transaction[],
    returns: any[],
    startDate?: string,
    endDate?: string
  ): Promise<TransactionDetail[]> {
    const result: TransactionDetail[] = []
    
    for (const t of transactions) {
      // Hitung COGS & profit transaksi ini
      let txCogs = 0
      let txRevenue = 0

      t.items?.forEach((item: any) => {
        const priceBuy = item.product?.price_buy || 0
        const qty = item.quantity || 0
        const subtotal = item.subtotal || 0

        txCogs += priceBuy * qty
        txRevenue += subtotal
      })

      // Cari retur yang terkait dengan transaksi ini
      const relatedReturns = returns.filter((r: any) => r.transaction_id === t.id)
      let returnValue = 0
      let returnCogs = 0

      relatedReturns.forEach((r: any) => {
        returnValue += parseFloat(r.total_refund || 0)
        r.items?.forEach((item: any) => {
          returnCogs += (item.price_buy || 0) * (item.quantity || 0)
        })
      })

      const netRevenue = txRevenue - (t.discount || 0) - returnValue
      const netCogs = txCogs - returnCogs
      const profit = netRevenue - netCogs
      const profitMargin = netRevenue > 0 ? (profit / netRevenue) * 100 : 0

      // ✅ NEW: Filter pembayaran hanya yang dalam periode
      let paymentsInPeriod: any[] = t.payments || []
      if (startDate || endDate) {
        paymentsInPeriod = (t.payments || []).filter((p: any) => {
          const paymentDate = p.payment_date
          if (!paymentDate) return false

          // Compare date only (payment_date is DATE type, startDate/endDate is string YYYY-MM-DD)
          if (startDate && paymentDate < startDate) return false
          if (endDate && paymentDate > endDate) return false

          return true
        })
      }

      // Hitung kas masuk HANYA dari pembayaran dalam periode
      const paidInPeriod = paymentsInPeriod.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0)

      // Kas efektif: dibatasi agar tidak melebihi nilai bersih transaksi
      const cashReceived = Math.max(0, Math.min(paidInPeriod, netRevenue))
      const receivable = t.remaining_amount || 0

      // ✅ NEW: Hitung laba terealisasi dari item_payments dalam periode (akurat per-item)
      const { realizedProfit, unrealizedProfit } = await this.calculateRealizedProfitFromItems(
        t.id,
        t.items || [],
        relatedReturns,
        startDate,
        endDate
      )

      result.push({
        ...t,
        transaction_cogs: netCogs,
        transaction_profit: profit,
        profit_margin: profitMargin,
        cash_received: cashReceived,
        receivable: receivable,
        realized_profit: realizedProfit,
        unrealized_profit: unrealizedProfit,
      })
    }
    
    return result
  },

  /**
   * ✅ NEW HELPER: Hitung laba terealisasi dari item_payments
   *
   * Formula AKURAT per-item:
   * - Laba terealisasi = sum(item_profit * (paid_amount / item_subtotal))
   * - Laba tertahan = total_profit - realized_profit
   *
   * Menggunakan data dari transaction_item_payments untuk track
   * pembayaran per item secara spesifik.
   *
   * ✅ UPDATED: Filter pembayaran hanya yang dalam periode (startDate, endDate)
   */
  async calculateRealizedProfitFromItems(
    transactionId: string,
    items: any[],
    returns: any[],
    startDate?: string,
    endDate?: string
  ): Promise<{ realizedProfit: number; unrealizedProfit: number }> {
    // Get transaction data untuk ambil diskon + total terbayar
    const { data: txn, error: txError } = await supabase
      .from('transactions')
      .select('discount, paid_amount')
      .eq('id', transactionId)
      .single()

    if (txError) {
      console.error('Error fetching transaction:', txError)
      return this.calculateRealizedProfitFallback(items, returns)
    }

    const transactionDiscount = txn?.discount || 0
    const totalPaid = Number(txn?.paid_amount || 0)

    // Get item payment allocations with payment date from transaction_payments.
    // Ambil SEMUA alokasi (tanpa filter periode) supaya bisa tahu sisa tiap
    // item untuk top-up FIFO bila ada pembayaran lama yang belum teralokasi.
    const query = supabase
      .from('transaction_item_payments')
      .select(`
        item_id,
        allocated_amount,
        payment:transaction_payments!inner(payment_date)
      `)
      .eq('transaction_id', transactionId)

    const { data: itemPaymentsRaw, error } = await query

    if (error) {
      console.error('Error fetching item payments:', error)
      // Fallback ke formula proporsional jika query gagal
      return this.calculateRealizedProfitFallback(items, returns)
    }

    const allAllocations = itemPaymentsRaw || []
    const inPeriod = (paymentDate: string | null | undefined) => {
      if (!startDate && !endDate) return true
      if (!paymentDate) return false
      if (startDate && paymentDate < startDate) return false
      if (endDate && paymentDate > endDate) return false
      return true
    }

    // Alokasi kumulatif per item (semua waktu) — untuk menghitung sisa item.
    const allPaidByItem = new Map<string, number>()
    // Alokasi yang jatuh di periode laporan — yang dihitung sebagai laba riil.
    const paidByItem = new Map<string, number>()
    let inPeriodAllocated = 0
    for (const ip of allAllocations as any[]) {
      const amount = Number(ip.allocated_amount || 0)
      allPaidByItem.set(ip.item_id, (allPaidByItem.get(ip.item_id) || 0) + amount)
      if (inPeriod(ip.payment?.payment_date)) {
        paidByItem.set(ip.item_id, (paidByItem.get(ip.item_id) || 0) + amount)
        inPeriodAllocated += amount
      }
    }

    // Uang yang masuk pada periode laporan. Tanpa filter periode = seluruh
    // paid_amount transaksi.
    let paidInPeriod = totalPaid
    if (startDate || endDate) {
      const { data: payments, error: payErr } = await supabase
        .from('transaction_payments')
        .select('amount, payment_date')
        .eq('transaction_id', transactionId)
      if (!payErr) {
        paidInPeriod = (payments || []).reduce((sum, p: any) => {
          return inPeriod(p.payment_date) ? sum + Number(p.amount || 0) : sum
        }, 0)
      }
    }

    // FIFO TOP-UP: pembayaran cicilan lama (sebelum auto-alokasi) tidak punya
    // baris transaction_item_payments. Selisih antara uang masuk dan yang
    // teralokasi ditambahkan FIFO ke item tertua yang belum lunas — sama
    // seperti allocate_payment_to_items() — supaya laba riil langsung
    // terealisasi saat uang masuk, tidak menunggu transaksi lunas.
    const unallocated = paidInPeriod - inPeriodAllocated
    if (unallocated > 0.01) {
      const orderedItems = [...items].sort((a: any, b: any) => {
        const ta = a.created_at ? String(a.created_at) : ''
        const tb = b.created_at ? String(b.created_at) : ''
        return ta < tb ? -1 : ta > tb ? 1 : 0
      })
      let remaining = unallocated
      for (const item of orderedItems) {
        if (remaining <= 0.01) break
        const subtotal = Number(item.subtotal || 0)
        const alreadyPaid = allPaidByItem.get(item.id) || 0
        const itemRemaining = subtotal - alreadyPaid
        if (itemRemaining <= 0.01) continue
        const topUp = Math.min(remaining, itemRemaining)
        paidByItem.set(item.id, (paidByItem.get(item.id) || 0) + topUp)
        allPaidByItem.set(item.id, alreadyPaid + topUp)
        remaining -= topUp
      }
    }

    const { realizedProfit, unrealizedProfit } = computeRealizedProfit({
      items,
      returns,
      transactionDiscount,
      paidByItem,
    })

    return { realizedProfit, unrealizedProfit }
  },

  /**
   * Fallback: Gunakan formula proporsional jika query item_payments gagal
   * (backward compatibility untuk data lama atau jika migrasi belum dijalankan)
   */
  calculateRealizedProfitFallback(
    items: any[],
    returns: any[]
  ): { realizedProfit: number; unrealizedProfit: number } {
    let txRevenue = 0
    let txCogs = 0
    let returnValue = 0
    let returnCogs = 0

    items.forEach((item: any) => {
      const priceBuy = item.product?.price_buy || 0
      const qty = item.quantity || 0
      txRevenue += item.subtotal || 0
      txCogs += priceBuy * qty
    })

    returns.forEach((r: any) => {
      returnValue += parseFloat(r.total_refund || 0)
      r.items?.forEach((item: any) => {
        returnCogs += (item.price_buy || 0) * (item.quantity || 0)
      })
    })

    const netRevenue = txRevenue - returnValue
    const netCogs = txCogs - returnCogs
    const profit = netRevenue - netCogs

    // Asumsi proporsional (tidak akurat, tapi fallback)
    const realizationRatio = 0.5 // Assume 50% paid if data not available
    
    return {
      realizedProfit: profit * realizationRatio,
      unrealizedProfit: profit * (1 - realizationRatio),
    }
  },

  /**
   * Menghitung performa produk (top 5 terlaris atau top 5 paling banyak diretur)
   */
  calculateProductPerformance(
    transactions: Transaction[],
    returns: any[],
    mode: 'top' | 'returns'
  ): ProductPerformance[] {
    const productMap = new Map<
      string,
      {
        name: string
        sold: number
        returned: number
        revenue: number
        cogs: number
      }
    >()

    // Hitung penjualan
    transactions.forEach((t) => {
      t.items?.forEach((item: any) => {
        const product = item.product
        if (!product) return

        const existing = productMap.get(product.id) || {
          name: product.name,
          sold: 0,
          returned: 0,
          revenue: 0,
          cogs: 0,
        }

        existing.sold += item.quantity || 0
        existing.revenue += item.subtotal || 0
        existing.cogs += (product.price_buy || 0) * (item.quantity || 0)

        productMap.set(product.id, existing)
      })
    })

    // Hitung retur
    returns.forEach((r: any) => {
      r.items?.forEach((item: any) => {
        const productId = item.product_id
        if (!productId) return

        const existing = productMap.get(productId)
        if (existing) {
          existing.returned += item.quantity || 0
          existing.revenue -= item.price * (item.quantity || 0)
          existing.cogs -= (item.price_buy || 0) * (item.quantity || 0)
        }
      })
    })

    const products = Array.from(productMap.entries()).map(([id, data]) => {
      const netQty = data.sold - data.returned
      const profit = data.revenue - data.cogs
      const profitMargin = data.revenue > 0 ? (profit / data.revenue) * 100 : 0
      const returnRate = data.sold > 0 ? (data.returned / data.sold) * 100 : 0

      return {
        product_id: id,
        product_name: data.name,
        quantity_sold: data.sold,
        quantity_returned: data.returned,
        net_quantity: netQty,
        revenue: data.revenue,
        cogs: data.cogs,
        profit: profit,
        profit_margin: profitMargin,
        return_rate: returnRate,
      }
    })

    if (mode === 'top') {
      return products
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)
    } else {
      return products
        .filter((p) => p.quantity_returned > 0)
        .sort((a, b) => b.quantity_returned - a.quantity_returned)
        .slice(0, 5)
    }
  },

  /**
   * Mengambil detail laba per transaksi + breakdown per item
   */
  async getTransactionProfitDetail(transactionId: string): Promise<TransactionProfitDetail> {
    const { data: txn, error: txError } = await supabase
      .from('transactions')
      .select(`
        *,
        items:transaction_items(
          *,
          product:v_products(id, name, category_id, price_buy, price_sell)
        ),
        payments:transaction_payments(*)
      `)
      .eq('id', transactionId)
      .single()

    if (txError) throw txError

    const transaction = txn as Transaction

    // Ambil retur terkait
    const { data: returns, error: retError } = await supabase
      .from('returns')
      .select('*, items:v_return_items(*, product:v_products(id, name))')
      .eq('transaction_id', transactionId)

    if (retError) throw retError

    const returnData = (returns || []) as any[]

    // Hitung detail per item
    let txCogs = 0
    let txRevenue = 0
    let totalReturnValue = 0
    const totalReturnCogs = 0

    // Map retur per product_id
    const returnMap = new Map<string, { qty: number; value: number; cogs: number }>()
    returnData.forEach((r: any) => {
      totalReturnValue += parseFloat(r.total_refund || 0)
      r.items?.forEach((item: any) => {
        const pid = item.product_id || 'unknown'
        const existing = returnMap.get(pid) || { qty: 0, value: 0, cogs: 0 }
        existing.qty += item.quantity || 0
        existing.value += (item.price || 0) * (item.quantity || 0)
        existing.cogs += (item.price_buy || 0) * (item.quantity || 0)
        returnMap.set(pid, existing)
      })
    })

    const items: TransactionProfitItem[] = (transaction.items || []).map((item: any) => {
      const pid = item.product_id || 'unknown'
      const ret = returnMap.get(pid) || { qty: 0, value: 0, cogs: 0 }
      const priceBuy = item.product?.price_buy || 0
      const itemCogs = priceBuy * (item.quantity || 0)
      const itemSubtotal = item.subtotal || 0

      // Bagi diskon & retur proporsional ke tiap item
      const discountRatio = itemSubtotal / (txRevenue || 1)
      const itemDiscount = (transaction.discount || 0) * discountRatio
      const itemReturnValue = ret.value
      const itemReturnCogs = ret.cogs
      const itemNetRevenue = itemSubtotal - itemDiscount - itemReturnValue
      const itemNetCogs = itemCogs - itemReturnCogs
      const itemProfit = itemNetRevenue - itemNetCogs
      const itemMargin = itemNetRevenue > 0 ? (itemProfit / itemNetRevenue) * 100 : 0

      txCogs += itemCogs
      txRevenue += itemSubtotal

      return {
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity || 0,
        price: item.price || 0,
        subtotal: itemSubtotal,
        price_buy: priceBuy,
        cogs: itemNetCogs,
        profit: itemProfit,
        margin: itemMargin,
        returned_qty: ret.qty,
        returned_value: ret.value,
      }
    })

    // Hitung summary per transaksi dengan laba terealisasi yang akurat
    const netRevenue = txRevenue - (transaction.discount || 0) - totalReturnValue
    const netCogs = txCogs - totalReturnCogs
    const profit = netRevenue - netCogs
    const profitMargin = netRevenue > 0 ? (profit / netRevenue) * 100 : 0
    const cashReceived = Math.max(0, Math.min(transaction.paid_amount || 0, netRevenue))
    
    // ✅ NEW: Gunakan perhitungan akurat dari item_payments
    const { realizedProfit, unrealizedProfit } = await this.calculateRealizedProfitFromItems(
      transactionId,
      transaction.items || [],
      returnData
    )

    const transactionDetail: TransactionDetail = {
      ...transaction,
      transaction_cogs: netCogs,
      transaction_profit: profit,
      profit_margin: profitMargin,
      cash_received: cashReceived,
      receivable: transaction.remaining_amount || 0,
      realized_profit: realizedProfit,
      unrealized_profit: unrealizedProfit,
    }

    return {
      transaction: transactionDetail,
      items,
      returns: returnData,
      return_cogs: totalReturnCogs,
    }
  },
}
