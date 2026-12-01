import { supabase } from '@/lib/supabase'
import { computeRealizedProfit } from './salesReportEnhanced'
import type {
  Account,
  AccountInsert,
  AccountUpdate,
  AccountBalance,
  JournalEntry,
  JournalInput,
  JournalLine,
  LedgerEntry,
  ClosingPeriod,
  ClosePeriodInput,
  RealisedProfitResult,
  TrialBalanceWorksheet,
  FinancialStatements,
  RealizedProfitStatement,
  ReceivablesStatement,
  FinancialTrend,
  FinancialTrendPoint,
  FinancialTrendTotals,
} from '@/types/database'
import { buildFinancialStatements } from '@/lib/financialStatements'
import { businessDayRangeIso } from '@/utils/date'
import { requireCurrentStoreId } from '@/lib/currentStore'
import { agingReceivablesService } from './agingReceivables'

// ============================================================
// Service: Finance (Supabase)
// - Chart of Accounts
// - Jurnal Umum (post_journal via RPC)
// - Buku Besar, Neraca Saldo, Neraca, Arus Kas
// ============================================================

// ============================================================
// Default Accounts untuk Seed
// CATATAN: Akun 3-3100 berubah dari "Laba Ditahan" jadi "Laba Ditahan (Terealisasi)"
//          dan ada akun baru 3-3200 "Laba Ditahan (Belum Terealisasi)"
// ============================================================

export const financeService = {
  // ============================================================
  // Chart of Accounts
  // ============================================================

  async seedDefaultAccounts(): Promise<Account[]> {
    const { data, error } = await supabase.rpc('seed_default_accounts')
    if (error) throw error
    return (data || []) as Account[]
  },

  async getAccounts(): Promise<Account[]> {
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .order('code')

    if (error) throw error
    return data || []
  },

  async createAccount(input: AccountInsert): Promise<Account> {
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data as Account
  },

  async updateAccount(id: string, updates: AccountUpdate): Promise<Account> {
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Account
  },

  async deleteAccount(id: string): Promise<void> {
    // Hanya akun non-sistem yang bisa dihapus
    const { error } = await supabase
      .from('chart_of_accounts')
      .delete()
      .eq('id', id)
      .eq('is_system', false)

    if (error) throw error
  },

  // ============================================================
  // Jurnal Umum
  // ============================================================

  async getJournals(): Promise<JournalEntry[]> {
    const { data, error } = await supabase
      .from('journal_entries')
      .select('*, lines:journal_lines(*)')
      .order('entry_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getJournal(id: string): Promise<JournalEntry | null> {
    const { data, error } = await supabase
      .from('journal_entries')
      .select('*, lines:journal_lines(*)')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async createJournal(input: JournalInput): Promise<string> {
    const { data, error } = await supabase.rpc('post_journal', {
      p_entry_date: input.entry_date,
      p_description: input.description,
      p_lines: input.lines,
      p_entry_time: input.entry_time || null,
    })

    if (error) throw error
    return data as string
  },

  async voidJournal(id: string): Promise<void> {
    const { error } = await supabase.rpc('void_journal', {
      p_journal_id: id,
    })

    if (error) throw error
  },

  /**
   * Hapus jurnal dengan validasi server-side.
   *
   * `delete_journal` menolak penghapusan jurnal otomatis (penjualan,
   * pembayaran, retur, payroll, tutup buku, reklasifikasi, dll.) agar buku
   * besar tidak lepas dari dokumen sumber. Jurnal penarikan laba ("Tarik
   * Laba") butuh konfirmasi eksplisit lewat `confirmWithdrawal`.
   */
  async deleteJournal(id: string, confirmWithdrawal = false): Promise<void> {
    const { error } = await supabase.rpc('delete_journal', {
      p_journal_id: id,
      p_confirm_withdrawal: confirmWithdrawal,
    })

    if (error) throw error
  },

  // ============================================================
  // Laporan: Buku Besar
  // ============================================================

  /** Saldo akun sampai tanggal tertentu (Buku Besar & Neraca). */
  async getAccountBalances(endDate?: string): Promise<AccountBalance[]> {
    const { data: accounts, error: accErr } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('is_active', true)
      .order('code')

    if (accErr) throw accErr
    const accList = (accounts || []) as Account[]

    // Ambil semua baris jurnal yang posted (bukan void/draft), sampai tanggal tertentu
    let query = supabase
      .from('journal_lines')
      .select('*, journal:journal_entries!inner(entry_date, status)')
      .eq('journal.status', 'posted')  // Filter status di query, bukan di loop
      .order('created_at')

    if (endDate && endDate.trim() !== '') {
      // `entry_date` timestamptz ber-jam; batas akhir hari = awal hari
      // berikutnya (setengah-terbuka) agar jurnal sore/malam tidak terlewat.
      query = query.lt('journal.entry_date', businessDayRangeIso(endDate).end)
    }

    const { data: lines, error: lineErr } = await query

    if (lineErr) throw lineErr
    const lineList = (lines || []) as Array<JournalLine & { journal?: { entry_date: string; status: string } }>

    const balances: AccountBalance[] = accList.map((acc) => {
      let totalDebit = 0
      let totalCredit = 0
      for (const l of lineList) {
        if (l.account_id === acc.id) {
          totalDebit += Number(l.debit || 0)
          totalCredit += Number(l.credit || 0)
        }
      }
      const rawBalance = totalDebit - totalCredit
      const balance = acc.normal_balance === 'debit' ? rawBalance : -rawBalance
      return {
        account_id: acc.id,
        account_code: acc.code,
        account_name: acc.name,
        account_type: acc.type,
        normal_balance: acc.normal_balance,
        total_debit: totalDebit,
        total_credit: totalCredit,
        balance,
      }
    })

    return balances
  },

  /**
   * Kertas kerja Neraca Saldo & Penyesuaian (worksheet).
   *
   * Kolom:
   *   - Sebelum penyesuaian = seluruh jurnal posted sampai period_end,
   *     KECUALI jurnal penyesuaian (reference_type='adjusting') yang
   *     tanggalnya berada di dalam periode terpilih.
   *   - Penyesuaian = jurnal penyesuaian di dalam periode terpilih.
   *   - Setelah penyesuaian = penjumlahan keduanya.
   *
   * Penempatan debit/kredit memakai posisi neto akun (debit − kredit),
   * sehingga akun kontra otomatis pindah ke kolom sebaliknya.
   */
  async getTrialBalanceWorksheet(
    periodStart?: string,
    periodEnd?: string
  ): Promise<TrialBalanceWorksheet> {
    const { data: accounts, error: accErr } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('is_active', true)
      .order('code')

    if (accErr) throw accErr
    const accList = (accounts || []) as Account[]

    let query = supabase
      .from('journal_lines')
      .select(
        '*, journal:journal_entries!inner(id, journal_number, entry_date, description, reference_type, status)'
      )
      .eq('journal.status', 'posted')
      .order('entry_date', { foreignTable: 'journal', ascending: true })

    if (periodEnd && periodEnd.trim() !== '') {
      query = query.lt('journal.entry_date', businessDayRangeIso(periodEnd).end)
    }

    const { data: lines, error: lineErr } = await query
    if (lineErr) throw lineErr

    type LineWithJournal = JournalLine & {
      journal?: {
        id: string
        journal_number: string
        entry_date: string
        description: string
        reference_type?: string | null
        status: string
      }
    }

    const lineList = (lines || []) as LineWithJournal[]

    const startMs = periodStart
      ? new Date(periodStart + 'T00:00:00.000').getTime()
      : -Infinity
    const endMs = periodEnd
      ? new Date(periodEnd + 'T23:59:59.999').getTime()
      : Infinity

    const raw = new Map<
      string,
      { unadjDebit: number; unadjCredit: number; adjDebit: number; adjCredit: number }
    >()
    const getAcc = (id: string) => {
      let v = raw.get(id)
      if (!v) {
        v = { unadjDebit: 0, unadjCredit: 0, adjDebit: 0, adjCredit: 0 }
        raw.set(id, v)
      }
      return v
    }

    const adjustmentJournals = new Map<string, JournalEntry>()

    for (const l of lineList) {
      const j = l.journal
      if (!j) continue

      const debit = Number(l.debit || 0)
      const credit = Number(l.credit || 0)
      const t = new Date(j.entry_date).getTime()

      const isAdjustmentInPeriod =
        j.reference_type === 'adjusting' && t >= startMs && t <= endMs

      const acc = getAcc(l.account_id)
      if (isAdjustmentInPeriod) {
        acc.adjDebit += debit
        acc.adjCredit += credit

        let journal = adjustmentJournals.get(j.id)
        if (!journal) {
          journal = {
            id: j.id,
            journal_number: j.journal_number,
            entry_date: j.entry_date,
            description: j.description,
            reference_type: 'adjusting',
            status: 'posted',
            created_at: '',
            updated_at: '',
            lines: [],
          }
          adjustmentJournals.set(j.id, journal)
        }
        journal.lines!.push(l)
      } else {
        acc.unadjDebit += debit
        acc.unadjCredit += credit
      }
    }

    const rows = accList
      .map((acc) => {
        const v = raw.get(acc.id) || {
          unadjDebit: 0,
          unadjCredit: 0,
          adjDebit: 0,
          adjCredit: 0,
        }
        const unadjNet = v.unadjDebit - v.unadjCredit
        const adjNet = v.adjDebit - v.adjCredit
        const adjustedNet = unadjNet + adjNet

        return {
          account_id: acc.id,
          account_code: acc.code,
          account_name: acc.name,
          account_type: acc.type,
          normal_balance: acc.normal_balance,
          unadjusted_debit: unadjNet > 0 ? unadjNet : 0,
          unadjusted_credit: unadjNet < 0 ? Math.abs(unadjNet) : 0,
          adjustment_debit: adjNet > 0 ? adjNet : 0,
          adjustment_credit: adjNet < 0 ? Math.abs(adjNet) : 0,
          adjusted_debit: adjustedNet > 0 ? adjustedNet : 0,
          adjusted_credit: adjustedNet < 0 ? Math.abs(adjustedNet) : 0,
        }
      })
      .filter(
        (r) =>
          r.unadjusted_debit !== 0 ||
          r.unadjusted_credit !== 0 ||
          r.adjustment_debit !== 0 ||
          r.adjustment_credit !== 0 ||
          r.adjusted_debit !== 0 ||
          r.adjusted_credit !== 0
      )

    const totals = rows.reduce(
      (t, r) => ({
        unadjusted_debit: t.unadjusted_debit + r.unadjusted_debit,
        unadjusted_credit: t.unadjusted_credit + r.unadjusted_credit,
        adjustment_debit: t.adjustment_debit + r.adjustment_debit,
        adjustment_credit: t.adjustment_credit + r.adjustment_credit,
        adjusted_debit: t.adjusted_debit + r.adjusted_debit,
        adjusted_credit: t.adjusted_credit + r.adjusted_credit,
      }),
      {
        unadjusted_debit: 0,
        unadjusted_credit: 0,
        adjustment_debit: 0,
        adjustment_credit: 0,
        adjusted_debit: 0,
        adjusted_credit: 0,
      }
    )

    return {
      rows,
      adjustments: Array.from(adjustmentJournals.values()).sort((a, b) =>
        a.entry_date < b.entry_date ? 1 : -1
      ),
      period_start: periodStart,
      period_end: periodEnd,
      totals,
    }
  },

  /**
   * Posting jurnal penyesuaian (AJP).
   * Berbeda dari jurnal umum: reference_type ditandai 'adjusting'
   * supaya terpisah di kertas kerja Neraca Saldo & Penyesuaian.
   */
  async postAdjustingJournal(input: JournalInput): Promise<string> {
    const { data, error } = await supabase.rpc('post_adjusting_journal', {
      p_entry_date: input.entry_date,
      p_description: input.description,
      p_lines: input.lines,
      p_entry_time: input.entry_time || null,
    })

    if (error) throw error
    return data as string
  },

  /** Jurnal penyesuaian dalam rentang tanggal (dengan baris akun). */
  async getAdjustingJournals(
    startDate?: string,
    endDate?: string
  ): Promise<JournalEntry[]> {
    let query = supabase
      .from('journal_entries')
      .select('*, lines:journal_lines(*)')
      .eq('reference_type', 'adjusting')
      .eq('status', 'posted')
      .order('entry_date', { ascending: false })

    if (startDate && startDate.trim() !== '') {
      query = query.gte('entry_date', businessDayRangeIso(startDate).start)
    }
    if (endDate && endDate.trim() !== '') {
      query = query.lt('entry_date', businessDayRangeIso(endDate).end)
    }

    const { data, error } = await query
    if (error) throw error
    return (data || []) as JournalEntry[]
  },

  /** Riwayat baris buku besar untuk satu akun. */
  async getLedger(
    accountId: string,
    startDate?: string,
    endDate?: string
  ): Promise<{ balance: number; entries: LedgerEntry[] }> {
    // Saldo awal sampai sebelum startDate. Tanpa startDate = 0 (semua baris sudah tercakup di rentang).
    // Catatan: getAccountBalances mengembalikan saldo TERNORMALISASI (kredit = positif utk akun
    // normal-kredit), sedangkan delta baris di bawah memakai basis debit-mentah (debit - credit).
    // Konversi balik ke basis debit supaya kedua basis sama.
    let before = 0
    if (startDate && startDate.trim() !== '') {
      // 'YYYY-MM-DD' + 'T00:00:00' = tengah malam LOKAL (bukan UTC) -> minus 1 hari = akhir hari sebelumnya
      const prevDay = new Date(new Date(startDate + 'T00:00:00').getTime() - 86400000)
        .toLocaleDateString('en-CA') // en-CA == format 'YYYY-MM-DD'
      const allBalances = await this.getAccountBalances(prevDay)
      const found = allBalances.find((b) => b.account_id === accountId)
      if (found) before = found.normal_balance === 'debit' ? found.balance : -found.balance
    }

    let query = supabase
      .from('journal_lines')
      .select('*, journal:journal_entries!inner(id, journal_number, entry_date, description, reference_type, status)')
      .eq('account_id', accountId)
      .eq('journal.status', 'posted')
      .order('entry_date', { foreignTable: 'journal', ascending: true })

    if (startDate && startDate.trim() !== '') {
      query = query.gte('journal.entry_date', businessDayRangeIso(startDate).start)
    }
    if (endDate && endDate.trim() !== '') {
      query = query.lt('journal.entry_date', businessDayRangeIso(endDate).end)
    }

    const { data, error } = await query
    if (error) throw error

    const rows = (data || []) as Array<JournalLine & { journal?: { id: string; journal_number: string; entry_date: string; description: string; reference_type?: string; status: string } }>

    let running = before
    const entries: LedgerEntry[] = rows.map((r) => {
      const debit = Number(r.debit || 0)
      const credit = Number(r.credit || 0)
      running = running + debit - credit
      return {
        entry_date: r.journal?.entry_date || r.created_at,
        journal_number: r.journal?.journal_number || '',
        description: r.journal?.description || '',
        reference_type: r.journal?.reference_type,
        debit,
        credit,
        balance: running,
      }
    })

    return { balance: before, entries }
  },

  // ============================================================
  // Laporan: Arus Kas
  // ============================================================

  /** Ringkasan arus kas: total debit/kredit per akun kas/bank dalam rentang. */
  async getCashFlow(startDate?: string, endDate?: string): Promise<{
    cashIn: number
    cashOut: number
    netCash: number
    lines: Array<{ entry_date: string; journal_number: string; description: string; debit: number; credit: number; customer_name?: string | null; is_payment?: boolean }>
  }> {
    const { data: cashAccounts, error: accErr } = await supabase
      .from('chart_of_accounts')
      .select('id, code, name')
      .in('code', ['1-1000', '1-1010'])

    if (accErr) throw accErr
    const cashIds = (cashAccounts || []).map((a) => a.id)
    if (cashIds.length === 0) {
      return { cashIn: 0, cashOut: 0, netCash: 0, lines: [] }
    }

    let query = supabase
      .from('journal_lines')
      .select('account_code, account_name, debit, credit, created_at, journal:journal_entries!inner(id, journal_number, entry_date, description, reference_type, reference_id, status)')
      .in('account_id', cashIds)
      .eq('journal.status', 'posted')
      .order('entry_date', { foreignTable: 'journal', ascending: true })

    if (startDate && startDate.trim() !== '') query = query.gte('journal.entry_date', businessDayRangeIso(startDate).start)
    if (endDate && endDate.trim() !== '') query = query.lt('journal.entry_date', businessDayRangeIso(endDate).end)

    const { data, error } = await query
    if (error) throw error

    const rows = (data || []) as unknown as Array<{ account_code: string; account_name: string; debit: number; credit: number; created_at: string; journal?: { journal_number: string; entry_date: string; description: string; reference_type?: string; reference_id?: string } }>

    // Ambil nama customer untuk jurnal pembayaran (reference_type = payment, reference_id = id transaksi)
    const paymentTxIds = rows
      .map((r) => r.journal?.reference_type === 'payment' ? r.journal?.reference_id : null)
      .filter((id): id is string => !!id)
    const uniqueTxIds = [...new Set(paymentTxIds)]

    const customerNameById = new Map<string, string>()
    if (uniqueTxIds.length > 0) {
      const { data: txRows, error: txErr } = await supabase
        .from('transactions')
        .select('id, customer_name')
        .in('id', uniqueTxIds)
      if (txErr) throw txErr
      for (const t of (txRows || [])) {
        customerNameById.set(t.id, t.customer_name || '')
      }
    }

    let cashIn = 0
    let cashOut = 0
    const lines = rows.map((r) => {
      const debit = Number(r.debit || 0)
      const credit = Number(r.credit || 0)
      cashIn += debit
      cashOut += credit
      const isPayment = r.journal?.reference_type === 'payment'
      const customerName = isPayment && r.journal?.reference_id ? (customerNameById.get(r.journal.reference_id) || null) : null
      return {
        entry_date: r.journal?.entry_date || r.created_at,
        journal_number: r.journal?.journal_number || '',
        description: r.journal?.description || '',
        account_code: r.account_code,
        account_name: r.account_name,
        customer_name: customerName,
        is_payment: isPayment,
        debit,
        credit,
      }
    })

    return { cashIn, cashOut, netCash: cashIn - cashOut, lines }
  },

  // ============================================================
  // Laba Aktual & Direalisasi (2 Akun Laba)
  // ============================================================

  /**
   * Mendapatkan summary laba aktual dan direalisasi dari database function.
   * - Laba Aktual: Total profit dari semua transaksi
   * - Laba Direalisasi: Profit yang sudah terima kas (bisa diambil owner)
   */
  async getProfitSummary(startDate?: string, endDate?: string): Promise<{
    total_revenue: number
    total_cogs: number
    total_profit: number
    realized_revenue: number
    realized_cogs: number
    realized_profit: number
  }> {
    const storeId = await requireCurrentStoreId()
    const { data, error } = await supabase.rpc('get_profit_summary', {
      p_store_id: storeId,
      p_start_date: startDate || null,
      p_end_date: endDate || null
    })

    if (error) throw error

    const result = data?.[0] || {}
    return {
      total_revenue: Number(result.total_revenue || 0),
      total_cogs: Number(result.total_cogs || 0),
      total_profit: Number(result.total_profit || 0),
      realized_revenue: Number(result.realized_revenue || 0),
      realized_cogs: Number(result.realized_cogs || 0),
      realized_profit: Number(result.realized_profit || 0),
    }
  },

  /**
   * Laba riil dari ALOKASI PEMBAYARAN per item.
   *
   * Menjumlahkan laba terealisasi seluruh transaksi aktif (bukan batal) memakai
   * rumus yang sama dengan laporan penjualan:
   *   laba item = (subtotal − diskon − retur) − (HPP − HPP retur)
   *   terealisasi = laba item × min(allocated_amount / subtotal bersih, 1)
   *
   * `transaction_item_payments` adalah sumber kebenaran: hanya bagian laba
   * yang benar-benar sudah dibayar pelanggan yang dihitung sebagai laba riil.
   *
   * Mengembalikan:
   *   - totalProfit       : laba kotor akrual semua transaksi (termasuk piutang)
   *   - realizedProfit    : laba yang sudah terealisasi lewat pembayaran
   *   - unrealizedProfit  : laba yang masih tertahan di piutang
   *   - receivableAmount  : sisa piutang (remaining_amount) transaksi aktif
   */
  async getRealizedProfitFromAllocations(startDate?: string, endDate?: string): Promise<{
    totalProfit: number
    realizedProfit: number
    unrealizedProfit: number
    receivableAmount: number
  }> {
    // Ambil transaksi aktif + item + produk (untuk HPP) + alokasi pembayaran.
    let txQuery = supabase
      .from('transactions')
      .select(`
        id,
        discount,
        paid_amount,
        remaining_amount,
        created_at,
        items:transaction_items(
          id,
          product_id,
          quantity,
          subtotal,
          product:v_products(price_buy),
          allocations:transaction_item_payments(allocated_amount)
        )
      `)
      .neq('status', 'batal')
      .order('created_at', { ascending: true })

    if (startDate && startDate.trim() !== '') {
      txQuery = txQuery.gte('created_at', businessDayRangeIso(startDate).start)
    }
    if (endDate && endDate.trim() !== '') {
      txQuery = txQuery.lt('created_at', businessDayRangeIso(endDate).end)
    }

    const { data: transactions, error } = await txQuery
    if (error) throw error

    const txList = (transactions || []) as any[]

    // Retur per transaksi (distribusi per produk oleh computeRealizedProfit).
    const returnsByTx = new Map<string, any[]>()
    if (txList.length > 0) {
      const txIds = txList.map((t) => t.id)
      const { data: returns, error: returnsError } = await supabase
        .from('returns')
        .select('*, items:v_return_items(*)')
        .in('transaction_id', txIds)

      if (returnsError) throw returnsError
      for (const r of (returns || []) as any[]) {
        const list = returnsByTx.get(r.transaction_id) || []
        list.push(r)
        returnsByTx.set(r.transaction_id, list)
      }
    }

    let totalProfit = 0
    let realizedProfit = 0
    let unrealizedProfit = 0
    let receivableAmount = 0

    for (const tx of txList) {
      const items = tx.items || []

      // item_id -> total allocated_amount
      const paidByItem = new Map<string, number>()
      let totalAllocated = 0
      for (const item of items) {
        const allocations = item.allocations || []
        const allocated = allocations.reduce(
          (sum: number, a: any) => sum + Number(a.allocated_amount || 0),
          0
        )
        if (allocated > 0) paidByItem.set(item.id, allocated)
        totalAllocated += allocated
      }

      // Data lama: pembayaran cicilan (add_transaction_payment) tidak selalu
      // membuat baris alokasi. Selisih antara uang yang sudah dibayar dan yang
      // teralokasi ditambahkan FIFO ke item yang belum lunas — sama seperti
      // allocate_payment_to_items() di database — agar laba riil tidak
      // under-state karena alokasi yang hilang.
      const paidTotal = Number(tx.paid_amount || 0)
      let unallocated = paidTotal - totalAllocated
      if (unallocated > 0.01) {
        for (const item of items) {
          if (unallocated <= 0.01) break
          const current = paidByItem.get(item.id) || 0
          const itemRemaining = Number(item.subtotal || 0) - current
          if (itemRemaining <= 0) continue
          const topUp = Math.min(unallocated, itemRemaining)
          paidByItem.set(item.id, current + topUp)
          unallocated -= topUp
        }
      }

      const result = computeRealizedProfit({
        items,
        returns: returnsByTx.get(tx.id) || [],
        transactionDiscount: Number(tx.discount || 0),
        paidByItem,
      })

      totalProfit += result.totalProfit
      realizedProfit += result.realizedProfit
      unrealizedProfit += result.unrealizedProfit
      receivableAmount += Number(tx.remaining_amount || 0)
    }

    return { totalProfit, realizedProfit, unrealizedProfit, receivableAmount }
  },

  /**
   * Laporan Laba Terealisasi untuk satu periode.
   *
   * Menyajikan tiga sudut pandang laba sekaligus:
   *  1. Akrual      — laba kotor penjualan yang TERJADI di periode
   *                   (pendapatan bersih − HPP bersih, termasuk retur & PPN).
   *  2. Realisasi   — bagian laba akrual itu yang sudah dibayar pelanggan
   *                   (cohort penjualan periode); sisanya masih tertahan.
   *  3. Kas laba    — laba dari pembayaran yang MASUK selama periode, termasuk
   *                   pelunasan penjualan periode sebelumnya (basis kas).
   *
   * Rumus laba per item sama dengan laporan penjualan:
   *   laba item = (subtotal − diskon − retur) − (HPP − HPP retur)
   *   terealisasi = laba item × min(terbayar / subtotal bersih, 1)
   */
  async getRealizedProfitStatement(
    startDate: string,
    endDate: string
  ): Promise<RealizedProfitStatement> {
    const start = businessDayRangeIso(startDate).start
    const end = businessDayRangeIso(endDate).end

    // ============================================================
    // BAGIAN 1 — Penjualan yang terjadi di periode (akrual)
    // ============================================================
    const { data: cohortTx, error: cohortErr } = await supabase
      .from('transactions')
      .select(
        `id, discount, paid_amount, tax_mode, tax_amount, created_at,
         items:transaction_items(
           id, product_id, quantity, subtotal, created_at,
           product:v_products(price_buy),
           allocations:transaction_item_payments(allocated_amount)
         )`
      )
      .neq('status', 'batal')
      .gte('created_at', start)
      .lt('created_at', end)
      .order('created_at', { ascending: true })

    if (cohortErr) throw cohortErr

    const cohortList = (cohortTx || []) as any[]
    const cohortIds = cohortList.map((t) => t.id)
    const cohortReturns = await this.fetchReturnsByTx(cohortIds)

    let accrualProfit = 0
    let netSales = 0
    let netCogs = 0
    let cohortTotalProfit = 0
    let cohortRealized = 0

    for (const tx of cohortList) {
      const items = tx.items || []
      const txReturns = cohortReturns.get(tx.id) || []
      const totals = this.computeNetSalesAndCogs(items, tx, txReturns)
      netSales += totals.netSales
      netCogs += totals.netCogs
      accrualProfit += totals.netSales - totals.netCogs

      // Realisasi kumulatif atas cohort ini: pakai SEMUA alokasi (semua waktu).
      const paidByItem = new Map<string, number>()
      let totalAllocated = 0
      for (const item of items) {
        const allocated = (item.allocations || []).reduce(
          (s: number, a: any) => s + Number(a.allocated_amount || 0),
          0
        )
        if (allocated > 0) paidByItem.set(item.id, allocated)
        totalAllocated += allocated
      }
      this.applyLegacyFifoTopUp(items, paidByItem, Number(tx.paid_amount || 0), totalAllocated)

      const r = computeRealizedProfit({
        items,
        returns: txReturns,
        transactionDiscount: Number(tx.discount || 0),
        paidByItem,
      })
      cohortTotalProfit += r.totalProfit
      cohortRealized += r.realizedProfit
    }

    const realizationRatio =
      cohortTotalProfit > 0 ? Math.min(Math.max(cohortRealized / cohortTotalProfit, 0), 1) : 0
    const realizedFromPeriod = accrualProfit * realizationRatio
    const unrealizedFromPeriod = accrualProfit - realizedFromPeriod
    const realizationRate = realizationRatio * 100

    // ============================================================
    // BAGIAN 2 — Kas laba yang masuk di periode (basis kas)
    // ============================================================
    const { data: paymentsInPeriod, error: payErr } = await supabase
      .from('transaction_payments')
      .select('transaction_id, amount, payment_date')
      .gte('payment_date', startDate)
      .lte('payment_date', endDate)

    if (payErr) throw payErr

    const payments = (paymentsInPeriod || []) as any[]
    const cashReceived = payments.reduce((s, p) => s + Number(p.amount || 0), 0)
    const cashTxIds = [...new Set(payments.map((p) => p.transaction_id))]

    let cashRealizedProfit = 0
    if (cashTxIds.length > 0) {
      const { data: cashTx, error: cashErr } = await supabase
        .from('transactions')
        .select(
          `id, discount, paid_amount, created_at,
           items:transaction_items(
             id, product_id, quantity, subtotal, created_at,
             product:v_products(price_buy),
             allocations:transaction_item_payments(
               item_id, allocated_amount,
               payment:transaction_payments!inner(payment_date)
             )
           )`
        )
        .neq('status', 'batal')
        .in('id', cashTxIds)

      if (cashErr) throw cashErr

      const cashList = (cashTx || []) as any[]
      const cashReturns = await this.fetchReturnsByTx(cashTxIds)
      const inPeriod = (d?: string | null) =>
        !!d && d >= startDate && d <= endDate

      for (const tx of cashList) {
        const items = tx.items || []
        const txReturns = cashReturns.get(tx.id) || []

        // Alokasi yang jatuh di periode + akumulasi semua alokasi (untuk sisa item).
        const paidByItem = new Map<string, number>()
        const allPaidByItem = new Map<string, number>()
        let inPeriodAllocated = 0
        for (const item of items) {
          for (const a of item.allocations || []) {
            const amount = Number(a.allocated_amount || 0)
            allPaidByItem.set(item.id, (allPaidByItem.get(item.id) || 0) + amount)
            if (inPeriod(a.payment?.payment_date)) {
              paidByItem.set(item.id, (paidByItem.get(item.id) || 0) + amount)
              inPeriodAllocated += amount
            }
          }
        }

        // Uang yang benar-benar masuk untuk transaksi ini selama periode.
        const paidInPeriod = payments
          .filter((p) => p.transaction_id === tx.id)
          .reduce((s, p) => s + Number(p.amount || 0), 0)

        this.applyLegacyFifoTopUp(items, paidByItem, paidInPeriod, inPeriodAllocated, allPaidByItem)

        const r = computeRealizedProfit({
          items,
          returns: txReturns,
          transactionDiscount: Number(tx.discount || 0),
          paidByItem,
        })
        cashRealizedProfit += r.realizedProfit
      }
    }

    return {
      period_start: startDate,
      period_end: endDate,
      accrual_profit: accrualProfit,
      net_sales: netSales,
      net_cogs: netCogs,
      realized_from_period: realizedFromPeriod,
      unrealized_from_period: unrealizedFromPeriod,
      realization_rate: realizationRate,
      cash_realized_profit: cashRealizedProfit,
      cash_received: cashReceived,
      transaction_count: cohortList.length,
    }
  },

  /**
   * Laporan Piutang (aging receivables) per periode.
   *
   * Memakai data transaksi (bukan jurnal). Menyajikan:
   *  - Mutasi periode: piutang awal + penjualan kredit − pembayaran − retur
   *    = sisa akhir (dihitung dari peristiwa, akurat untuk periode lampau).
   *  - Rincian per pelanggan per akhir periode, dikelompokkan menurut umur
   *    tagihan (0–3 bln, 3–6 bln, 6 bln–1 thn, >1 thn).
   */
  async getReceivablesStatement(
    startDate: string,
    endDate: string
  ): Promise<ReceivablesStatement> {
    const report = await agingReceivablesService.getReceivablesPeriodReport(startDate, endDate)
    return {
      as_of_date: report.as_of_date,
      customer_count: report.summary.customer_count,
      grand_total: report.summary.grand_total,
      total_current: report.summary.total_current,
      total_3_6: report.summary.total_3_6,
      total_6_12: report.summary.total_6_12,
      total_over1year: report.summary.total_over1year,
      rows: report.rows.map((row) => ({
        customer_id: row.customer_id,
        customer_name: row.customer_name,
        kecamatan: row.kecamatan,
        current: row.current,
        days3_6: row.days3_6,
        days6_12: row.days6_12,
        over1year: row.over1year,
        total: row.total,
        oldest_date: row.oldest_date,
      })),
      movement: report.movement,
    }
  },

  /** Ambil retur (beserta item) untuk sekumpulan transaksi, dikelompokkan per tx. */
  async fetchReturnsByTx(txIds: string[]): Promise<Map<string, any[]>> {
    const map = new Map<string, any[]>()
    if (txIds.length === 0) return map
    const { data, error } = await supabase
      .from('returns')
      .select('*, items:v_return_items(*)')
      .in('transaction_id', txIds)
    if (error) throw error
    for (const r of (data || []) as any[]) {
      const list = map.get(r.transaction_id) || []
      list.push(r)
      map.set(r.transaction_id, list)
    }
    return map
  },

  /** Pendapatan bersih & HPP bersih satu transaksi (retur & PPN diperhitungkan). */
  computeNetSalesAndCogs(
    items: any[],
    tx: any,
    txReturns: any[]
  ): { netSales: number; netCogs: number } {
    let gross = 0
    let rawCogs = 0
    for (const item of items) {
      const qty = Number(item.quantity || 0)
      gross += Number(item.subtotal || 0)
      rawCogs += Number(item.product?.price_buy || 0) * qty
    }
    let returnValue = 0
    let returnedCogs = 0
    for (const r of txReturns) {
      for (const ri of r.items || []) {
        returnValue += Number(ri.price || 0) * Number(ri.quantity || 0)
        returnedCogs += Number(ri.price_buy || 0) * Number(ri.quantity || 0)
      }
    }
    const taxInclusive =
      tx.tax_mode === 'inclusive' ? Number(tx.tax_amount || 0) : 0
    const netSales = gross - Number(tx.discount || 0) - returnValue - taxInclusive
    const netCogs = rawCogs - returnedCogs
    return { netSales, netCogs }
  },

  /**
   * Data lama: pembayaran cicilan bisa tidak punya baris alokasi. Selisih antara
   * uang masuk dan yang teralokasi ditambahkan FIFO ke item tertua yang belum
   * lunas — sama seperti allocate_payment_to_items() — agar laba tidak
   * under-state.
   */
  applyLegacyFifoTopUp(
    items: any[],
    paidByItem: Map<string, number>,
    paidTotal: number,
    totalAllocated: number,
    allPaidByItem?: Map<string, number>
  ) {
    let unallocated = paidTotal - totalAllocated
    if (unallocated <= 0.01) return
    const ordered = [...items].sort((a, b) => {
      const ta = a.created_at ? String(a.created_at) : ''
      const tb = b.created_at ? String(b.created_at) : ''
      return ta < tb ? -1 : ta > tb ? 1 : 0
    })
    for (const item of ordered) {
      if (unallocated <= 0.01) break
      const already = (allPaidByItem?.get(item.id) ?? paidByItem.get(item.id)) || 0
      const itemRemaining = Number(item.subtotal || 0) - already
      if (itemRemaining <= 0.01) continue
      const topUp = Math.min(unallocated, itemRemaining)
      paidByItem.set(item.id, (paidByItem.get(item.id) || 0) + topUp)
      if (allPaidByItem) allPaidByItem.set(item.id, already + topUp)
      unallocated -= topUp
    }
  },

  /**
   * LEGACY: Menghitung laba terealisasi (cash-based profit) berdasarkan alokasi pembayaran per item.
   * Ini menunjukkan berapa laba yang benar-benar bisa dipakai untuk modal usaha.
   *
   * Rumus per item:
   *   Allocated Revenue = SUM(allocated_amount untuk item ini)
   *   Item HPP = price_buy × quantity
   *   Realised Profit per item = Allocated Revenue - Item HPP
   *
   * DEPRECATED: Gunakan getProfitSummary() untuk metode baru (simplified proportional).
   */
  async getRealisedProfit(startDate?: string, endDate?: string): Promise<RealisedProfitResult> {
    // Ambil semua transaksi dengan items dan alokasi pembayaran
    let query = supabase
      .from('transactions')
      .select(`
        id,
        total,
        paid_amount,
        remaining_amount,
        items:transaction_items(
          id,
          product_id,
          quantity,
          price,
          subtotal,
          product:v_products(price_buy),
          allocations:transaction_item_payments(allocated_amount)
        )
      `)
      .order('created_at', { ascending: false })

    if (startDate && startDate.trim() !== '') {
      query = query.gte('created_at', new Date(startDate + 'T00:00:00.000').toISOString())
    }
    if (endDate && endDate.trim() !== '') {
      query = query.lte('created_at', new Date(endDate + 'T23:59:59.999').toISOString())
    }

    const { data: transactions, error } = await query

    if (error) throw error

    let totalRevenue = 0
    let realisedRevenue = 0
    let unrealisedRevenue = 0
    let totalCOGS = 0
    let realisedCOGS = 0

    for (const tx of transactions || []) {
      const total = Number((tx as any).total || 0)
      const paid = Number((tx as any).paid_amount || 0)
      const remaining = Number((tx as any).remaining_amount || 0)

      totalRevenue += total
      realisedRevenue += paid
      unrealisedRevenue += remaining

      // Hitung per item
      const items = (tx as any).items || []
      for (const item of items) {
        const priceBuy = item.product?.price_buy || 0
        const qty = Number(item.quantity || 0)
        const itemCOGS = priceBuy * qty

        totalCOGS += itemCOGS

        // Total yang sudah dibayar untuk item ini
        const allocations = item.allocations || []
        const allocatedAmount = allocations.reduce((sum: number, alloc: any) => {
          return sum + Number(alloc.allocated_amount || 0)
        }, 0)

        // Jika item ini sudah ada alokasi pembayaran, hitung HPP yang terealisasi
        if (allocatedAmount > 0) {
          // Rasio pembayaran untuk item ini
          const itemSubtotal = Number(item.subtotal || 0)
          const allocationRatio = itemSubtotal > 0 ? allocatedAmount / itemSubtotal : 0

          // HPP yang terealisasi = HPP × rasio pembayaran item
          realisedCOGS += itemCOGS * allocationRatio
        }
      }
    }

    // Laba = Pendapatan - HPP
    const totalProfit = totalRevenue - totalCOGS
    const realisedProfit = realisedRevenue - realisedCOGS
    const unrealisedProfit = totalProfit - realisedProfit

    return {
      realisedProfit,
      unrealisedProfit,
      totalProfit,
      realisedRevenue,
      unrealisedRevenue,
      totalRevenue,
      totalCOGS,
    }
  },

  /**
   * Aktivitas pendapatan & beban dalam periode (dasar laporan Laba Rugi).
   *
   * PENTING: jurnal penutup (`closing`), jurnal penyesuaian (`adjusting`) dan
   * reklasifikasi laba (`reclassify`) DIKECUALIKAN. Jurnal penutup men-nol-kan
   * akun pendapatan/beban, sehingga kalau ikut dihitung laporan laba rugi akan
   * tampak nol/negatif. Jurnal penyesuaian sudah dihitung sebagai bagian dari
   * saldo akun pada laporan neraca, tapi untuk Laba Rugi kita pakai aktivitas
   * asli periode saja.
   *
   * Return `byAccount`: agregat per akun (dipakai laporan Laba Rugi per akun).
   */
  async getPeriodActivity(startDate: string, endDate: string): Promise<{
    totalPendapatan: number
    totalBeban: number
    labaBersih: number
    byAccount: Array<{
      account_id: string
      account_code: string
      account_name: string
      account_type: 'pendapatan' | 'beban'
      amount: number
    }>
  }> {
    // Filter tanggal & status di server agar tidak menarik seluruh baris jurnal.
    // `entry_date` adalah timestamptz ber-jam: batas memakai rentang hari LOKAL
    // (setengah-terbuka) agar tidak ada baris yang terlewat/tergeser.
    const startIso = businessDayRangeIso(startDate).start
    const endIso = businessDayRangeIso(endDate).end

    const { data: lines, error } = await supabase
      .from('journal_lines')
      .select(`
        debit,
        credit,
        account_id,
        account:chart_of_accounts!inner(code, name, type),
        journal:journal_entries!inner(entry_date, status, reference_type)
      `)
      .eq('journal.status', 'posted')
      .gte('journal.entry_date', startIso)
      .lt('journal.entry_date', endIso)

    if (error) throw error

    const excludedTypes = new Set(['closing', 'adjusting', 'reclassify'])
    const accountMap = new Map<string, {
      account_id: string
      account_code: string
      account_name: string
      account_type: 'pendapatan' | 'beban'
      amount: number
    }>()

    let totalPendapatan = 0
    let totalBeban = 0

    // Filter manual di JS karena Supabase tidak support nested filter di join
    for (const line of lines || []) {
      const journal = (line as any).journal
      if (!journal?.entry_date) continue
      if (excludedTypes.has(journal.reference_type)) continue

      // Tanggal bisnis = bagian tanggal UTC dari entry_date (lihat
      // businessDayRangeIso di utils/date.ts).
      const date = String(journal.entry_date).replace(' ', 'T').slice(0, 10)
      if (date < startDate || date > endDate) continue

      const account = (line as any).account
      const accountType = account?.type
      if (accountType !== 'pendapatan' && accountType !== 'beban') continue

      const debit = Number((line as any).debit || 0)
      const credit = Number((line as any).credit || 0)
      const amount = accountType === 'pendapatan' ? credit - debit : debit - credit

      if (accountType === 'pendapatan') totalPendapatan += amount
      else totalBeban += amount

      const accountId = (line as any).account_id as string
      const existing = accountMap.get(accountId)
      if (existing) {
        existing.amount += amount
      } else {
        accountMap.set(accountId, {
          account_id: accountId,
          account_code: account?.code || '',
          account_name: account?.name || '',
          account_type: accountType,
          amount,
        })
      }
    }

    return {
      totalPendapatan,
      totalBeban,
      labaBersih: totalPendapatan - totalBeban,
      byAccount: Array.from(accountMap.values()),
    }
  },

  /**
   * Hitung total pendapatan dan beban dalam periode tertentu (untuk preview tutup buku).
   * Memakai getPeriodActivity() sehingga jurnal penutup/penyesuaian tidak ikut.
   */
  async getPeriodProfitLoss(startDate: string, endDate: string): Promise<{
    totalPendapatan: number
    totalBeban: number
    labaBersih: number
  }> {
    const activity = await this.getPeriodActivity(startDate, endDate)
    return {
      totalPendapatan: activity.totalPendapatan,
      totalBeban: activity.totalBeban,
      labaBersih: activity.labaBersih,
    }
  },

  /**
   * Analitik tren keuangan: titik pendapatan/beban/laba bulanan (trailing
   * `months` bulan s/d akhir periode) + perbandingan periode sekarang vs
   * periode sebelumnya yang sama panjang.
   *
   * Sumber sama dengan laporan Laba Rugi (jurnal posted, tanpa jurnal
   * penutup/penyesuaian/reklasifikasi). Seluruh baris diambil sekali untuk
   * rentang gabungan, lalu diagregasi di memori — menghindari N query.
   */
  async getFinancialTrend(
    startDate: string,
    endDate: string,
    months = 12
  ): Promise<FinancialTrend> {
    const isoToDate = (s: string) => new Date(`${s}T00:00:00Z`)
    const dateToIso = (d: Date) => d.toISOString().slice(0, 10)
    const addDays = (s: string, n: number) => {
      const d = isoToDate(s)
      d.setUTCDate(d.getUTCDate() + n)
      return dateToIso(d)
    }

    // Periode pembanding: panjang sama, tepat sebelum periode sekarang.
    const currentLen = Math.round(
      (isoToDate(endDate).getTime() - isoToDate(startDate).getTime()) / 86_400_000
    ) + 1
    const prevEnd = addDays(startDate, -1)
    const prevStart = addDays(prevEnd, -(currentLen - 1))

    // Awal jendela tren: awal bulan dari (bulan akhir − (months−1)).
    const endD = isoToDate(endDate)
    const trendStartD = new Date(
      Date.UTC(endD.getUTCFullYear(), endD.getUTCMonth() - (months - 1), 1)
    )
    const trendStart = dateToIso(trendStartD)

    // Ambil garis jurnal sekali untuk rentang gabungan (trend ∪ pembanding).
    const rangeStart = trendStart < prevStart ? trendStart : prevStart
    const rangeStartIso = businessDayRangeIso(rangeStart).start
    const rangeEndIso = businessDayRangeIso(endDate).end

    const { data: lines, error } = await supabase
      .from('journal_lines')
      .select(`
        debit,
        credit,
        account_id,
        account:chart_of_accounts!inner(code, name, type),
        journal:journal_entries!inner(entry_date, status, reference_type)
      `)
      .eq('journal.status', 'posted')
      .gte('journal.entry_date', rangeStartIso)
      .lt('journal.entry_date', rangeEndIso)

    if (error) throw error

    const excludedTypes = new Set(['closing', 'adjusting', 'reclassify'])
    // Baris bersih per bulan (untuk grafik) DAN per tanggal (untuk total
    // periode yang akurat walau periodenya parsial).
    const revenueByMonth = new Map<string, number>()
    const expenseByMonth = new Map<string, number>()
    const revenueByDate = new Map<string, number>()
    const expenseByDate = new Map<string, number>()

    for (const line of (lines || []) as any[]) {
      const journal = line.journal
      if (!journal?.entry_date) continue
      if (excludedTypes.has(journal.reference_type)) continue

      const date = String(journal.entry_date).replace(' ', 'T').slice(0, 10)
      if (!date) continue
      const month = date.slice(0, 7)

      const accountType = line.account?.type
      if (accountType !== 'pendapatan' && accountType !== 'beban') continue

      const debit = Number(line.debit || 0)
      const credit = Number(line.credit || 0)
      const amount = accountType === 'pendapatan' ? credit - debit : debit - credit

      if (accountType === 'pendapatan') {
        revenueByMonth.set(month, (revenueByMonth.get(month) || 0) + amount)
        revenueByDate.set(date, (revenueByDate.get(date) || 0) + amount)
      } else {
        expenseByMonth.set(month, (expenseByMonth.get(month) || 0) + amount)
        expenseByDate.set(date, (expenseByDate.get(date) || 0) + amount)
      }
    }

    // Titik bulanan.
    const points: FinancialTrendPoint[] = []
    for (let i = 0; i < months; i++) {
      const d = new Date(
        Date.UTC(trendStartD.getUTCFullYear(), trendStartD.getUTCMonth() + i, 1)
      )
      const key = dateToIso(d).slice(0, 7)
      const revenue = revenueByMonth.get(key) || 0
      const expenses = expenseByMonth.get(key) || 0
      points.push({ month: key, revenue, expenses, net_profit: revenue - expenses })
    }

    // Total periode dihitung dari tanggal persis (inklusif kedua ujung).
    const sumRange = (s: string, e: string): FinancialTrendTotals => {
      let revenue = 0
      let expenses = 0
      for (const [date, amount] of revenueByDate) {
        if (date >= s && date <= e) revenue += amount
      }
      for (const [date, amount] of expenseByDate) {
        if (date >= s && date <= e) expenses += amount
      }
      return { revenue, expenses, net_profit: revenue - expenses }
    }

    const current = sumRange(startDate, endDate)
    const previous = sumRange(prevStart, prevEnd)
    const pct = (cur: number, prev: number): number | null =>
      prev === 0 ? null : ((cur - prev) / Math.abs(prev)) * 100

    return {
      period_start: startDate,
      period_end: endDate,
      points,
      comparison: {
        current_start: startDate,
        current_end: endDate,
        previous_start: prevStart,
        previous_end: prevEnd,
        current,
        previous,
        revenue_delta: current.revenue - previous.revenue,
        expenses_delta: current.expenses - previous.expenses,
        net_profit_delta: current.net_profit - previous.net_profit,
        revenue_delta_pct: pct(current.revenue, previous.revenue),
        expenses_delta_pct: pct(current.expenses, previous.expenses),
        net_profit_delta_pct: pct(current.net_profit, previous.net_profit),
      },
    }
  },

  // ============================================================
  // Laporan Keuangan Lengkap
  // ============================================================

  /**
   * Susun paket laporan keuangan lengkap untuk satu periode:
   * Laba Rugi, Perubahan Ekuitas, dan Posisi Keuangan (Neraca).
   *
   * Mengambil seluruh baris jurnal posted (bukan per akun) supaya
   * perhitungan saldo awal/akhir dan mutasi ekuitas konsisten dengan
   * buku besar. Logika penyusunan ada di `buildFinancialStatements()`.
   */
  async getFinancialStatements(
    periodStart: string,
    periodEnd: string
  ): Promise<FinancialStatements> {
    const { data: accounts, error: accErr } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('is_active', true)
      .order('code')

    if (accErr) throw accErr
    const accountList = (accounts || []) as Account[]

    const { data: lines, error: lineErr } = await supabase
      .from('journal_lines')
      .select(
        'account_id, debit, credit, journal:journal_entries!inner(entry_date, status, reference_type)'
      )
      .eq('journal.status', 'posted')
      .lt('journal.entry_date', businessDayRangeIso(periodEnd).end)

    if (lineErr) throw lineErr

    // Supabase tanpa generated types menafsirkan relasi join sebagai array;
    // relasi many-to-one ini sebenarnya objek. Normalisasi keduanya.
    const rows = (lines || []) as unknown as Array<{
      account_id: string
      debit: number
      credit: number
      journal?:
        | { entry_date: string; status: string; reference_type?: string | null }
        | Array<{ entry_date: string; status: string; reference_type?: string | null }>
    }>

    const journalOf = (r: (typeof rows)[number]) =>
      Array.isArray(r.journal) ? r.journal[0] : r.journal

    return buildFinancialStatements({
      accounts: accountList,
      lines: rows.map((r) => ({
        account_id: r.account_id,
        debit: Number(r.debit || 0),
        credit: Number(r.credit || 0),
        entry_date: journalOf(r)?.entry_date || '',
        reference_type: journalOf(r)?.reference_type,
      })),
      periodStart,
      periodEnd,
    })
  },

  // ============================================================
  // Tutup Buku (Closing Period)
  // ============================================================

  async getClosingPeriods(): Promise<ClosingPeriod[]> {
    const { data, error } = await supabase
      .from('closing_periods')
      .select('*')
      .order('period_end', { ascending: false })

    if (error) throw error

    // Parse snapshot_balances dari JSONB ke array
    return (data || []).map(cp => ({
      ...cp,
      snapshot_balances: cp.snapshot_balances
        ? (Array.isArray(cp.snapshot_balances)
            ? cp.snapshot_balances
            : [])
        : []
    }))
  },

  async getClosingPeriod(id: string): Promise<ClosingPeriod | null> {
    const { data, error } = await supabase
      .from('closing_periods')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    return data ? {
      ...data,
      snapshot_balances: data.snapshot_balances
        ? (Array.isArray(data.snapshot_balances)
            ? data.snapshot_balances
            : [])
        : []
    } : null
  },

  async closePeriod(input: ClosePeriodInput): Promise<string> {
    const { data, error } = await supabase.rpc('close_period', {
      p_period_start: input.period_start,
      p_period_end: input.period_end,
      p_notes: input.notes || null
    })

    if (error) throw error
    return data as string
  },

  async reopenPeriod(closingId: string): Promise<void> {
    const { error } = await supabase.rpc('reopen_period', {
      p_closing_id: closingId
    })

    if (error) throw error
  },

  async deletePeriod(closingId: string): Promise<void> {
    const { error } = await supabase.rpc('delete_closing_period', {
      p_closing_id: closingId
    })

    if (error) throw error
  },

  async checkPeriodClosed(date: string): Promise<boolean> {
    const storeId = await requireCurrentStoreId()
    if (!storeId) return false

    const { data, error } = await supabase.rpc('check_period_closed', {
      p_date: date,
      p_store_id: storeId
    })

    if (error) throw error
    return data as boolean
  },

  // ============================================================
  // Jurnal Otomatis: Stok Awal Produk
  // ============================================================

  /**
   * Buat jurnal otomatis untuk stok awal produk.
   * Dipanggil saat produk dibuat dengan stok > 0.
   *
   * Jurnal:
   * Debit: Persediaan Barang (1-1200)
   * Kredit: Modal Pemilik (3-3000)
   */
  async postInitialStockJournal(
    productId: string,
    productName: string,
    initialStock: number,
    priceBuy: number
  ): Promise<string | null> {
    if (initialStock <= 0) return null

    const totalValue = initialStock * priceBuy

    // Cari akun Persediaan Barang (1-1200) dan Modal Pemilik (3-3000)
    const persediaanId = await this.getAccountIdByCode('1-1200')
    const modalId = await this.getAccountIdByCode('3-3000')

    if (!persediaanId || !modalId) {
      console.warn('Akun Persediaan Barang atau Modal Pemilik tidak ditemukan. Jurnal stok awal tidak dibuat.')
      return null
    }

    // Buat jurnal via RPC post_journal
    try {
      const journalId = await this.createJournal({
        entry_date: new Date().toISOString().split('T')[0],
        description: `Stok awal produk: ${productName} (${initialStock} unit @ Rp ${priceBuy.toLocaleString('id-ID')})`,
        lines: [
          {
            account_id: persediaanId,
            debit: totalValue,
            credit: 0,
          },
          {
            account_id: modalId,
            debit: 0,
            credit: totalValue,
          }
        ]
      })

      return journalId
    } catch (error) {
      console.error('Error posting initial stock journal:', error)
      return null
    }
  },

  /**
   * Helper: Cari ID akun berdasarkan kode
   */
  async getAccountIdByCode(code: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .select('id')
      .eq('code', code)
      .eq('is_active', true)
      .single()

    if (error) return null
    return data?.id || null
  },
}
