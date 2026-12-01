<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Hutang Usaha" class="hidden md:block" />

    <MobileScreenHeader title="Hutang Usaha" subtitle="Aging hutang supplier" back-to="/reports">
      <template #actions>
        <DateField
          v-model="asOfDate"
          title="Per tanggal"
          button-class="flex h-9 max-w-[150px] items-center gap-1.5 overflow-hidden rounded-full bg-white px-3 text-[11px] font-bold text-slate-600 shadow-[0_2px_10px_rgba(112,125,170,0.22)] dark:bg-slate-800 dark:text-slate-300 dark:shadow-none"
        />
      </template>
    </MobileScreenHeader>

    <div class="space-y-4 pb-24 md:pb-6">
      <!-- Filter per tanggal (desktop) -->
      <div class="hidden items-center justify-between gap-3 md:flex">
        <p class="text-xs text-gray-500 dark:text-gray-400">Posisi hutang per tanggal</p>
        <DateField
          v-model="asOfDate"
          title="Per tanggal"
          button-class="flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        />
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
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <ReportStatCard label="Total Hutang" :value="formatShort(summary.grand_total)" :hint="`${summary.supplier_count} supplier`" tone="rose" :icon-path="ICONS.clock" />
          <ReportStatCard label="Belum Jatuh Tempo" :value="formatShort(summary.current)" hint="0–30 hari" tone="emerald" :icon-path="ICONS.check" />
          <ReportStatCard label="1–2 Bulan" :value="formatShort(summary.days30_60)" hint="30–60 hari" tone="amber" :icon-path="ICONS.clock" />
          <ReportStatCard label="2–3 Bulan" :value="formatShort(summary.days60_90)" hint="60–90 hari" tone="violet" :icon-path="ICONS.clock" />
          <ReportStatCard label="> 3 Bulan" :value="formatShort(summary.over90)" hint="Lewat 90 hari" tone="rose" :icon-path="ICONS.alert" />
        </div>

        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tidak ada hutang usaha per tanggal ini. 🎉</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Supplier</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Belum Tempo</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">1–2 Bln</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">2–3 Bln</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">&gt; 3 Bln</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in rows" :key="row.supplier" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3">
                    <p class="font-semibold text-gray-900 dark:text-white">{{ row.supplier }}</p>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ row.invoice_count }} faktur · tertua {{ formatDate(row.oldest_date) }}</p>
                  </td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.current) }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.days30_60) }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.days60_90) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-rose-600 dark:text-rose-400">{{ formatCurrency(row.over90) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Mobile -->
        <div v-if="rows.length > 0" class="space-y-2 md:hidden">
          <div
            v-for="row in rows"
            :key="row.supplier"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.supplier }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ row.invoice_count }} faktur · tertua {{ formatDate(row.oldest_date) }}</p>
              </div>
              <p class="shrink-0 text-sm font-bold text-rose-600 dark:text-rose-400">{{ formatShort(row.total) }}</p>
            </div>
            <div class="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              <div class="rounded-xl bg-emerald-50 px-2 py-1.5 dark:bg-emerald-500/10">
                <p class="text-emerald-700 dark:text-emerald-400">Belum tempo</p>
                <p class="font-bold text-emerald-700 dark:text-emerald-400">{{ formatShort(row.current) }}</p>
              </div>
              <div class="rounded-xl bg-amber-50 px-2 py-1.5 dark:bg-amber-500/10">
                <p class="text-amber-700 dark:text-amber-400">1–2 bulan</p>
                <p class="font-bold text-amber-700 dark:text-amber-400">{{ formatShort(row.days30_60) }}</p>
              </div>
              <div class="rounded-xl bg-violet-50 px-2 py-1.5 dark:bg-violet-500/10">
                <p class="text-violet-700 dark:text-violet-400">2–3 bulan</p>
                <p class="font-bold text-violet-700 dark:text-violet-400">{{ formatShort(row.days60_90) }}</p>
              </div>
              <div class="rounded-xl bg-rose-50 px-2 py-1.5 dark:bg-rose-500/10">
                <p class="text-rose-700 dark:text-rose-400">&gt; 3 bulan</p>
                <p class="font-bold text-rose-700 dark:text-rose-400">{{ formatShort(row.over90) }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import DateField from '@/components/common/DateField.vue'
import ReportStatCard from '@/components/reports/ReportStatCard.vue'
import { purchasingServiceAdapter as purchasingService } from '@/services'
import type { PurchaseInvoice } from '@/types/database'
import { useReportFormat } from '@/composables/useReportFormat'
import { localTodayStr } from '@/utils/date'

const ICONS = {
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  alert: 'M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
}

interface PayableRow {
  supplier: string
  invoice_count: number
  current: number
  days30_60: number
  days60_90: number
  over90: number
  total: number
  oldest_date: string
}

const { formatCurrency, formatShort, formatDate } = useReportFormat()

const loading = ref(true)
const error = ref<string | null>(null)
const invoices = ref<PurchaseInvoice[]>([])
const asOfDate = ref(localTodayStr())

const rows = ref<PayableRow[]>([])

const summary = computed(() => ({
  grand_total: rows.value.reduce((s, r) => s + r.total, 0),
  current: rows.value.reduce((s, r) => s + r.current, 0),
  days30_60: rows.value.reduce((s, r) => s + r.days30_60, 0),
  days60_90: rows.value.reduce((s, r) => s + r.days60_90, 0),
  over90: rows.value.reduce((s, r) => s + r.over90, 0),
  supplier_count: rows.value.length,
}))

type BucketKey = 'current' | 'days30_60' | 'days60_90' | 'over90'

/** Usia hutang dihitung dari jatuh tempo (due_date), fallback tanggal faktur. */
function bucketInvoice(inv: PurchaseInvoice, refDate: string): BucketKey {
  const base = inv.due_date || inv.invoice_date
  const baseDate = new Date(base)
  const ref = new Date(refDate)
  const days = Math.floor((ref.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24))

  if (days <= 30) return 'current'
  if (days <= 60) return 'days30_60'
  if (days <= 90) return 'days60_90'
  return 'over90'
}

function computeRows() {
  const map = new Map<string, PayableRow>()

  for (const inv of invoices.value) {
    const remaining = Number(inv.remaining_amount || 0)
    if (remaining <= 0) continue
    if (inv.invoice_date.slice(0, 10) > asOfDate.value) continue

    const key = inv.supplier_id || inv.supplier_name || 'Tanpa supplier'
    const row =
      map.get(key) ||
      ({
        supplier: inv.supplier_name || 'Tanpa supplier',
        invoice_count: 0,
        current: 0,
        days30_60: 0,
        days60_90: 0,
        over90: 0,
        total: 0,
        oldest_date: inv.invoice_date,
      } as PayableRow)

    const bucket = bucketInvoice(inv, asOfDate.value)
    row[bucket] += remaining
    row.total += remaining
    row.invoice_count += 1
    if (inv.invoice_date < row.oldest_date) row.oldest_date = inv.invoice_date

    map.set(key, row)
  }

  rows.value = Array.from(map.values()).sort((a, b) => b.total - a.total)
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    invoices.value = await purchasingService.fetchPurchaseInvoices()
    computeRows()
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan hutang usaha.'
  } finally {
    loading.value = false
  }
}

watch(asOfDate, computeRows)

onMounted(loadReport)
</script>
