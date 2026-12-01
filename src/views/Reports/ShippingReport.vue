<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Pengiriman" class="hidden md:block" />

    <MobileScreenHeader title="Pengiriman" subtitle="Rekap surat jalan" back-to="/reports">
      <template #actions>
        <button
          type="button"
          aria-label="Ekspor CSV"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-400 dark:shadow-none"
          @click="exportCsv"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
        </button>
      </template>
    </MobileScreenHeader>

    <div class="space-y-4 pb-24 md:pb-6">
      <div class="flex flex-wrap items-center gap-2">
        <DateRangeField
          v-model:start="start"
          v-model:end="end"
          title="Pilih Rentang Tanggal"
          placeholder="Rentang tanggal"
          button-class="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-600 shadow-[0_2px_10px_rgba(112,125,170,0.16)] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none"
          @update:start="onDateChange"
          @update:end="onDateChange"
        />
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="preset in presets"
            :key="preset.value"
            type="button"
            class="rounded-full px-3 py-1.5 text-[11px] font-bold transition"
            :class="activePreset === preset.value
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-600 shadow-[0_2px_10px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:text-slate-300 dark:shadow-none'"
            @click="applyPreset(preset.value)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center gap-3 py-20">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat laporan...</p>
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button class="mt-2 text-xs font-medium text-red-700 underline dark:text-red-300" @click="loadReport">Coba Lagi</button>
      </div>

      <template v-else>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ReportStatCard label="Total Surat Jalan" :value="formatNumber(rows.length)" hint="Periode ini" tone="blue" :icon-path="ICONS.truck" />
          <ReportStatCard label="Selesai" :value="formatNumber(totals.delivered)" hint="Terkirim" tone="emerald" :icon-path="ICONS.check" />
          <ReportStatCard label="Dalam Proses" :value="formatNumber(totals.inProgress)" hint="Disiapkan & dikirim" tone="amber" :icon-path="ICONS.clock" />
          <ReportStatCard label="Total Upah Driver" :value="formatShort(totals.driverFee)" hint="Ongkos pengiriman" tone="violet" :icon-path="ICONS.wallet" />
        </div>

        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tidak ada surat jalan pada periode ini.</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">No. Surat Jalan</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pelanggan</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Driver</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Upah Driver</th>
                  <th class="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in rows" :key="row.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">{{ row.do_number }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ formatDate(row.do_date) }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.customer_name || '-' }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.driver_name || '-' }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.driver_fee || 0) }}</td>
                  <td class="px-4 py-3 text-center">
                    <span class="rounded-full px-2 py-0.5 text-[9px] font-bold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Mobile -->
        <div v-if="rows.length > 0" class="space-y-2 md:hidden">
          <div
            v-for="row in rows"
            :key="row.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.do_number }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ formatDate(row.do_date) }} · {{ row.customer_name || 'Tanpa pelanggan' }}</p>
              </div>
              <span class="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold" :class="statusClass(row.status)">{{ statusLabel(row.status) }}</span>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Driver <b class="text-slate-700 dark:text-slate-200">{{ row.driver_name || '-' }}</b></span>
              <span v-if="row.driver_fee">Upah {{ formatShort(row.driver_fee) }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import DateRangeField from '@/components/common/DateRangeField.vue'
import ReportStatCard from '@/components/reports/ReportStatCard.vue'
import { shippingServiceAdapter as shippingService } from '@/services'
import type { DeliveryOrder } from '@/types/database'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7zM5.5 21a2 2 0 100-4 2 2 0 000 4zM18.5 21a2 2 0 100-4 2 2 0 000 4z',
  check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  wallet: 'M21 12V7H5a2 2 0 010-4h14v4M3 5v14a2 2 0 002 2h16v-5M18 12a2 2 0 000 4h4v-4z',
}

const { formatCurrency, formatShort, formatNumber, formatDate } = useReportFormat()
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const allRows = ref<DeliveryOrder[]>([])

const rows = computed(() =>
  allRows.value.filter((row) => {
    if (!start.value || !end.value) return true
    const key = (row.do_date || '').slice(0, 10)
    return key >= start.value && key <= end.value
  }),
)

const totals = computed(() =>
  rows.value.reduce(
    (acc, row) => ({
      delivered: acc.delivered + (row.status === 'selesai' ? 1 : 0),
      inProgress: acc.inProgress + (row.status === 'disiapkan' || row.status === 'dikirim' ? 1 : 0),
      driverFee: acc.driverFee + (row.status !== 'batal' ? Number(row.driver_fee || 0) : 0),
    }),
    { delivered: 0, inProgress: 0, driverFee: 0 },
  ),
)

function statusLabel(status: DeliveryOrder['status']): string {
  switch (status) {
    case 'selesai':
      return 'SELESAI'
    case 'dikirim':
      return 'DIKIRIM'
    case 'disiapkan':
      return 'DISIAPKAN'
    case 'batal':
      return 'BATAL'
    default:
      return 'DRAFT'
  }
}

function statusClass(status: DeliveryOrder['status']): string {
  switch (status) {
    case 'selesai':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
    case 'dikirim':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400'
    case 'disiapkan':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
    case 'batal':
      return 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
  }
}

function onDateChange() {
  markCustom()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    allRows.value = await shippingService.fetchDeliveryOrders()
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan pengiriman.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (rows.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada surat jalan untuk diekspor pada periode ini.')
    return
  }

  const header = ['No. Surat Jalan', 'Tanggal', 'Pelanggan', 'Driver', 'Upah Driver', 'Status']
  const body = rows.value.map((row) => [
    row.do_number,
    formatDate(row.do_date),
    row.customer_name || '',
    row.driver_name || '',
    row.driver_fee || 0,
    statusLabel(row.status),
  ])

  downloadCsv(`laporan-pengiriman_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan pengiriman diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
