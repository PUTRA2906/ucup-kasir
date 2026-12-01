<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan PPN" class="hidden md:block" />

    <MobileScreenHeader title="Laporan PPN" subtitle="Pajak penjualan" back-to="/reports">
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
          <ReportStatCard label="DPP" :value="formatShort(data.total_base)" hint="Dasar pengenaan pajak" tone="blue" :icon-path="ICONS.doc" />
          <ReportStatCard label="Total PPN" :value="formatShort(data.total_tax)" hint="Pajak keluaran" tone="rose" :icon-path="ICONS.tax" />
          <ReportStatCard label="Nilai Transaksi" :value="formatShort(data.total_gross)" hint="Termasuk PPN" tone="emerald" :icon-path="ICONS.cash" />
          <ReportStatCard label="Faktur Pajak" :value="formatNumber(data.rows.length)" hint="Transaksi kena PPN" tone="violet" :icon-path="ICONS.tag" />
        </div>

        <div v-if="data.rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tidak ada transaksi kena PPN pada periode ini.</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Transaksi</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pelanggan</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tarif</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">DPP</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">PPN</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in data.rows" :key="row.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3 font-semibold text-gray-900 dark:text-white">{{ row.transaction_number }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ formatDate(row.created_at) }}</td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.customer_name }}</td>
                  <td class="px-4 py-3 text-right text-gray-600 dark:text-gray-300">{{ formatPercent(row.tax_rate) }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.tax_base_amount) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-rose-600 dark:text-rose-400">{{ formatCurrency(row.tax_amount) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{{ formatCurrency(row.total) }}</td>
                </tr>
              </tbody>
              <tfoot class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <td colspan="4" class="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total</td>
                  <td class="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">{{ formatCurrency(data.total_base) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-rose-600 dark:text-rose-400">{{ formatCurrency(data.total_tax) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">{{ formatCurrency(data.total_gross) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <!-- Mobile -->
        <div v-if="data.rows.length > 0" class="space-y-2 md:hidden">
          <div
            v-for="row in data.rows"
            :key="row.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.transaction_number }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ formatDate(row.created_at) }} · {{ row.customer_name }}</p>
              </div>
              <p class="shrink-0 text-sm font-bold text-rose-600 dark:text-rose-400">{{ formatShort(row.tax_amount) }}</p>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>DPP <b class="text-slate-700 dark:text-slate-200">{{ formatShort(row.tax_base_amount) }}</b></span>
              <span>Total {{ formatShort(row.total) }}</span>
              <span>{{ formatPercent(row.tax_rate) }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import DateRangeField from '@/components/common/DateRangeField.vue'
import ReportStatCard from '@/components/reports/ReportStatCard.vue'
import { reportExtrasServiceAdapter as reportExtrasService } from '@/services'
import type { TaxReportData } from '@/services/reportExtras'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4',
  tax: 'M9 14l6-6M9.5 8.5h.01M14.5 13.5h.01M12 21a9 9 0 110-18 9 9 0 010 18z',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  tag: 'M7 7h.01M7 3h5a2 2 0 011.4.6l7 7a2 2 0 010 2.8l-5.6 5.6a2 2 0 01-2.8 0l-7-7A2 2 0 013 10.6V5a2 2 0 012-2z',
}

const { formatCurrency, formatShort, formatNumber, formatPercent, formatDate } = useReportFormat()
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const data = ref<TaxReportData>({ rows: [], total_base: 0, total_tax: 0, total_gross: 0 })

function onDateChange() {
  markCustom()
  loadReport()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    data.value = await reportExtrasService.getTaxReport(start.value, end.value)
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan PPN.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (data.value.rows.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada transaksi kena PPN untuk diekspor.')
    return
  }

  const header = ['Transaksi', 'Tanggal', 'Pelanggan', 'Tarif %', 'DPP', 'PPN', 'Total']
  const body = data.value.rows.map((row) => [
    row.transaction_number,
    formatDate(row.created_at),
    row.customer_name,
    row.tax_rate,
    row.tax_base_amount,
    row.tax_amount,
    row.total,
  ])

  downloadCsv(`laporan-ppn_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan PPN diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
