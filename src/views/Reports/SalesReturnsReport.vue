<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Retur Penjualan" class="hidden md:block" />

    <MobileScreenHeader title="Retur Penjualan" subtitle="Rekap barang kembali" back-to="/reports">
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
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-rose-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat laporan...</p>
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button class="mt-2 text-xs font-medium text-red-700 underline dark:text-red-300" @click="loadReport">Coba Lagi</button>
      </div>

      <template v-else>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ReportStatCard label="Jumlah Retur" :value="formatNumber(rows.length)" hint="Transaksi retur" tone="rose" :icon-path="ICONS.return" />
          <ReportStatCard label="Total Qty" :value="`${formatNumber(totals.quantity)} pcs`" hint="Barang kembali" tone="amber" :icon-path="ICONS.box" />
          <ReportStatCard label="Nilai Refund" :value="formatShort(totals.refund)" hint="Potongan pendapatan" tone="blue" :icon-path="ICONS.cash" />
          <ReportStatCard
            label="Rata-rata Refund"
            :value="formatShort(rows.length > 0 ? totals.refund / rows.length : 0)"
            hint="Per transaksi retur"
            tone="violet"
            :icon-path="ICONS.chart"
          />
        </div>

        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tidak ada retur penjualan pada periode ini.</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">No. Retur</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Transaksi</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pelanggan</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Item</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Qty</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Refund</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in rows" :key="row.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">{{ row.return_number }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ formatDate(row.created_at) }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.transaction_number }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.customer_name }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatNumber(row.item_count) }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatNumber(row.quantity) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-rose-600 dark:text-rose-400">{{ formatCurrency(row.total_refund) }}</td>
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
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.return_number }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ formatDate(row.created_at) }} · {{ row.customer_name }}</p>
              </div>
              <p class="shrink-0 text-sm font-bold text-rose-600 dark:text-rose-400">-{{ formatShort(row.total_refund) }}</p>
            </div>
            <p class="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              {{ row.transaction_number }} · {{ formatNumber(row.item_count) }} item · {{ formatNumber(row.quantity) }} pcs
            </p>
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
import { reportExtrasServiceAdapter as reportExtrasService } from '@/services'
import type { SalesReturnRow } from '@/services/reportExtras'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  return: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
  box: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  chart: 'M3 3h18v18H3zM8 17v-5M12 17V8M16 17v-3',
}

const { formatCurrency, formatShort, formatNumber, formatDate } = useReportFormat()
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const rows = ref<SalesReturnRow[]>([])

const totals = computed(() =>
  rows.value.reduce(
    (acc, row) => ({
      quantity: acc.quantity + row.quantity,
      refund: acc.refund + row.total_refund,
    }),
    { quantity: 0, refund: 0 },
  ),
)

function onDateChange() {
  markCustom()
  loadReport()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    rows.value = await reportExtrasService.getSalesReturnsReport(start.value, end.value)
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan retur.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (rows.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada retur untuk diekspor pada periode ini.')
    return
  }

  const header = ['No. Retur', 'Tanggal', 'Transaksi', 'Pelanggan', 'Item', 'Qty', 'Refund']
  const body = rows.value.map((row) => [
    row.return_number,
    formatDate(row.created_at),
    row.transaction_number,
    row.customer_name,
    row.item_count,
    row.quantity,
    row.total_refund,
  ])

  downloadCsv(`laporan-retur-penjualan_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan retur penjualan diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
