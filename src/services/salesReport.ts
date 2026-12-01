import { supabase } from '@/lib/supabase'
import type { Transaction } from '@/types/database'

export interface SalesSummary {
  // Penjualan
  gross_sales: number           // Penjualan Kotor (subtotal sebelum diskon)
  shipping_cost: number          // Ongkos Kirim
  total_discount: number         // Total Diskon
  total_returns: number          // Total Nilai Retur (harga jual)
  total_tax?: number             // Total PPN (kewajiban, bukan pendapatan)
  net_sales: number              // Penjualan Bersih = gross_sales - discount - returns (- PPN inklusif)

  // Modal & Laba
  raw_cogs: number               // HPP Kotor (modal semua barang terjual)
  returned_cogs: number          // Modal barang yang diretur
  net_cogs: number               // HPP Bersih = raw_cogs - returned_cogs
  gross_profit: number           // Laba Kotor = net_sales - net_cogs

  // Beban & Laba Bersih
  total_operating_expenses: number  // Total Biaya Operasional
  net_profit: number             // Laba Bersih = gross_profit - operating_expenses

  // Statistik
  totalTransactions: number
  averageTransaction: number
  totalItems: number

  // Field baru untuk laba terealisasi & arus kas
  total_cash_received?: number   // Total kas masuk (lunas + DP)
  total_receivables?: number     // Total piutang (tempo)
  realized_profit?: number       // Laba yang sudah terealisasi
  unrealized_profit?: number     // Laba tertahan di piutang
  lunas_count?: number           // Jumlah transaksi lunas
  tempo_count?: number           // Jumlah transaksi tempo
  partial_count?: number         // Jumlah transaksi cicilan/DP
}

export interface DailySales {
  date: string
  revenue: number
  transactions: number
  items: number
}

export interface ProductSales {
  product_id: string
  product_name: string
  quantity: number
  revenue: number
  profit: number
}

export interface CategorySales {
  category_id: string
  category_name: string
  quantity: number
  revenue: number
  profit: number
}

export interface PaymentMethodSales {
  method: string
  count: number
  total: number
}

export interface SalesReportData {
  summary: SalesSummary
  dailySales: DailySales[]
  topProducts: ProductSales[]
  categorySales: CategorySales[]
  paymentMethods: PaymentMethodSales[]
  transactions: Transaction[]
}

export const salesReportService = {
  async getSalesReport(
    startDate: string,
    endDate: string,
    categoryId?: string,
    paymentStatusFilter?: 'lunas' | 'belum_lunas' | 'all'
  ): Promise<SalesReportData> {
    // Fetch transactions with items and products for the date range
    let query = supabase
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
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')
      .order('created_at', { ascending: false })

    // Filter status pembayaran
    if (paymentStatusFilter && paymentStatusFilter !== 'all') {
      query = query.eq('payment_status', paymentStatusFilter)
    }

    const { data: transactions, error } = await query

    if (error) throw error

    const txns = (transactions || []) as Transaction[]

    // Fetch returns data untuk periode yang sama
    const { data: returns, error: returnsError } = await supabase
      .from('returns')
      .select('*, items:v_return_items(*, product:v_products(id, name))')
      .gte('created_at', startDate)
      .lte('created_at', endDate + 'T23:59:59')

    if (returnsError) throw returnsError

    const returnData = (returns || []) as any[]

    // Fetch alokasi pembayaran per item untuk semua transaksi dalam periode ini
    // Digunakan untuk menghitung laba riil berdasarkan item yang sudah terbayar (FIFO)
    const txIds = txns.map((t) => t.id)
    let itemPaymentsData: any[] = []
    if (txIds.length > 0) {
      const { data: itemPayments, error: ipError } = await supabase
        .from('transaction_item_payments')
        .select('item_id, transaction_id, allocated_amount')
        .in('transaction_id', txIds)

      if (!ipError) {
        itemPaymentsData = itemPayments || []
      }
    }

    // Buat map: transaction_id -> { item_id -> total_paid }
    const paidByItemByTx = new Map<string, Map<string, number>>()
    itemPaymentsData.forEach((ip: any) => {
      let txMap = paidByItemByTx.get(ip.transaction_id)
      if (!txMap) {
        txMap = new Map<string, number>()
        paidByItemByTx.set(ip.transaction_id, txMap)
      }
      txMap.set(ip.item_id, (txMap.get(ip.item_id) || 0) + Number(ip.allocated_amount))
    })

    // FIFO TOP-UP untuk data lama: pembayaran cicilan yang tercatat sebelum
    // auto-alokasi tidak punya baris transaction_item_payments. Tambahkan
    // selisih (paid_amount − total teralokasi) ke item tertua yang belum
    // lunas, supaya laba riil langsung terealisasi saat uang masuk dan tidak
    // menunggu transaksi lunas.
    for (const t of txns) {
      const txMap = paidByItemByTx.get(t.id) || new Map<string, number>()
      const allocated = [...txMap.values()].reduce((s, v) => s + v, 0)
      let unallocated = Number(t.paid_amount || 0) - allocated
      if (unallocated <= 0.01) continue

      const orderedItems = [...(t.items || [])].sort((a: any, b: any) => {
        const ta = a.created_at ? String(a.created_at) : ''
        const tb = b.created_at ? String(b.created_at) : ''
        return ta < tb ? -1 : ta > tb ? 1 : 0
      })
      for (const item of orderedItems) {
        if (unallocated <= 0.01) break
        const subtotal = Number(item.subtotal || 0)
        const alreadyPaid = txMap.get(item.id) || 0
        const itemRemaining = subtotal - alreadyPaid
        if (itemRemaining <= 0.01) continue
        const topUp = Math.min(unallocated, itemRemaining)
        txMap.set(item.id, alreadyPaid + topUp)
        unallocated -= topUp
      }
      if (txMap.size > 0) paidByItemByTx.set(t.id, txMap)
    }

    // Calculate summary dengan data retur + item payments
    const summary = this.calculateSummary(txns, returnData, paidByItemByTx)

    // Calculate daily sales
    const dailySales = this.calculateDailySales(txns, startDate, endDate)

    // Calculate top products
    const topProducts = this.calculateProductSales(txns, categoryId)

    // Calculate category sales
    const categorySales = this.calculateCategorySales(txns, categoryId)

    // Calculate payment methods
    const paymentMethods = this.calculatePaymentMethods(txns)

    return {
      summary,
      dailySales,
      topProducts,
      categorySales,
      paymentMethods,
      transactions: txns,
    }
  },

  calculateSummary(
    transactions: Transaction[],
    returns: any[] = [],
    // Map: transaction_id -> { item_id -> total_paid }
    // Diisi dari tabel transaction_item_payments untuk akurasi per-item (FIFO)
    // Jika tidak tersedia (misal data lama), fallback ke rasio proporsional
    paidByItemByTx: Map<string, Map<string, number>> = new Map()
  ): SalesSummary {
    let gross_sales = 0          // Penjualan Kotor (subtotal ASLI dari items sebelum retur)
    let shipping_cost = 0         // Ongkos Kirim
    let total_discount = 0        // Total Diskon
    let total_returns = 0         // Total Nilai Retur (dari tabel returns)
    let total_tax = 0             // Total PPN (informasi)
    let tax_inclusive = 0         // PPN yang sudah terkandung di harga (mode inklusif)
    let totalItems = 0

    // Hitung penjualan ASLI dari transaction_items (sebelum retur mengurangi transactions.subtotal)
    transactions.forEach((t) => {
      let transactionGrossSales = 0
      t.items?.forEach((item) => {
        transactionGrossSales += item.subtotal || 0
        totalItems += item.quantity || 0
      })
      gross_sales += transactionGrossSales

      shipping_cost += t.shipping_cost || 0
      total_discount += t.discount || 0

      const txTax = t.tax_amount || 0
      total_tax += txTax
      // Mode eksklusif: harga item belum termasuk PPN → tidak perlu dikurangi.
      // Mode inklusif: harga item sudah termasuk PPN → kurangi agar net_sales = pendapatan.
      if (t.tax_mode === 'inclusive') tax_inclusive += txTax
    })

    // Hitung total retur dari tabel returns (sumber kebenaran tunggal)
    returns.forEach((r: any) => {
      total_returns += parseFloat(r.total_refund || 0)
    })

    // Penjualan Bersih = Penjualan Kotor - Diskon - Retur (- PPN inklusif)
    // PPN bukan pendapatan; pada mode inklusif PPN terkandung di harga item.
    const net_sales = gross_sales - total_discount - total_returns - tax_inclusive

    // Hitung modal (HPP)
    let raw_cogs = 0
    let returned_cogs = 0

    transactions.forEach((t) => {
      t.items?.forEach((item: any) => {
        const hargaBeli = item.product?.price_buy || 0
        raw_cogs += hargaBeli * (item.quantity || 0)
      })
    })

    returns.forEach((r: any) => {
      r.items?.forEach((item: any) => {
        returned_cogs += (item.price_buy || 0) * (item.quantity || 0)
      })
    })

    const net_cogs = raw_cogs - returned_cogs
    const gross_profit = net_sales - net_cogs
    const total_operating_expenses = 0
    const net_profit = gross_profit - total_operating_expenses

    // === PERHITUNGAN LABA TEREALISASI BERDASARKAN ITEM YANG SUDAH DIBAYAR ===
    // Alokasi pembayaran dilakukan FIFO per-item (via transaction_item_payments).
    // Laba riil = laba item yang sudah terbayar penuh atau proporsional bayarnya.

    const returnsByTx = new Map<string, any[]>()
    returns.forEach((r: any) => {
      const list = returnsByTx.get(r.transaction_id) || []
      list.push(r)
      returnsByTx.set(r.transaction_id, list)
    })

    let total_cash_received = 0
    let total_receivables = 0
    let realized_profit = 0
    let unrealized_profit = 0
    let lunas_count = 0
    let tempo_count = 0
    let partial_count = 0

    transactions.forEach((t) => {
      const paidAmount = t.paid_amount || 0
      const remainingAmount = t.remaining_amount || 0

      // Retur untuk transaksi ini (hanya untuk clamp effectiveCash)
      const txReturns = returnsByTx.get(t.id) || []
      let txReturnValue = 0
      let txReturnCogs = 0
      txReturns.forEach((r: any) => {
        txReturnValue += parseFloat(r.total_refund || 0)
        r.items?.forEach((item: any) => {
          txReturnCogs += (item.price_buy || 0) * (item.quantity || 0)
        })
      })

      let txRevenue = 0
      let txCogs = 0
      t.items?.forEach((item: any) => {
        txRevenue += item.subtotal || 0
        txCogs += (item.product?.price_buy || 0) * (item.quantity || 0)
      })

      const txNetSales = txRevenue - (t.discount || 0) - txReturnValue
      const txProfit = txNetSales - (txCogs - txReturnCogs)

      // Kas efektif (clamp agar tidak melebihi nilai bersih setelah retur)
      const effectiveCash = Math.max(0, Math.min(paidAmount, txNetSales))
      total_cash_received += effectiveCash
      total_receivables += remainingAmount

      // ── Hitung laba riil berdasarkan alokasi per-item ──
      const itemPaidMap = paidByItemByTx.get(t.id)
      let txRealized = 0

      if (itemPaidMap && itemPaidMap.size > 0) {
        // Map retur per product_id untuk pengurangan per-item
        const returnByProduct = new Map<string, { value: number; cogs: number }>()
        txReturns.forEach((r: any) => {
          r.items?.forEach((ri: any) => {
            const pid = ri.product_id || 'unknown'
            const existing = returnByProduct.get(pid) || { value: 0, cogs: 0 }
            existing.value += (ri.price || 0) * (ri.quantity || 0)
            existing.cogs += (ri.price_buy || 0) * (ri.quantity || 0)
            returnByProduct.set(pid, existing)
          })
        })

        // Hitung diskon proporsional per item (berdasarkan subtotal gross)
        const grossRevenue = t.items?.reduce((s: number, i: any) => s + (i.subtotal || 0), 0) || 0

        t.items?.forEach((item: any) => {
          const itemId = item.id
          const pid = item.product_id || 'unknown'
          const priceBuy = item.product?.price_buy || 0
          const qty = item.quantity || 0
          const subtotal = item.subtotal || 0

          // Diskon dialokasikan proporsional ke item
          const discountRatio = grossRevenue > 0 ? subtotal / grossRevenue : 0
          const itemDiscount = (t.discount || 0) * discountRatio

          // Kurangi retur jika ada
          const ret = returnByProduct.get(pid) || { value: 0, cogs: 0 }
          const itemNetSubtotal = subtotal - itemDiscount - ret.value
          const itemNetCogs = priceBuy * qty - ret.cogs
          const itemProfit = itemNetSubtotal - itemNetCogs

          // Alokasi yang sudah dibayar untuk item ini
          const itemPaid = itemPaidMap.get(itemId) || 0
          // Denominator: subtotal item (sebelum diskon/retur) karena alokasi FIFO
          // mengacu pada subtotal item asli
          const realizationRatio = subtotal > 0 ? Math.min(itemPaid / subtotal, 1) : 0

          // Clamp: realized per item tidak bisa > itemProfit (atau < 0 jika rugi)
          const itemRealized = itemProfit >= 0
            ? Math.min(Math.max(0, itemProfit * realizationRatio), itemProfit)
            : Math.max(Math.min(0, itemProfit * realizationRatio), itemProfit)

          txRealized += itemRealized
        })
      } else {
        // Fallback proporsional jika data item_payments belum tersedia
        const txRatio = txNetSales > 0 ? effectiveCash / txNetSales : 0
        txRealized = txProfit >= 0
          ? Math.min(Math.max(0, txProfit * txRatio), txProfit)
          : Math.max(Math.min(0, txProfit * txRatio), txProfit)
      }

      // Clamp final: realized + unrealized == txProfit
      const finalRealized = txProfit >= 0
        ? Math.min(Math.max(0, txRealized), txProfit)
        : Math.max(Math.min(0, txRealized), txProfit)

      realized_profit += finalRealized
      unrealized_profit += txProfit - finalRealized

      // Breakdown status pembayaran
      if (t.payment_status === 'lunas') {
        lunas_count++
      } else if (paidAmount === 0) {
        tempo_count++
      } else {
        partial_count++
      }
    })

    const totalTransactions = transactions.length
    const averageTransaction = totalTransactions > 0 ? net_sales / totalTransactions : 0

    return {
      gross_sales,
      shipping_cost,
      total_discount,
      total_returns,
      total_tax,
      net_sales,
      raw_cogs,
      returned_cogs,
      net_cogs,
      gross_profit,
      total_operating_expenses,
      net_profit,
      totalTransactions,
      averageTransaction,
      totalItems,
      total_cash_received,
      total_receivables,
      realized_profit,
      unrealized_profit,
      lunas_count,
      tempo_count,
      partial_count,
    }
  },

  calculateDailySales(
    transactions: Transaction[],
    startDate: string,
    endDate: string
  ): DailySales[] {
    const dailyMap = new Map<string, DailySales>()

    // Initialize all dates in range
    const start = new Date(startDate)
    const end = new Date(endDate)
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      dailyMap.set(dateStr, {
        date: dateStr,
        revenue: 0,
        transactions: 0,
        items: 0,
      })
    }

    // Aggregate transactions by date
    transactions.forEach((t) => {
      const dateStr = t.created_at.split('T')[0]
      const existing = dailyMap.get(dateStr)
      if (existing) {
        // Pendapatan = total tagihan − PPN (PPN kewajiban, bukan pendapatan)
        existing.revenue += (t.total || 0) - (t.tax_amount || 0)
        existing.transactions += 1
        t.items?.forEach((item) => {
          existing.items += item.quantity || 0
        })
      }
    })

    return Array.from(dailyMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    )
  },

  calculateProductSales(
    transactions: Transaction[],
    categoryId?: string
  ): ProductSales[] {
    const productMap = new Map<
      string,
      { name: string; quantity: number; revenue: number; modal: number }
    >()

    transactions.forEach((t) => {
      t.items?.forEach((item: any) => {
        const product = item.product
        if (!product) return

        // Filter by category if specified
        if (categoryId && product.category_id !== categoryId) return

        const existing = productMap.get(product.id) || {
          name: product.name,
          quantity: 0,
          revenue: 0,
          modal: 0,
        }
        existing.quantity += item.quantity || 0
        existing.revenue += item.subtotal || 0
        existing.modal += (product.price_buy || 0) * (item.quantity || 0)
        productMap.set(product.id, existing)
      })
    })

    return Array.from(productMap.entries())
      .map(([id, data]) => ({
        product_id: id,
        product_name: data.name,
        quantity: data.quantity,
        revenue: data.revenue,
        profit: data.revenue - data.modal,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)
  },

  calculateCategorySales(
    transactions: Transaction[],
    categoryId?: string
  ): CategorySales[] {
    const categoryMap = new Map<
      string,
      { name: string; quantity: number; revenue: number; modal: number }
    >()

    transactions.forEach((t) => {
      t.items?.forEach((item: any) => {
        const product = item.product
        if (!product) return

        const catId = product.category_id || 'uncategorized'
        const catName = product.category?.name || 'Lainnya'

        // Filter by category if specified
        if (categoryId && catId !== categoryId) return

        const existing = categoryMap.get(catId) || {
          name: catName,
          quantity: 0,
          revenue: 0,
          modal: 0,
        }
        existing.quantity += item.quantity || 0
        existing.revenue += item.subtotal || 0
        existing.modal += (product.price_buy || 0) * (item.quantity || 0)
        categoryMap.set(catId, existing)
      })
    })

    return Array.from(categoryMap.entries())
      .map(([id, data]) => ({
        category_id: id,
        category_name: data.name,
        quantity: data.quantity,
        revenue: data.revenue,
        profit: data.revenue - data.modal,
      }))
      .sort((a, b) => b.revenue - a.revenue)
  },

  calculatePaymentMethods(transactions: Transaction[]): PaymentMethodSales[] {
    const methodMap = new Map<string, { count: number; total: number }>()

    transactions.forEach((t) => {
      const method = t.payment_method || 'Lainnya'
      const existing = methodMap.get(method) || { count: 0, total: 0 }
      existing.count += 1
      existing.total += t.paid_amount || 0
      methodMap.set(method, existing)
    })

    return Array.from(methodMap.entries())
      .map(([method, data]) => ({
        method,
        count: data.count,
        total: data.total,
      }))
      .sort((a, b) => b.total - a.total)
  },
}
