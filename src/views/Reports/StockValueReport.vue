<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Laporan Nilai Persediaan" class="hidden md:block" />

    <MobileScreenHeader title="Nilai Persediaan" subtitle="Stok & nilai gudang" back-to="/reports">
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
        <div class="relative min-w-0 flex-1">
          <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="search"
            type="search"
            placeholder="Cari produk, SKU, atau kategori"
            class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <SelectField
          v-model="sortBy"
          :options="sortOptions"
          title="Urutkan"
          button-class="flex w-[150px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        />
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
          <ReportStatCard v-if="canSeeCost" label="Nilai Modal" :value="formatShort(totals.costValue)" hint="Stok × harga beli" tone="blue" :icon-path="ICONS.box" />
          <ReportStatCard v-else label="Total Stok" :value="`${formatNumber(totals.quantity)} pcs`" hint="Seluruh produk" tone="blue" :icon-path="ICONS.box" />
          <ReportStatCard label="Nilai Jual" :value="formatShort(totals.sellValue)" hint="Stok × harga jual" tone="emerald" :icon-path="ICONS.cash" />
          <ReportStatCard label="Jenis Produk" :value="formatNumber(rows.length)" hint="Produk aktif" tone="violet" :icon-path="ICONS.tag" />
          <ReportStatCard label="Stok Menipis" :value="formatNumber(totals.lowStock)" hint="≤ batas minimum" tone="rose" :icon-path="ICONS.alert" />
        </div>

        <div v-if="rows.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Belum ada produk aktif untuk ditampilkan.</p>
        </div>

        <!-- Desktop -->
        <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-800">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Produk</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Stok</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Min</th>
                  <th v-if="canSeeCost" class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Harga Beli</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Harga Jual</th>
                  <th v-if="canSeeCost" class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nilai Modal</th>
                  <th class="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nilai Jual</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                <tr v-for="row in filteredRows" :key="row.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3">
                    <p class="font-semibold text-gray-900 dark:text-white">{{ row.name }}</p>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ row.category_name }}<span v-if="row.sku"> · {{ row.sku }}</span></p>
                  </td>
                  <td class="px-4 py-3 text-right font-semibold" :class="row.is_low ? 'text-rose-600 dark:text-rose-400' : 'text-gray-900 dark:text-white'">{{ formatNumber(row.stock) }}</td>
                  <td class="px-4 py-3 text-right text-gray-500 dark:text-gray-400">{{ formatNumber(row.minimum_stock) }}</td>
                  <td v-if="canSeeCost" class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.price_buy) }}</td>
                  <td class="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{{ formatCurrency(row.price_sell) }}</td>
                  <td v-if="canSeeCost" class="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{{ formatCurrency(row.cost_value) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">{{ formatCurrency(row.sell_value) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Mobile -->
        <div v-if="rows.length > 0" class="space-y-2 md:hidden">
          <div
            v-for="row in filteredRows"
            :key="row.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ row.name }}</p>
                <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ row.category_name }}<span v-if="row.sku"> · {{ row.sku }}</span></p>
              </div>
              <p class="shrink-0 text-sm font-bold text-slate-900 dark:text-white">{{ formatShort(row.sell_value) }}</p>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span :class="row.is_low ? 'font-semibold text-rose-600 dark:text-rose-400' : ''">Stok <b>{{ formatNumber(row.stock) }}</b></span>
              <span v-if="canSeeCost">Modal {{ formatShort(row.cost_value) }}</span>
              <span class="rounded-full px-1.5 py-0.5 text-[9px] font-bold" :class="row.is_low ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'">
                {{ row.is_low ? 'MENIPIS' : 'AMAN' }}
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
import SelectField from '@/components/common/SelectField.vue'
import ReportStatCard from '@/components/reports/ReportStatCard.vue'
import { productsServiceAdapter as productsService } from '@/services'
import { useReportFormat } from '@/composables/useReportFormat'
import { usePermission } from '@/composables/usePermission'
import { downloadCsv } from '@/composables/useCsv'
import { useToast } from '@/composables/useToast'
import { localTodayStr } from '@/utils/date'

const ICONS = {
  box: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  tag: 'M7 7h.01M7 3h5a2 2 0 011.4.6l7 7a2 2 0 010 2.8l-5.6 5.6a2 2 0 01-2.8 0l-7-7A2 2 0 013 10.6V5a2 2 0 012-2z',
  alert: 'M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
}

interface StockRow {
  id: string
  name: string
  sku: string
  category_name: string
  stock: number
  minimum_stock: number
  price_buy: number
  price_sell: number
  cost_value: number
  sell_value: number
  is_low: boolean
}

const { formatCurrency, formatShort, formatNumber } = useReportFormat()
const { can } = usePermission()
const toast = useToast()

const loading = ref(true)
const error = ref<string | null>(null)
const rows = ref<StockRow[]>([])
const search = ref('')
const sortBy = ref<'sell_value' | 'cost_value' | 'stock' | 'name'>('sell_value')

const sortOptions = [
  { label: 'Nilai Jual', value: 'sell_value' },
  { label: 'Nilai Modal', value: 'cost_value' },
  { label: 'Stok', value: 'stock' },
  { label: 'Nama', value: 'name' },
]

const canSeeCost = computed(() => can('hpp.read'))

const totals = computed(() =>
  rows.value.reduce(
    (acc, row) => ({
      costValue: acc.costValue + row.cost_value,
      sellValue: acc.sellValue + row.sell_value,
      quantity: acc.quantity + row.stock,
      lowStock: acc.lowStock + (row.is_low ? 1 : 0),
    }),
    { costValue: 0, sellValue: 0, quantity: 0, lowStock: 0 },
  ),
)

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = q
    ? rows.value.filter(
        (row) =>
          row.name.toLowerCase().includes(q) ||
          row.sku.toLowerCase().includes(q) ||
          row.category_name.toLowerCase().includes(q),
      )
    : [...rows.value]

  return list.sort((a, b) => {
    if (sortBy.value === 'name') return a.name.localeCompare(b.name)
    if (sortBy.value === 'stock') return b.stock - a.stock
    if (sortBy.value === 'cost_value') return b.cost_value - a.cost_value
    return b.sell_value - a.sell_value
  })
})

async function loadReport() {
  loading.value = true
  error.value = null
  try {
    const products = await productsService.getAll()
    rows.value = products.map((p) => {
      const stock = Number(p.stock) || 0
      const minimum = Number(p.minimum_stock) || 0
      const priceBuy = Number(p.price_buy) || 0
      const priceSell = Number(p.price_sell) || 0
      return {
        id: p.id,
        name: p.name,
        sku: p.sku || p.code || '',
        category_name: p.category?.name || 'Tanpa kategori',
        stock,
        minimum_stock: minimum,
        price_buy: priceBuy,
        price_sell: priceSell,
        cost_value: priceBuy * stock,
        sell_value: priceSell * stock,
        is_low: minimum > 0 && stock <= minimum,
      }
    })
  } catch (e) {
    error.value = (e as Error)?.message || 'Gagal memuat nilai persediaan.'
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  if (filteredRows.value.length === 0) {
    toast.info('Tidak ada data', 'Tidak ada produk untuk diekspor.')
    return
  }

  const header = ['Produk', 'SKU', 'Kategori', 'Stok', 'Min', 'Harga Beli', 'Harga Jual', 'Nilai Modal', 'Nilai Jual', 'Status']
  const body = filteredRows.value.map((row) => [
    row.name,
    row.sku,
    row.category_name,
    row.stock,
    row.minimum_stock,
    canSeeCost.value ? row.price_buy : '',
    row.price_sell,
    canSeeCost.value ? row.cost_value : '',
    row.sell_value,
    row.is_low ? 'Menipis' : 'Aman',
  ])

  downloadCsv(`laporan-nilai-persediaan_${localTodayStr()}.csv`, [header, ...body])
  toast.success('Ekspor berhasil', 'Laporan nilai persediaan diunduh sebagai CSV.')
}

onMounted(loadReport)
</script>
