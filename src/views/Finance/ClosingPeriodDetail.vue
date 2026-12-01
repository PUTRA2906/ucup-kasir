<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import { financeServiceAdapter as financeService } from '@/services'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import type { ClosingPeriod, AccountBalance, JournalEntry } from '@/types/database'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()

const loading = ref(false)
const closingPeriod = ref<ClosingPeriod | null>(null)
const snapshotBalances = ref<AccountBalance[]>([])
const closingJournal = ref<JournalEntry | null>(null)

const closingId = computed(() => route.params.id as string)

const journalTotalDebit = computed(() =>
  (closingJournal.value?.lines || []).reduce((s, l) => s + Number(l.debit || 0), 0)
)
const journalTotalCredit = computed(() =>
  (closingJournal.value?.lines || []).reduce((s, l) => s + Number(l.credit || 0), 0)
)
const journalBalanced = computed(() => Math.abs(journalTotalDebit.value - journalTotalCredit.value) < 0.01)

const groupedBalances = computed(() => {
  const groups: Record<string, AccountBalance[]> = {
    aset: [],
    kewajiban: [],
    ekuitas: [],
    pendapatan: [],
    beban: [],
  }

  snapshotBalances.value.forEach((b) => {
    if (groups[b.account_type]) {
      groups[b.account_type].push(b)
    }
  })

  return groups
})

const totalAset = computed(() => groupedBalances.value.aset.reduce((sum, b) => sum + b.balance, 0))
const totalKewajiban = computed(() => groupedBalances.value.kewajiban.reduce((sum, b) => sum + b.balance, 0))
const totalEkuitas = computed(() => groupedBalances.value.ekuitas.reduce((sum, b) => sum + b.balance, 0))

const isBalanced = computed(() => {
  const diff = Math.abs(totalAset.value - (totalKewajiban.value + totalEkuitas.value))
  return diff < 0.01
})

const balanceDifference = computed(() =>
  Math.abs(totalAset.value - (totalKewajiban.value + totalEkuitas.value))
)

// Kelompok snapshot untuk tabel mobile
const snapshotGroups = computed(() => [
  { key: 'aset', label: 'Aset', rows: groupedBalances.value.aset, total: totalAset.value, showTotal: true },
  { key: 'kewajiban', label: 'Kewajiban', rows: groupedBalances.value.kewajiban, total: totalKewajiban.value, showTotal: true },
  { key: 'ekuitas', label: 'Ekuitas', rows: groupedBalances.value.ekuitas, total: totalEkuitas.value, showTotal: true },
  { key: 'pendapatan', label: 'Pendapatan', rows: groupedBalances.value.pendapatan, total: 0, showTotal: false },
  { key: 'beban', label: 'Beban', rows: groupedBalances.value.beban, total: 0, showTotal: false },
].filter((g) => g.rows.length > 0))

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

const formatNumber = (amount: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(amount || 0)

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const periodLabel = computed(() => {
  if (!closingPeriod.value) return ''
  return `${formatDate(closingPeriod.value.period_start)} – ${formatDate(closingPeriod.value.period_end)}`
})

const loadData = async () => {
  loading.value = true
  try {
    const data = await financeService.getClosingPeriod(closingId.value)
    if (!data) {
      toast.error('Gagal', 'Periode tutup buku tidak ditemukan')
      router.replace('/finance/closing-periods')
      return
    }
    closingPeriod.value = data
    snapshotBalances.value = data.snapshot_balances || []

    // Cari jurnal penutup milik periode ini
    try {
      const journals = await financeService.getJournals()
      closingJournal.value =
        journals.find((j) => j.reference_type === 'closing' && j.reference_id === data.id) ||
        journals.find(
          (j) =>
            j.reference_type === 'closing' &&
            !j.reference_id &&
            String(j.entry_date || '').slice(0, 10) === data.period_end
        ) ||
        null
    } catch {
      closingJournal.value = null
    }
  } catch (error: unknown) {
    toast.error('Gagal Memuat Data', error instanceof Error ? error.message : 'Terjadi kesalahan')
  } finally {
    loading.value = false
  }
}

const handleReopen = async () => {
  if (!closingPeriod.value) return

  const confirmed = await confirm({
    title: 'Buka Kembali Periode?',
    message: `Apakah Anda yakin ingin membuka kembali periode ${formatDate(closingPeriod.value.period_start)} - ${formatDate(closingPeriod.value.period_end)}?\n\nJurnal penutup akan dibatalkan dan transaksi dalam periode ini dapat diubah kembali.`,
    confirmText: 'Ya, Buka Kembali',
    cancelText: 'Batal',
    // Buka kembali periode bukan tindakan destruktif → tombol utama (bukan merah)
    variant: 'primary',
  })

  if (!confirmed) return

  loading.value = true
  try {
    await financeService.reopenPeriod(closingId.value)
    toast.success('Berhasil', 'Periode berhasil dibuka kembali')
    router.replace('/finance/closing-periods')
  } catch (error: unknown) {
    toast.error('Gagal Membuka Periode', error instanceof Error ? error.message : 'Terjadi kesalahan')
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  navigateBackOr(router, '/finance/closing-periods')
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Detail Tutup Buku" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="-mx-4 space-y-4 px-5 pb-24 md:hidden">
      <header class="flex items-center gap-3">
        <button
          type="button"
          aria-label="Kembali"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-300"
          @click="goBack"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div class="min-w-0">
          <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">Snapshot Saldo</p>
          <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Detail Tutup Buku</h1>
        </div>
      </header>

      <div v-if="loading" class="space-y-2.5">
        <div class="h-[104px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[200px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <template v-else-if="closingPeriod">
        <!-- Info periode -->
        <section class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-start gap-3">
            <span
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              :class="
                closingPeriod.status === 'closed'
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
              "
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Periode ditutup</p>
              <p class="mt-0.5 text-sm font-extrabold leading-snug text-slate-900 dark:text-white">{{ periodLabel }}</p>
              <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{{ formatDateTime(closingPeriod.closed_at) }}</p>
            </div>
            <span
              class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
              :class="
                closingPeriod.status === 'closed'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              "
            >
              {{ closingPeriod.status === 'closed' ? 'Tertutup' : 'Terbuka' }}
            </span>
          </div>

          <p
            v-if="closingPeriod.notes"
            class="mt-3 rounded-xl bg-slate-50 px-2.5 py-2 text-[11px] leading-snug text-slate-600 dark:bg-slate-900/60 dark:text-slate-300"
          >
            {{ closingPeriod.notes }}
          </p>

          <button
            v-if="closingPeriod.status === 'closed'"
            type="button"
            class="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-700 active:scale-[.98] dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
            @click="handleReopen"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="10" width="16" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 017.5-2" />
            </svg>
            Buka Kembali Periode
          </button>
        </section>

        <!-- Jurnal penutup -->
        <section class="overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-700/60">
            <div class="min-w-0">
              <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Jurnal Penutup</h2>
              <p v-if="closingJournal" class="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {{ closingJournal.journal_number }} · {{ formatDate(closingJournal.entry_date) }}
              </p>
            </div>
            <span
              v-if="closingJournal"
              class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
              :class="
                closingJournal.status === 'void'
                  ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
              "
            >
              {{ closingJournal.status === 'void' ? 'Dibatalkan' : 'Posted' }}
            </span>
          </div>

          <template v-if="closingJournal">
            <table class="w-full border-collapse text-[11px]">
              <thead>
                <tr class="bg-slate-50 text-[10px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                  <th class="px-3 py-2.5 text-left font-bold">Akun</th>
                  <th class="px-3 py-2.5 text-right font-bold">Debit</th>
                  <th class="px-3 py-2.5 text-right font-bold">Kredit</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="line in closingJournal.lines"
                  :key="line.id"
                  class="border-t border-slate-100 even:bg-slate-100/70 dark:border-slate-700/60 dark:even:bg-slate-900/40"
                >
                  <td class="px-3 py-2.5 align-top leading-snug text-slate-700 dark:text-slate-300">
                    <span class="block font-semibold text-slate-900 dark:text-white">{{ line.account_name }}</span>
                    <span class="text-[10px] text-slate-400 dark:text-slate-500">{{ line.account_code }}</span>
                  </td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-slate-900 dark:text-white">
                    {{ Number(line.debit) > 0 ? formatNumber(Number(line.debit)) : '-' }}
                  </td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right align-top tabular-nums text-slate-900 dark:text-white">
                    {{ Number(line.credit) > 0 ? formatNumber(Number(line.credit)) : '-' }}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="border-t-2 border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                  <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total</td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {{ formatNumber(journalTotalDebit) }}
                  </td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {{ formatNumber(journalTotalCredit) }}
                  </td>
                </tr>
              </tfoot>
            </table>
            <p
              class="px-4 py-2.5 text-[11px] font-medium"
              :class="journalBalanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
            >
              {{ journalBalanced ? 'Jurnal balance (debit = kredit) ✓' : 'Jurnal tidak balance' }}
            </p>
          </template>
          <p v-else class="px-4 py-4 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            Tidak ada jurnal penutup untuk periode ini (tidak ada aktivitas pendapatan/beban).
          </p>
        </section>

        <!-- Ringkasan neraca -->
        <section class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Ringkasan Neraca</h2>

          <div class="mt-3 grid grid-cols-3 gap-2 text-center">
            <div class="rounded-2xl bg-emerald-50 p-2.5 dark:bg-emerald-500/10">
              <p class="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Aset</p>
              <p class="mt-0.5 truncate text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{{ formatNumber(totalAset) }}</p>
            </div>
            <div class="rounded-2xl bg-rose-50 p-2.5 dark:bg-rose-500/10">
              <p class="text-[10px] font-semibold text-rose-600 dark:text-rose-400">Kewajiban</p>
              <p class="mt-0.5 truncate text-xs font-extrabold text-rose-700 dark:text-rose-300">{{ formatNumber(totalKewajiban) }}</p>
            </div>
            <div class="rounded-2xl bg-blue-50 p-2.5 dark:bg-blue-500/10">
              <p class="text-[10px] font-semibold text-blue-600 dark:text-blue-400">Ekuitas</p>
              <p class="mt-0.5 truncate text-xs font-extrabold text-blue-700 dark:text-blue-300">{{ formatNumber(totalEkuitas) }}</p>
            </div>
          </div>

          <p
            class="mt-3 rounded-xl px-3 py-2 text-[11px] font-bold"
            :class="
              isBalanced
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
            "
          >
            {{
              isBalanced
                ? 'Balance: Aset = Kewajiban + Ekuitas ✓'
                : 'Tidak balance: selisih ' + formatNumber(balanceDifference)
            }}
          </p>
        </section>

        <!-- Snapshot saldo -->
        <section class="overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="border-b border-slate-100 px-4 py-3 dark:border-slate-700/60">
            <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Snapshot Saldo Akun</h2>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {{ snapshotBalances.length }} akun per {{ formatDate(closingPeriod.period_end) }}
            </p>
          </div>

          <table class="w-full border-collapse text-[11px]">
            <tbody>
              <template v-for="group in snapshotGroups" :key="group.key">
                <tr class="bg-slate-50 dark:bg-slate-900/60">
                  <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {{ group.label }}
                  </td>
                </tr>
                <tr
                  v-for="bal in group.rows"
                  :key="bal.account_id"
                  class="border-t border-slate-100 dark:border-slate-700/60"
                >
                  <td class="px-3 py-2.5 pl-5 align-top leading-snug text-slate-700 dark:text-slate-300">
                    <span class="block font-semibold text-slate-900 dark:text-white">{{ bal.account_name }}</span>
                    <span class="text-[10px] text-slate-400 dark:text-slate-500">{{ bal.account_code }}</span>
                    <span v-if="bal.account_code === '3-3100'" class="mt-0.5 block text-[10px] text-slate-400 dark:text-slate-500">
                      Laba dari piutang yang belum dibayar (belum terima kas)
                    </span>
                    <span v-if="bal.account_code === '3-3200'" class="mt-0.5 block text-[10px] text-slate-400 dark:text-slate-500">
                      Laba yang sudah terima kas (tersedia untuk diambil owner)
                    </span>
                  </td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums text-slate-900 dark:text-white">
                    {{ formatNumber(bal.balance) }}
                  </td>
                </tr>
                <tr v-if="group.showTotal" class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                  <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total {{ group.label }}</td>
                  <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {{ formatNumber(group.total) }}
                  </td>
                </tr>
              </template>
            </tbody>
          </table>

          <p
            v-if="snapshotBalances.length === 0"
            class="px-4 py-6 text-center text-[11px] text-slate-400 dark:text-slate-500"
          >
            Snapshot saldo tidak tersedia untuk periode ini.
          </p>
        </section>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Memuat data...</p>
        </div>
      </div>

      <template v-else-if="closingPeriod">
        <!-- Info Card -->
        <div class="mb-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h2 class="text-sm font-bold text-gray-900 dark:text-white">
                Periode {{ formatDate(closingPeriod.period_start) }} - {{ formatDate(closingPeriod.period_end) }}
              </h2>
              <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Ditutup pada {{ formatDateTime(closingPeriod.closed_at) }}
              </p>
              <p v-if="closingPeriod.notes" class="mt-2 text-xs text-gray-600 dark:text-gray-300">
                {{ closingPeriod.notes }}
              </p>
            </div>
            <span
              class="rounded-full px-3 py-1 text-xs font-semibold"
              :class="closingPeriod.status === 'closed'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-500/10 dark:text-gray-400'"
            >
              {{ closingPeriod.status === 'closed' ? 'Tertutup' : 'Terbuka' }}
            </span>
          </div>

          <!-- Action Button -->
          <div v-if="closingPeriod.status === 'closed'" class="mt-4 flex justify-end">
            <button
              @click="handleReopen"
              class="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
            >
              Buka Kembali Periode
            </button>
          </div>
        </div>

        <!-- Jurnal Penutup -->
        <div class="mb-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">Jurnal Penutup</h3>
            <span
              v-if="closingJournal"
              class="rounded-lg px-2 py-0.5 text-[10px] font-semibold"
              :class="closingJournal.status === 'void'
                ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'"
            >
              {{ closingJournal.status === 'void' ? 'Dibatalkan' : 'Posted' }}
            </span>
          </div>

          <div v-if="closingJournal" class="overflow-x-auto">
            <p class="mb-2 text-[11px] text-gray-500 dark:text-gray-400">
              {{ closingJournal.journal_number }} · {{ formatDate(closingJournal.entry_date) }}
            </p>
            <table class="w-full text-xs">
              <thead>
                <tr class="border-b border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400">
                  <th class="py-1.5 pr-2 text-left font-medium">Akun</th>
                  <th class="px-2 py-1.5 text-right font-medium">Debit</th>
                  <th class="py-1.5 pl-2 text-right font-medium">Kredit</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="line in closingJournal.lines" :key="line.id">
                  <td class="py-1.5 pr-2 text-gray-700 dark:text-gray-300">
                    {{ line.account_code }} {{ line.account_name }}
                  </td>
                  <td class="px-2 py-1.5 text-right text-gray-900 dark:text-white">
                    {{ Number(line.debit) > 0 ? formatCurrency(Number(line.debit)) : '-' }}
                  </td>
                  <td class="py-1.5 pl-2 text-right text-gray-900 dark:text-white">
                    {{ Number(line.credit) > 0 ? formatCurrency(Number(line.credit)) : '-' }}
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="border-t-2 border-gray-300 font-bold dark:border-gray-600">
                  <td class="py-2 pr-2 text-gray-900 dark:text-white">Total</td>
                  <td class="px-2 py-2 text-right text-gray-900 dark:text-white">{{ formatCurrency(journalTotalDebit) }}</td>
                  <td class="py-2 pl-2 text-right text-gray-900 dark:text-white">{{ formatCurrency(journalTotalCredit) }}</td>
                </tr>
              </tfoot>
            </table>
            <p
              class="mt-2 text-xs font-medium"
              :class="journalBalanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'"
            >
              {{ journalBalanced ? '✓ Jurnal balance (debit = kredit)' : '✗ Jurnal tidak balance' }}
            </p>
          </div>
          <p v-else class="text-xs text-gray-500 dark:text-gray-400">
            Tidak ada jurnal penutup untuk periode ini (tidak ada aktivitas pendapatan/beban).
          </p>
        </div>

        <!-- Balance Summary -->
        <div class="mb-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <h3 class="mb-3 text-sm font-bold text-gray-900 dark:text-white">Ringkasan Neraca</h3>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
              <p class="text-xs text-emerald-600 dark:text-emerald-400">Total Aset</p>
              <p class="mt-1 text-base font-bold text-emerald-700 dark:text-emerald-300">{{ formatCurrency(totalAset) }}</p>
            </div>
            <div class="rounded-xl bg-red-50 p-3 dark:bg-red-500/10">
              <p class="text-xs text-red-600 dark:text-red-400">Total Kewajiban</p>
              <p class="mt-1 text-base font-bold text-red-700 dark:text-red-300">{{ formatCurrency(totalKewajiban) }}</p>
            </div>
            <div class="rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10">
              <p class="text-xs text-blue-600 dark:text-blue-400">Total Ekuitas</p>
              <p class="mt-1 text-base font-bold text-blue-700 dark:text-blue-300">{{ formatCurrency(totalEkuitas) }}</p>
            </div>
          </div>

          <!-- Balance Check -->
          <div
            class="mt-3 rounded-xl px-3 py-2"
            :class="isBalanced
              ? 'border border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              : 'border border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10'"
          >
            <p class="text-xs font-bold" :class="isBalanced ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'">
              {{ isBalanced ? '✓ Balance: Aset = Kewajiban + Ekuitas' : '⚠️ Tidak Balance: selisih ' + formatCurrency(balanceDifference) }}
            </p>
          </div>
        </div>

        <!-- Snapshot Saldo -->
        <div class="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <h3 class="mb-4 text-sm font-bold text-gray-900 dark:text-white">Snapshot Saldo Akun</h3>

          <div class="space-y-4 text-xs">
            <!-- Aset -->
            <div v-if="groupedBalances.aset.length > 0">
              <h5 class="mb-2 font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Aset</h5>
              <div class="space-y-1.5">
                <div v-for="bal in groupedBalances.aset" :key="bal.account_id" class="flex justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
                  <span class="text-gray-700 dark:text-gray-300">{{ bal.account_code }} {{ bal.account_name }}</span>
                  <span class="font-semibold text-gray-900 dark:text-white">{{ formatCurrency(bal.balance) }}</span>
                </div>
              </div>
              <div class="mt-2 flex justify-between border-t border-gray-200 pt-2 dark:border-gray-700">
                <span class="font-bold text-gray-700 dark:text-gray-300">Total Aset</span>
                <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(totalAset) }}</span>
              </div>
            </div>

            <!-- Kewajiban -->
            <div v-if="groupedBalances.kewajiban.length > 0">
              <h5 class="mb-2 font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Kewajiban</h5>
              <div class="space-y-1.5">
                <div v-for="bal in groupedBalances.kewajiban" :key="bal.account_id" class="flex justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
                  <span class="text-gray-700 dark:text-gray-300">{{ bal.account_code }} {{ bal.account_name }}</span>
                  <span class="font-semibold text-gray-900 dark:text-white">{{ formatCurrency(bal.balance) }}</span>
                </div>
              </div>
              <div class="mt-2 flex justify-between border-t border-gray-200 pt-2 dark:border-gray-700">
                <span class="font-bold text-gray-700 dark:text-gray-300">Total Kewajiban</span>
                <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(totalKewajiban) }}</span>
              </div>
            </div>

            <!-- Ekuitas -->
            <div v-if="groupedBalances.ekuitas.length > 0">
              <h5 class="mb-2 font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Ekuitas</h5>
              <div class="space-y-1.5">
                <div v-for="bal in groupedBalances.ekuitas" :key="bal.account_id" class="rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
                  <div class="flex justify-between">
                    <div class="flex-1">
                      <span class="text-gray-700 dark:text-gray-300">{{ bal.account_code }} {{ bal.account_name }}</span>
                      <!-- Keterangan khusus untuk Laba Piutang (belum terealisasi) -->
                      <p v-if="bal.account_code === '3-3100'" class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">
                        Laba dari piutang yang belum dibayar (belum terima kas)
                      </p>
                      <!-- Keterangan khusus untuk Laba Direalisasi -->
                      <p v-if="bal.account_code === '3-3200'" class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">
                        Laba yang sudah terima kas (tersedia untuk diambil owner)
                      </p>
                    </div>
                    <span class="font-semibold text-gray-900 dark:text-white">{{ formatCurrency(bal.balance) }}</span>
                  </div>
                </div>
              </div>
              <div class="mt-2 flex justify-between border-t border-gray-200 pt-2 dark:border-gray-700">
                <span class="font-bold text-gray-700 dark:text-gray-300">Total Ekuitas</span>
                <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(totalEkuitas) }}</span>
              </div>
            </div>

            <!-- Pendapatan (Seharusnya 0 setelah tutup buku) -->
            <div v-if="groupedBalances.pendapatan.length > 0">
              <h5 class="mb-2 font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Pendapatan (Sudah Ditutup)</h5>
              <div class="space-y-1.5">
                <div v-for="bal in groupedBalances.pendapatan" :key="bal.account_id" class="flex justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
                  <span class="text-gray-700 dark:text-gray-300">{{ bal.account_code }} {{ bal.account_name }}</span>
                  <span class="font-semibold text-gray-900 dark:text-white">{{ formatCurrency(bal.balance) }}</span>
                </div>
              </div>
            </div>

            <!-- Beban (Seharusnya 0 setelah tutup buku) -->
            <div v-if="groupedBalances.beban.length > 0">
              <h5 class="mb-2 font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Beban (Sudah Ditutup)</h5>
              <div class="space-y-1.5">
                <div v-for="bal in groupedBalances.beban" :key="bal.account_id" class="flex justify-between rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
                  <span class="text-gray-700 dark:text-gray-300">{{ bal.account_code }} {{ bal.account_name }}</span>
                  <span class="font-semibold text-gray-900 dark:text-white">{{ formatCurrency(bal.balance) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>
