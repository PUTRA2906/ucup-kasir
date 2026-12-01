<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Pembelian" class="hidden md:block" />

    <MobileScreenHeader title="Pembelian" subtitle="Rekap per supplier" back-to="/reports">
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
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat laporan...</p>
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button class="mt-2 text-xs font-medium text-red-700 underline dark:text-red-300" @click="loadReport">Coba Lagi</button>
      </div>

      <template v-else>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ReportStatCard label="Total Pembelian" :value="formatShort(totals.total)" hint="Nilai faktur" tone="blue" :icon-path="ICONS.cart" />
          <ReportStatCard label="Sudah Dibayar" :value="formatShort(totals.paid)" hint="Kas keluar" tone="emerald" :icon-path="ICONS.cash" />
          <ReportStatCard label="Sisa Hutang" :value="formatShort(totals.remaining)" hint="Belum dibayar" tone="rose" :icon-path="ICONS.clock" />
          <ReportStatCard label="Jumlah Faktur" :value="formatNumber(periodInvoices.length)" hint="Faktur pembelian" tone="amber" :icon-path="ICONS.doc" />
        </div>

        <!-- Ringkasan per supplier -->
        <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div class="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">Pembelian per Supplier</h3>
          </div>
          <div v-if="supplierRows.length === 0" class="p-8 text-center text-xs text-gray-500 dark:text-gray-400">
            Belum ada pembelian pada periode ini.
          </div>
          <div v-else class="divide-y divide-gray-100 dark:divide-gray-800">
            <div v-for="row in supplierRows" :key="row.supplier" class="flex items-center justify-between gap-3 px-4 py-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">{{ row.supplier }}</p>
                <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ formatNumber(row.count) }} faktur · sisa {{ formatShort(row.remaining) }}</p>
              </div>
              <p class="shrink-0 text-sm font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.total) }}</p>
            </div>
          </div>
        </div>

        <!-- Daftar faktur -->
        <div class="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
            <h3 class="text-sm font-bold text-gray-900 dark:text-white">Daftar Faktur Pembelian</h3>
            <span class="text-[11px] text-gray-500 dark:text-gray-400">{{ periodInvoices.length }} faktur</span>
          </div>

          <div v-if="periodInvoices.length === 0" class="p-8 text-center text-xs text-gray-500 dark:text-gray-400">
            Tidak ada faktur pada periode ini.
          </div>

          <div v-else class="divide-y divide-gray-100 dark:divide-gray-800">
            <div v-for="inv in periodInvoices" :key="inv.id" class="flex items-start justify-between gap-3 px-4 py-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">{{ inv.pi_number }}</p>
                  <span class="rounded-full px-2 py-0.5 text-[9px] font-bold" :class="statusClass(inv.payment_status)">
                    {{ statusLabel(inv.payment_status) }}
                  </span>
                </div>
                <p class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                  {{ formatDate(inv.invoice_date) }} · {{ inv.supplier_name || 'Tanpa supplier' }}
                </p>
              </div>
              <div class="shrink-0 text-right">
                <p class="text-sm font-bold text-gray-900 dark:text-white">{{ formatCurrency(inv.total) }}</p>
                <p v-if="inv.remaining_amount > 0" class="text-[11px] text-rose-600 dark:text-rose-400">
                  Sisa {{ formatShort(inv.remaining_amount) }}
                </p>
              </div>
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
import { purchasingServiceAdapter as purchasingService } from '@/services'
import type { PurchaseInvoice } from '@/types/database'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  cart: 'M9 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM2 3h3l2.7 12.4a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4',
}

const { formatCurrency, formatShort, formatNumber, formatDate } = useReportFormat()
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const invoices = ref<PurchaseInvoice[]>([])

const inRange = (value?: string) => {
  if (!value) return false
  if (!start.value || !end.value) return true
  const key = value.slice(0, 10)
  return key >= start.value && key <= end.value
}

const periodInvoices = computed(() => invoices.value.filter((inv) => inRange(inv.invoice_date)))

const totals = computed(() =>
  periodInvoices.value.reduce(
    (acc, inv) => ({
      total: acc.total + Number(inv.total || 0),
      paid: acc.paid + Number(inv.paid_amount || 0),
      remaining: acc.remaining + Number(inv.remaining_amount || 0),
    }),
    { total: 0, paid: 0, remaining: 0 },
  ),
)

const supplierRows = computed(() => {
  const map = new Map<string, { supplier: string; count: number; total: number; remaining: number }>()
  for (const inv of periodInvoices.value) {
    const key = inv.supplier_id || inv.supplier_name || 'Tanpa supplier'
    const existing = map.get(key) || {
      supplier: inv.supplier_name || 'Tanpa supplier',
      count: 0,
      total: 0,
      remaining: 0,
    }
    existing.count += 1
    existing.total += Number(inv.total || 0)
    existing.remaining += Number(inv.remaining_amount || 0)
    map.set(key, existing)
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total)
})

const statusLabel = (status: PurchaseInvoice['payment_status']) => {
  if (status === 'lunas') return 'LUNAS'
  if (status === 'sebagian') return 'SEBAGIAN'
  return 'BELUM LUNAS'
}

const statusClass = (status: PurchaseInvoice['payment_status']) => {
  if (status === 'lunas') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
  if (status === 'sebagian') return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
  return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
}

function onDateChange() {
  markCustom()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    invoices.value = await purchasingService.fetchPurchaseInvoices()
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan pembelian.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (periodInvoices.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada faktur pembelian untuk diekspor pada periode ini.')
    return
  }

  const header = ['No. Faktur', 'Tanggal', 'Supplier', 'Total', 'Dibayar', 'Sisa', 'Status']
  const body = periodInvoices.value.map((inv) => [
    inv.pi_number,
    formatDate(inv.invoice_date),
    inv.supplier_name || 'Tanpa supplier',
    inv.total,
    inv.paid_amount,
    inv.remaining_amount,
    statusLabel(inv.payment_status),
  ])

  downloadCsv(`laporan-pembelian_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan pembelian diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
