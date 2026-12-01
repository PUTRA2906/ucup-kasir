import { supabase } from '@/lib/supabase'
import { businessDayRangeIso } from '@/utils/date'

export interface AgingRow {
  customer_id: string
  customer_name: string
  kecamatan: string
  current: number       // 0–3 bulan (0–90 hari)
  days3_6: number       // 3–6 bulan (91–180 hari)
  days6_12: number      // 6 bulan–1 tahun (181–365 hari)
  over1year: number     // >1 tahun (>365 hari)
  total: number
  oldest_date: string
}

export interface AgingSummary {
  total_current: number
  total_3_6: number
  total_6_12: number
  total_over1year: number
  grand_total: number
  customer_count: number
}

export interface AgingReport {
  rows: AgingRow[]
  summary: AgingSummary
  as_of_date: string
}

/** Mutasi piutang satu periode: saldo awal → saldo akhir. */
export interface ReceivablesMovement {
  period_start: string
  period_end: string
  /** Sisa piutang dari transaksi sebelum periode. */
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

export interface ReceivablesPeriodReport extends AgingReport {
  movement: ReceivablesMovement
}

interface TxLite {
  id: string
  customer_id: string | null
  customer_name: string | null
  total: number
  created_at: string
  kecamatan: string
}

const DAY_MS = 1000 * 60 * 60 * 24
const clamp0 = (v: number) => (v > 0 ? v : 0)

export const agingReceivablesService = {
  /**
   * Laporan piutang per periode dengan mutasi saldo awal → akhir.
   *
   * Dihitung dari peristiwa (bukan `remaining_amount` saat ini) agar akurat
   * untuk periode lampau:
   *   - Piutang awal  = sisa tagihan transaksi sebelum periode
   *   - Penjualan kredit periode = tagihan baru (total − DP awal)
   *   - Pembayaran diterima periode = pembayaran yang masuk (selain DP awal)
   *   - Retur periode
   *   - Sisa akhir    = awal + penjualan kredit − pembayaran − retur
   */
  async getReceivablesPeriodReport(
    startDate: string,
    endDate: string
  ): Promise<ReceivablesPeriodReport> {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error('Not authenticated')

    const startIso = businessDayRangeIso(startDate).start
    const endIso = businessDayRangeIso(endDate).end // eksklusif (awal hari berikutnya)

    const { data: txData, error } = await supabase
      .from('transactions')
      .select('id, customer_id, customer_name, total, created_at, customer:customers(kecamatan)')
      .not('status', 'in', '("void","batal")')
      .lt('created_at', endIso)
      .order('created_at', { ascending: true })

    if (error) throw error

    const txList = ((txData || []) as any[]).map<TxLite>((t) => ({
      id: t.id,
      customer_id: t.customer_id || null,
      customer_name: t.customer_name || 'Tanpa Nama',
      total: Number(t.total || 0),
      created_at: t.created_at,
      kecamatan: t.customer?.kecamatan || '-',
    }))

    const txIds = txList.map((t) => t.id)
    const returnsByTx = new Map<string, { refund: number; created_at: string }[]>()
    const paymentsByTx = new Map<
      string,
      { amount: number; payment_date: string; created_at: string }[]
    >()

    if (txIds.length > 0) {
      const [retRes, payRes] = await Promise.all([
        supabase
          .from('returns')
          .select('transaction_id, total_refund, created_at')
          .in('transaction_id', txIds),
        supabase
          .from('transaction_payments')
          .select('transaction_id, amount, payment_date, created_at')
          .in('transaction_id', txIds),
      ])
      if (retRes.error) throw retRes.error
      if (payRes.error) throw payRes.error

      for (const r of (retRes.data || []) as any[]) {
        const list = returnsByTx.get(r.transaction_id) || []
        list.push({ refund: Number(r.total_refund || 0), created_at: r.created_at })
        returnsByTx.set(r.transaction_id, list)
      }
      for (const p of (payRes.data || []) as any[]) {
        const list = paymentsByTx.get(p.transaction_id) || []
        list.push({
          amount: Number(p.amount || 0),
          payment_date: p.payment_date,
          created_at: p.created_at,
        })
        paymentsByTx.set(p.transaction_id, list)
      }
    }

    // Bandingkan sebagai timestamp (ISO bisa bersufiks "Z" atau "+00:00",
    // sehingga perbandingan string bisa salah urut).
    const startMs = new Date(startIso).getTime()
    const endMs = new Date(endIso).getTime()
    const asOfMs = new Date(`${endDate}T00:00:00Z`).getTime()

    const map = new Map<string, AgingRow>()
    let openingBalance = 0
    let closingBalance = 0
    let newReceivables = 0
    let paymentsReceived = 0
    let returnsPeriod = 0

    for (const tx of txList) {
      const rets = returnsByTx.get(tx.id) || []
      const pays = paymentsByTx.get(tx.id) || []
      const refundAll = rets.reduce((s, r) => s + r.refund, 0)
      // `total` sudah dikurangi retur, jadi total asli = total + semua retur.
      const originalTotal = tx.total + refundAll

      // DP / pembayaran awal = pembayaran yang tercatat saat transaksi dibuat.
      const txCreatedMs = new Date(tx.created_at).getTime()
      const initialPaid = pays
        .filter((p) => new Date(p.created_at).getTime() <= txCreatedMs + 2000)
        .reduce((s, p) => s + p.amount, 0)

      const paysBeforeStart = pays
        .filter((p) => p.payment_date < startDate)
        .reduce((s, p) => s + p.amount, 0)
      const paysUpToEnd = pays
        .filter((p) => p.payment_date <= endDate)
        .reduce((s, p) => s + p.amount, 0)
      const retsBeforeStart = rets
        .filter((r) => new Date(r.created_at).getTime() < startMs)
        .reduce((s, r) => s + r.refund, 0)
      const retsUpToEnd = rets
        .filter((r) => new Date(r.created_at).getTime() < endMs)
        .reduce((s, r) => s + r.refund, 0)

      const txMs = txCreatedMs
      const beforePeriod = txMs < startMs
      const inPeriod = txMs >= startMs && txMs < endMs

      // Saldo awal hanya dari transaksi sebelum periode.
      if (beforePeriod) {
        openingBalance += clamp0(originalTotal - paysBeforeStart - retsBeforeStart)
      }

      // Sisa akhir dari semua transaksi (sebelum + dalam periode).
      const outstanding = clamp0(originalTotal - paysUpToEnd - retsUpToEnd)
      closingBalance += outstanding

      if (inPeriod) {
        newReceivables += clamp0(originalTotal - initialPaid)
      }

      // Retur periode mencakup retur atas transaksi lama maupun baru.
      for (const r of rets) {
        const ms = new Date(r.created_at).getTime()
        if (ms >= startMs && ms < endMs) returnsPeriod += r.refund
      }

      // Pembayaran periode (selain DP awal transaksi yang lahir di periode).
      for (const p of pays) {
        if (p.payment_date < startDate || p.payment_date > endDate) continue
        const isInitial = new Date(p.created_at).getTime() <= txCreatedMs + 2000
        if (!isInitial) paymentsReceived += p.amount
      }

      // Baris per pelanggan: hanya yang masih berpiutang.
      if (outstanding > 0) {
        const key = tx.customer_id || `__noname__${tx.customer_name}`
        // Simpan tanggal bisnis (YYYY-MM-DD) agar konsisten dengan formatter UI.
        const txDate = tx.created_at.slice(0, 10)
        if (!map.has(key)) {
          map.set(key, {
            customer_id: tx.customer_id || '',
            customer_name: tx.customer_name || 'Tanpa Nama',
            kecamatan: tx.kecamatan,
            current: 0,
            days3_6: 0,
            days6_12: 0,
            over1year: 0,
            total: 0,
            oldest_date: txDate,
          })
        }
        const entry = map.get(key)!
        const diffDays = Math.floor((asOfMs - txCreatedMs) / DAY_MS)
        if (diffDays <= 90) entry.current += outstanding
        else if (diffDays <= 180) entry.days3_6 += outstanding
        else if (diffDays <= 365) entry.days6_12 += outstanding
        else entry.over1year += outstanding
        entry.total += outstanding
        if (txDate < entry.oldest_date) {
          entry.oldest_date = txDate
        }
      }
    }

    const rows = Array.from(map.values()).sort((a, b) => b.total - a.total)

    const summary: AgingSummary = {
      total_current: rows.reduce((s, r) => s + r.current, 0),
      total_3_6: rows.reduce((s, r) => s + r.days3_6, 0),
      total_6_12: rows.reduce((s, r) => s + r.days6_12, 0),
      total_over1year: rows.reduce((s, r) => s + r.over1year, 0),
      grand_total: rows.reduce((s, r) => s + r.total, 0),
      customer_count: rows.length,
    }

    return {
      rows,
      summary,
      as_of_date: endDate,
      movement: {
        period_start: startDate,
        period_end: endDate,
        opening_balance: openingBalance,
        new_receivables: newReceivables,
        payments_received: paymentsReceived,
        returns: returnsPeriod,
        closing_balance: closingBalance,
      },
    }
  },


  async getAgingReport(asOfDate?: string): Promise<AgingReport> {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) throw new Error('Not authenticated')

    const refDate = asOfDate || new Date().toISOString().split('T')[0]
    const endOfDay = refDate + 'T23:59:59.999Z'

    const { data, error } = await supabase
      .from('transactions')
      .select('customer_id, customer_name, remaining_amount, created_at, customer:customers(kecamatan)')
      .neq('payment_status', 'lunas')
      .not('status', 'in', '("void","batal")')
      .gt('remaining_amount', 0)
      .lte('created_at', endOfDay)
      .order('customer_name', { ascending: true })
      .order('created_at', { ascending: true })

    if (error) throw error

    const customerMap = new Map<string, AgingRow>()

    for (const row of data || []) {
      const key = row.customer_id || `__noname__${row.customer_name}`
      const txDate = new Date(row.created_at)
      const ref = new Date(refDate)
      const diffDays = Math.floor((ref.getTime() - txDate.getTime()) / (1000 * 60 * 60 * 24))
      const amount = Number(row.remaining_amount || 0)
      const kecamatan = (row.customer as any)?.kecamatan || '-'

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          customer_id: row.customer_id || '',
          customer_name: row.customer_name || 'Tanpa Nama',
          kecamatan,
          current: 0,
          days3_6: 0,
          days6_12: 0,
          over1year: 0,
          total: 0,
          oldest_date: row.created_at,
        })
      }

      const entry = customerMap.get(key)!

      if (diffDays <= 90) entry.current += amount
      else if (diffDays <= 180) entry.days3_6 += amount
      else if (diffDays <= 365) entry.days6_12 += amount
      else entry.over1year += amount

      entry.total += amount

      if (new Date(row.created_at) < new Date(entry.oldest_date)) {
        entry.oldest_date = row.created_at
      }
    }

    const rows = Array.from(customerMap.values())
      .sort((a, b) => b.total - a.total)

    const summary: AgingSummary = {
      total_current: rows.reduce((s, r) => s + r.current, 0),
      total_3_6: rows.reduce((s, r) => s + r.days3_6, 0),
      total_6_12: rows.reduce((s, r) => s + r.days6_12, 0),
      total_over1year: rows.reduce((s, r) => s + r.over1year, 0),
      grand_total: rows.reduce((s, r) => s + r.total, 0),
      customer_count: rows.length,
    }

    return { rows, summary, as_of_date: refDate }
  }
}
