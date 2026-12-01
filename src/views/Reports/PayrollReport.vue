<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Penggajian" class="hidden md:block" />

    <MobileScreenHeader title="Penggajian" subtitle="Rekap slip gaji" back-to="/reports">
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
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat laporan...</p>
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button class="mt-2 text-xs font-medium text-red-700 underline dark:text-red-300" @click="loadReport">Coba Lagi</button>
      </div>

      <template v-else>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ReportStatCard label="Total Gaji" :value="formatShort(totals.net)" hint="Take home pay" tone="violet" :icon-path="ICONS.wallet" />
          <ReportStatCard label="Sudah Dibayar" :value="formatShort(totals.paid)" hint="Slip lunas" tone="emerald" :icon-path="ICONS.check" />
          <ReportStatCard label="Belum Dibayar" :value="formatShort(totals.draft)" hint="Slip draft" tone="rose" :icon-path="ICONS.clock" />
          <ReportStatCard label="Jumlah Slip" :value="formatNumber(rows.length)" hint="Per karyawan" tone="amber" :icon-path="ICONS.doc" />
        </div>

        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tidak ada slip gaji pada periode ini.</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Karyawan</th>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Periode</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Gaji Pokok</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Insentif / Perjalanan</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kasbon</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Gaji Bersih</th>
                  <th class="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in rows" :key="row.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3">
                    <p class="font-semibold text-gray-900 dark:text-white">{{ row.employee?.name || 'Karyawan' }}</p>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400">
                      {{ row.employee?.position || row.employee?.employee_code || '-' }}
                      <span class="ml-1 rounded px-1 py-0.5 text-[9px] font-semibold" :class="salaryTypeBadge(row.salary_type)">
                        {{ salaryTypeLabel(row.salary_type) }}
                      </span>
                    </p>
                  </td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-300">{{ row.period_code || `${formatDate(row.period_start)} – ${formatDate(row.period_end)}` }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.base_salary) }}</td>
                  <td class="px-4 py-3 text-right text-emerald-600 dark:text-emerald-400">{{ formatCurrency(row.incentive_amount) }}</td>
                  <td class="px-4 py-3 text-right text-rose-600 dark:text-rose-400">{{ formatCurrency(row.kasbon_deduction) }}</td>
                  <td class="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.total_net) }}</td>
                  <td class="px-4 py-3 text-center">
                    <span class="rounded-full px-2 py-0.5 text-[9px] font-bold" :class="row.status === 'paid' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'">
                      {{ row.status === 'paid' ? 'LUNAS' : 'DRAFT' }}
                    </span>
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
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.employee?.name || 'Karyawan' }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ row.period_code || `${formatDate(row.period_start)} – ${formatDate(row.period_end)}` }}</p>
              </div>
              <div class="shrink-0 text-right">
                <p class="text-sm font-bold text-slate-900 dark:text-white">{{ formatShort(row.total_net) }}</p>
                <span class="rounded-full px-2 py-0.5 text-[9px] font-bold" :class="row.status === 'paid' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'">
                  {{ row.status === 'paid' ? 'LUNAS' : 'DRAFT' }}
                </span>
              </div>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span v-if="row.base_salary > 0">{{ row.salary_type === 'harian' ? 'Upah' : 'Pokok' }} {{ formatShort(row.base_salary) }}</span>
              <span v-if="row.incentive_amount > 0" class="text-emerald-600 dark:text-emerald-400">Insentif {{ formatShort(row.incentive_amount) }}</span>
              <span v-if="row.kasbon_deduction > 0" class="text-rose-500">Kasbon -{{ formatShort(row.kasbon_deduction) }}</span>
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
import { hrServiceAdapter as hrService } from '@/services'
import type { Payroll } from '@/types/database'
import { useReportFormat } from '@/composables/useReportFormat'
import { useReportRange } from '@/composables/useReportRange'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'

const ICONS = {
  wallet: 'M21 12V7H5a2 2 0 010-4h14v4M3 5v14a2 2 0 002 2h16v-5M18 12a2 2 0 000 4h4v-4z',
  check: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4',
}

const { formatCurrency, formatShort, formatNumber, formatDate } = useReportFormat()

const salaryTypeLabel = (t?: string) => {
  switch (t) {
    case 'harian': return 'Harian'
    case 'per_perjalanan': return 'Per Jalan'
    case 'mingguan': return 'Mingguan'
    default: return 'Bulanan'
  }
}

const salaryTypeBadge = (t?: string) => {
  switch (t) {
    case 'harian': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'per_perjalanan': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    default: return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
  }
}
const toast = useToast()
const { preset: activePreset, start, end, applyPreset, markCustom, presets } = useReportRange('thisMonth')

const loading = ref(true)
const error = ref<string | null>(null)
const allRows = ref<Payroll[]>([])

/** Slip gaji yang periodenya beririsan dengan rentang terpilih. */
const rows = computed(() =>
  allRows.value.filter((row) => row.period_start <= end.value && row.period_end >= start.value),
)

const totals = computed(() =>
  rows.value.reduce(
    (acc, row) => {
      const net = Number(row.total_net || 0)
      return {
        net: acc.net + net,
        paid: acc.paid + (row.status === 'paid' ? net : 0),
        draft: acc.draft + (row.status === 'paid' ? 0 : net),
      }
    },
    { net: 0, paid: 0, draft: 0 },
  ),
)

function onDateChange() {
  markCustom()
}

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    allRows.value = await hrService.fetchPayrolls()
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat laporan penggajian.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (rows.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada slip gaji untuk diekspor pada periode ini.')
    return
  }

  const header = ['Karyawan', 'Posisi', 'Tipe Gaji', 'Periode', 'Gaji Pokok', 'Insentif', 'Kasbon', 'Gaji Bersih', 'Status']
  const body = rows.value.map((row) => [
    row.employee?.name || 'Karyawan',
    row.employee?.position || '',
    salaryTypeLabel(row.salary_type),
    row.period_code || `${row.period_start} s/d ${row.period_end}`,
    row.base_salary,
    row.incentive_amount,
    row.kasbon_deduction,
    row.total_net,
    row.status === 'paid' ? 'Lunas' : 'Draft',
  ])

  downloadCsv(`laporan-penggajian_${start.value}_${end.value}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan penggajian diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
