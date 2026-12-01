<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import { financeServiceAdapter as financeService } from '@/services'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import type { ClosingPeriod } from '@/types/database'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ClosePeriodModal from '@/components/finance/ClosePeriodModal.vue'

const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()

const loading = ref(false)
const periods = ref<ClosingPeriod[]>([])
const filterStatus = ref<'all' | 'closed' | 'reopened'>('all')
const showClosePeriodModal = ref(false)
const expandedIds = ref<string[]>([])

const filteredPeriods = computed(() => {
  if (filterStatus.value === 'all') return periods.value
  return periods.value.filter((p) => p.status === filterStatus.value)
})

const closedCount = computed(() => periods.value.filter((p) => p.status === 'closed').length)
const reopenedCount = computed(() => periods.value.filter((p) => p.status === 'reopened').length)

// Periode terakhir yang masih terkunci (urutan service: period_end desc)
const latestClosed = computed(() => periods.value.find((p) => p.status === 'closed') || null)
const isLocked = computed(() => !!latestClosed.value)
const statusLabel = computed(() => {
  if (latestClosed.value) return 'Pembukuan terkunci'
  return periods.value.length ? 'Pembukuan terbuka' : 'Belum ada periode tertutup'
})

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)

const periodLabel = (period: ClosingPeriod) =>
  `${formatDate(period.period_start)} – ${formatDate(period.period_end)}`

// Ringkasan dari snapshot saldo (aset / kewajiban / ekuitas)
const periodSummary = (period: ClosingPeriod) => {
  const sums = { aset: 0, kewajiban: 0, ekuitas: 0 }
  for (const bal of period.snapshot_balances || []) {
    if (bal.account_type === 'aset' || bal.account_type === 'kewajiban' || bal.account_type === 'ekuitas') {
      sums[bal.account_type] += Number(bal.balance || 0)
    }
  }
  return sums
}

const toggleExpanded = (id: string) => {
  const idx = expandedIds.value.indexOf(id)
  if (idx >= 0) expandedIds.value.splice(idx, 1)
  else expandedIds.value.push(id)
}

const isExpanded = (id: string) => expandedIds.value.includes(id)

const goBack = () => {
  navigateBackOr(router, '/quick-menu/keuangan')
}

const fetchPeriods = async () => {
  loading.value = true
  try {
    periods.value = await financeService.getClosingPeriods()
  } catch (error: unknown) {
    toast.error('Gagal Memuat Data', error instanceof Error ? error.message : 'Terjadi kesalahan')
  } finally {
    loading.value = false
  }
}

const handleReopen = async (period: ClosingPeriod) => {
  const confirmed = await confirm({
    title: 'Buka Kembali Periode?',
    message: `Buka kembali periode ${formatDate(period.period_start)} - ${formatDate(period.period_end)}?\n\nTransaksi dalam periode ini akan bisa diubah kembali.\nAnda perlu tutup ulang periode ini setelah selesai.`,
    confirmText: 'Ya, Buka Kembali',
    cancelText: 'Batal',
    variant: 'danger',
  })

  if (!confirmed) return

  try {
    await financeService.reopenPeriod(period.id)
    toast.success('Berhasil', 'Periode berhasil dibuka kembali')
    await fetchPeriods()
  } catch (error: unknown) {
    toast.error('Gagal Membuka Periode', error instanceof Error ? error.message : 'Terjadi kesalahan')
  }
}

const handleDelete = async (period: ClosingPeriod) => {
  const confirmed = await confirm({
    title: 'Hapus Periode?',
    message: `Hapus periode ${formatDate(period.period_start)} - ${formatDate(period.period_end)}?\n\nPeringatan: Tindakan ini tidak dapat dibatalkan!\nSnapshot saldo dan data periode akan dihapus permanen.`,
    confirmText: 'Ya, Hapus',
    cancelText: 'Batal',
    variant: 'danger',
  })

  if (!confirmed) return

  try {
    await financeService.deletePeriod(period.id)
    toast.success('Berhasil', 'Periode berhasil dihapus')
    await fetchPeriods()
  } catch (error: unknown) {
    toast.error('Gagal Menghapus Periode', error instanceof Error ? error.message : 'Terjadi kesalahan')
  }
}

const handleClosePeriodSuccess = async () => {
  await fetchPeriods()
}

onMounted(() => {
  fetchPeriods()
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Tutup Buku" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="-mx-4 space-y-4 px-5 pb-24 md:hidden">
      <header class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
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
            <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">Riwayat &amp; penjadwalan</p>
            <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Tutup Buku</h1>
          </div>
        </div>
        <button
          type="button"
          aria-label="Tutup periode baru"
          class="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)] active:scale-95"
          @click="showClosePeriodModal = true"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </header>

      <!-- Loading -->
      <div v-if="loading" class="space-y-2.5">
        <div class="h-[132px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-8 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[92px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <template v-else>
        <!-- Status pembukuan -->
        <section class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-center gap-3">
            <span
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              :class="
                isLocked
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
              "
            >
              <svg v-if="isLocked" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 018 0v3" />
              </svg>
              <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 017.5-2" />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Status pembukuan</p>
              <p class="mt-0.5 truncate text-sm font-extrabold text-slate-900 dark:text-white">{{ statusLabel }}</p>
            </div>
            <span
              class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
              :class="
                isLocked
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              "
            >
              {{ isLocked ? 'Terkunci' : 'Terbuka' }}
            </span>
          </div>

          <div class="mt-3 grid grid-cols-2 gap-2">
            <div class="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-900/60">
              <div class="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Terkunci sampai</div>
              <div class="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">
                {{ latestClosed ? formatDate(latestClosed.period_end) : 'Belum ada' }}
              </div>
            </div>
            <div class="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-900/60">
              <div class="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Periode ditutup</div>
              <div class="mt-0.5 text-xs font-extrabold text-slate-900 dark:text-white">{{ closedCount }} periode</div>
            </div>
          </div>

          <button
            type="button"
            class="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white active:scale-[.98]"
            @click="showClosePeriodModal = true"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="4" y="10" width="16" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 018 0v3" />
            </svg>
            Tutup Periode Baru
          </button>
        </section>

        <!-- Riwayat penutupan -->
        <section class="space-y-2.5">
          <h2 class="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Riwayat Penutupan</h2>

          <div class="flex gap-2 overflow-x-auto pb-0.5">
            <button
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
              :class="
                filterStatus === 'all'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="filterStatus = 'all'"
            >
              Semua ({{ periods.length }})
            </button>
            <button
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
              :class="
                filterStatus === 'closed'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="filterStatus = 'closed'"
            >
              Ditutup ({{ closedCount }})
            </button>
            <button
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
              :class="
                filterStatus === 'reopened'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="filterStatus = 'reopened'"
            >
              Dibuka kembali ({{ reopenedCount }})
            </button>
          </div>

          <!-- Kosong -->
          <div
            v-if="filteredPeriods.length === 0"
            class="rounded-3xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800"
          >
            {{ periods.length ? 'Tidak ada riwayat pada filter ini.' : 'Belum ada penutupan pembukuan.' }}
          </div>

          <!-- Kartu riwayat -->
          <div
            v-for="period in filteredPeriods"
            :key="period.id"
            class="rounded-2xl bg-white p-3.5 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <button
              type="button"
              class="flex w-full items-start justify-between gap-3 text-left"
              :aria-expanded="isExpanded(period.id)"
              @click="toggleExpanded(period.id)"
            >
              <span class="min-w-0">
                <span class="flex flex-wrap items-center gap-1.5">
                  <span class="font-extrabold text-slate-900 dark:text-white">{{ periodLabel(period) }}</span>
                  <span
                    class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                    :class="
                      period.status === 'closed'
                        ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                    "
                  >
                    {{ period.status === 'closed' ? 'Ditutup' : 'Dibuka kembali' }}
                  </span>
                </span>
                <span class="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">
                  {{ period.status === 'closed' ? 'Ditutup' : 'Pernah ditutup' }} {{ formatDateTime(period.closed_at) }}
                </span>
              </span>
              <svg
                class="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform"
                :class="{ 'rotate-180': isExpanded(period.id) }"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div class="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <div class="text-slate-400 dark:text-slate-500">Aset</div>
                <div class="truncate font-bold text-slate-900 dark:text-white">{{ formatNumber(periodSummary(period).aset) }}</div>
              </div>
              <div>
                <div class="text-slate-400 dark:text-slate-500">Kewajiban</div>
                <div class="truncate font-bold text-rose-600 dark:text-rose-400">{{ formatNumber(periodSummary(period).kewajiban) }}</div>
              </div>
              <div>
                <div class="text-slate-400 dark:text-slate-500">Ekuitas</div>
                <div class="truncate font-bold text-emerald-600 dark:text-emerald-400">{{ formatNumber(periodSummary(period).ekuitas) }}</div>
              </div>
            </div>

            <!-- Detail -->
            <div v-if="isExpanded(period.id)" class="mt-3 space-y-2 rounded-2xl border border-slate-200 p-3 text-[11px] dark:border-slate-700">
              <div class="flex items-start justify-between gap-3">
                <span class="text-slate-500 dark:text-slate-400">Periode</span>
                <span class="text-right font-bold text-slate-900 dark:text-white">{{ periodLabel(period) }}</span>
              </div>
              <div class="flex items-start justify-between gap-3">
                <span class="text-slate-500 dark:text-slate-400">Ditutup pada</span>
                <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDateTime(period.closed_at) }}</span>
              </div>
              <div class="flex items-start justify-between gap-3">
                <span class="text-slate-500 dark:text-slate-400">Akun snapshot</span>
                <span class="text-right font-bold text-slate-900 dark:text-white">{{ period.snapshot_balances?.length || 0 }} akun</span>
              </div>
              <p v-if="period.notes" class="rounded-xl bg-slate-50 px-2.5 py-1.5 text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                {{ period.notes }}
              </p>

              <div class="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-[11px] font-bold text-slate-700 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  @click="router.push(`/finance/closing-periods/${period.id}`)"
                >
                  Lihat Detail
                </button>
                <button
                  v-if="period.status === 'closed' && latestClosed?.id === period.id"
                  type="button"
                  class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 py-2 text-[11px] font-bold text-amber-700 active:scale-95 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
                  @click="handleReopen(period)"
                >
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="4" y="10" width="16" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 017.5-2" />
                  </svg>
                  Buka Kembali
                </button>
                <button
                  type="button"
                  aria-label="Hapus periode"
                  class="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 active:scale-95 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                  @click="handleDelete(period)"
                >
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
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

      <div v-else class="space-y-4 pb-6">
        <!-- Header Desktop -->
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">Daftar Periode Tertutup</h2>
            <p class="text-sm text-gray-600 dark:text-gray-400">Kelola periode akuntansi yang sudah dikunci</p>
          </div>
          <button
            @click="showClosePeriodModal = true"
            class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <svg class="mr-2 inline-block h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Tutup Periode Baru
          </button>
        </div>

        <!-- Filter -->
        <div class="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            @click="filterStatus = 'all'"
            :class="[
              'whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              filterStatus === 'all'
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800',
            ]"
          >
            Semua ({{ periods.length }})
          </button>
          <button
            @click="filterStatus = 'closed'"
            :class="[
              'whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              filterStatus === 'closed'
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800',
            ]"
          >
            Tertutup ({{ closedCount }})
          </button>
          <button
            @click="filterStatus = 'reopened'"
            :class="[
              'whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              filterStatus === 'reopened'
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800',
            ]"
          >
            Dibuka Kembali ({{ reopenedCount }})
          </button>
        </div>

        <!-- Empty State -->
        <div v-if="filteredPeriods.length === 0" class="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
          <svg class="mx-auto mb-4 h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h3 class="mb-2 text-lg font-bold text-gray-900 dark:text-white">Belum Ada Periode Tertutup</h3>
          <p class="mb-4 text-sm text-gray-600 dark:text-gray-400">
            Tutup periode akuntansi untuk mengunci transaksi dalam rentang waktu tertentu.
          </p>
          <button
            @click="showClosePeriodModal = true"
            class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Tutup Periode Baru
          </button>
        </div>

        <!-- Table Desktop -->
        <div v-else class="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <table class="w-full text-sm">
            <thead class="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800">
              <tr>
                <th class="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Periode</th>
                <th class="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Ditutup</th>
                <th class="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Status</th>
                <th class="px-4 py-3 text-left font-medium text-gray-700 dark:text-gray-300">Catatan</th>
                <th class="px-4 py-3 text-right font-medium text-gray-700 dark:text-gray-300">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
              <tr v-for="period in filteredPeriods" :key="period.id" class="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td class="px-4 py-3">
                  <div class="font-semibold text-gray-900 dark:text-white">{{ periodLabel(period) }}</div>
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
                  {{ formatDateTime(period.closed_at) }}
                </td>
                <td class="px-4 py-3">
                  <span
                    v-if="period.status === 'closed'"
                    class="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                  >
                    <span class="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"></span>
                    Tertutup
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                  >
                    <span class="mr-1.5 h-1.5 w-1.5 rounded-full bg-gray-500"></span>
                    Dibuka Kembali
                  </span>
                </td>
                <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
                  {{ period.notes || '-' }}
                </td>
                <td class="px-4 py-3 text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      @click="router.push(`/finance/closing-periods/${period.id}`)"
                      class="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                    >
                      Lihat Detail
                    </button>
                    <button
                      v-if="period.status === 'closed'"
                      @click="handleReopen(period)"
                      class="rounded-lg px-3 py-1.5 text-xs font-medium text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/10"
                    >
                      Buka Kembali
                    </button>
                    <button
                      @click="handleDelete(period)"
                      class="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <ClosePeriodModal
      :show="showClosePeriodModal"
      @close="showClosePeriodModal = false"
      @success="handleClosePeriodSuccess"
    />
  </AdminLayout>
</template>
