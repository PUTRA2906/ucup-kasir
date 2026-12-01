<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Produk Terjual" class="hidden md:block" />

    <MobileScreenHeader title="Produk Terjual" subtitle="Rekap per produk" back-to="/reports">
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
      <!-- Filter periode -->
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

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center justify-center gap-3 py-20">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat laporan...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button class="mt-2 text-xs font-medium text-red-700 underline dark:text-red-300" @click="loadReport">Coba Lagi</button>
      </div>

      <template v-else>
        <!-- Ringkasan -->
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ReportStatCard label="Total Terjual" :value="`${formatNumber(totals.quantity)} pcs`" hint="Sebelum retur" tone="blue" :icon-path="ICONS.box" />
          <ReportStatCard label="Net Terjual" :value="`${formatNumber(totals.netQuantity)} pcs`" hint="Setelah retur" tone="emerald" :icon-path="ICONS.check" />
          <ReportStatCard label="Pendapatan" :value="formatShort(totals.revenue)" hint="Nilai penjualan bersih" tone="violet" :icon-path="ICONS.cash" />
          <ReportStatCard
            v-if="canSeeProfit"
            label="Laba Kotor"
            :value="formatShort(totals.profit)"
            :hint="`Margin ${totals.revenue > 0 ? formatPercent((totals.profit / totals.revenue) * 100) : '0%'}`"
            tone="amber"
            :icon-path="ICONS.chart"
            :negative="totals.profit < 0"
          />
          <ReportStatCard v-else label="Jenis Produk" :value="formatNumber(rows.length)" hint="Produk terjual" tone="amber" :icon-path="ICONS.chart" />
        </div>

        <!-- Pencarian -->
        <div class="flex items-center gap-2">
          <div class="relative min-w-0 flex-1">
            <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              v-model="search"
              type="search"
              placeholder="Cari produk atau kategori"
              class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <SelectField
            v-model="sortBy"
            :options="sortOptions"
            title="Urutkan"
            button-class="flex w-[136px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          />
        </div>

        <!-- Kosong -->
        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Belum ada produk terjual pada periode ini.</p>
        </div>

        <!-- Desktop: tabel -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Produk</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Terjual</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Retur</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Net</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pendapatan</th>
                  <th v-if="canSeeProfit" class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Laba</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in filteredRows" :key="row.product_id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3">
                    <p class="font-semibold text-gray-900 dark:text-white">{{ row.product_name }}</p>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ row.category_name }}</p>
                  </td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatNumber(row.quantity) }}</td>
                  <td class="px-4 py-3 text-right text-gray-500 dark:text-gray-400">{{ formatNumber(row.returned_quantity) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{{ formatNumber(row.net_quantity) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{{ formatCurrency(row.revenue) }}</td>
                  <td
                    v-if="canSeeProfit"
                    class="px-4 py-3 text-right font-semibold"
                    :class="row.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
                  >
                    {{ formatCurrency(row.profit) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Mobile: kartu -->
        <div v-if="rows.length > 0" class="space-y-2 md:hidden">
          <div
            v-for="row in filteredRows"
            :key="row.product_id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.product_name }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ row.category_name }}</p>
              </div>
              <p class="shrink-0 text-sm font-bold text-slate-900 dark:text-white">{{ formatShort(row.revenue) }}</p>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Terjual <b class="text-slate-700 dark:text-slate-200">{{ formatNumber(row.quantity) }}</b></span>
              <span v-if="row.returned_quantity > 0" class="text-rose-500">Retur {{ formatNumber(row.returned_quantity) }}</span>
              <span>Net <b class="text-slate-700 dark:text-slate-200">{{ formatNumber(row.net_quantity) }}</b></span>
              <span v-if="canSeeProfit" :class="row.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'">
                Laba {{ formatShort(row.profit) }}
              </span>
            </div>
          </div>
        </div>

        <p v-if="filteredRows.length === 0 && rows.length > 0" class="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Tidak ada produk yang cocok dengan pencarian.
        </p>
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
import SelectField from '@/components/common/SelectField.vue'
import ReportStatCard from '@/components/reports/ReportStatCard.vue'
import { reportExtrasServiceAdapter as reportExtrasService } from '@/services'
import type { ProductSalesRow } from '@/services/reportExtras'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { usePermission } from '@/composables/usePermission'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  box: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  chart: 'M3 3h18v18H3zM8 17v-5M12 17V8M16 17v-3',
}

const { formatCurrency, formatShort, formatNumber, formatPercent } = useReportFormat()
const { can } = usePermission()
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const rows = ref<ProductSalesRow[]>([])
const search = ref('')
const sortBy = ref<'revenue' | 'quantity' | 'profit'>('revenue')

const sortOptions = [
  { label: 'Pendapatan', value: 'revenue' },
  { label: 'Qty Terjual', value: 'quantity' },
  { label: 'Laba', value: 'profit' },
]

const canSeeProfit = computed(() => can('hpp.read'))

const totals = computed(() => {
  return rows.value.reduce(
    (acc, row) => ({
      quantity: acc.quantity + row.quantity,
      netQuantity: acc.netQuantity + row.net_quantity,
      revenue: acc.revenue + row.revenue,
      profit: acc.profit + row.profit,
    }),
    { quantity: 0, netQuantity: 0, revenue: 0, profit: 0 },
  )
})

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = q
    ? rows.value.filter(
        (row) =>
          row.product_name.toLowerCase().includes(q) || row.category_name.toLowerCase().includes(q),
      )
    : [...rows.value]

  return list.sort((a, b) => {
    if (sortBy.value === 'quantity') return b.quantity - a.quantity
    if (sortBy.value === 'profit') return b.profit - a.profit
    return b.revenue - a.revenue
  })
})

function onDateChange() {
  markCustom()
  loadReport()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    rows.value = await reportExtrasService.getProductSalesReport(start.value, end.value)
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan produk.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (rows.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada data untuk diekspor pada periode ini.')
    return
  }

  const header = ['Produk', 'Kategori', 'Terjual', 'Retur', 'Net', 'Pendapatan', 'Laba']
  const body = filteredRows.value.map((row) => [
    row.product_name,
    row.category_name,
    row.quantity,
    row.returned_quantity,
    row.net_quantity,
    row.revenue,
    canSeeProfit.value ? row.profit : '',
  ])

  downloadCsv(`laporan-produk-terjual_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan produk terjual diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
