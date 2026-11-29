<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Dashboard Pembelian" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Pembelian" subtitle="Supplier & hutang" />

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat data pembelian...</p>
      </div>
    </div>

    <!-- ================= MOBILE ================= -->
    <div v-else class="mt-4 space-y-4 pb-6 md:hidden">
      <!-- Ringkasan biru -->
      <section class="rounded-3xl bg-blue-600 p-4 text-white shadow-md">
        <div class="flex items-center justify-between">
          <p class="text-[11px] font-medium text-blue-100">Total utang ke supplier</p>
          <span class="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">{{ unpaidInvoices.length }} faktur</span>
        </div>
        <p class="mt-2 text-2xl font-extrabold leading-none tracking-tight">{{ formatRupiahShort(stats.totalOutstanding) }}</p>
        <div class="mt-4 grid grid-cols-2 gap-1.5 text-[11px]">
          <div class="rounded-2xl bg-white/15 px-2.5 py-2">
            <p class="text-blue-100">PO aktif</p>
            <p class="mt-0.5 font-extrabold">{{ stats.openPOCount }}</p>
          </div>
          <div class="rounded-2xl bg-white/15 px-2.5 py-2">
            <p class="text-blue-100">Total pembelian</p>
            <p class="mt-0.5 font-extrabold">{{ formatRupiahShort(stats.totalPurchases) }}</p>
          </div>
        </div>
      </section>

      <!-- Menu modul -->
      <section class="grid grid-cols-2 gap-3">
        <button
          v-for="menu in mobileMenus"
          :key="menu.to"
          @click="$router.push(menu.to)"
          class="rounded-3xl bg-white p-3.5 text-left shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-95 dark:bg-slate-800 dark:shadow-none"
        >
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path :d="menu.icon" />
            </svg>
          </span>
          <p class="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">{{ menu.title }}</p>
          <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{{ menu.desc }}</p>
        </button>
      </section>

      <!-- Hutang belum lunas -->
      <section>
        <div class="mb-2 flex items-center justify-between">
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Hutang belum lunas</h2>
          <button @click="$router.push('/purchasing/pis')" class="text-[11px] font-bold text-blue-600 dark:text-blue-400">Lihat semua</button>
        </div>
        <div v-if="unpaidInvoices.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-8 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800">
          Tidak ada hutang berjalan 🎉
        </div>
        <div v-else class="space-y-2.5">
          <button
            v-for="pi in unpaidInvoices.slice(0, 5)"
            :key="pi.id"
            @click="$router.push(`/purchasing/pis/${pi.id}`)"
            class="flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-left shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ pi.pi_number }}</p>
              <p class="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">{{ pi.supplier_name || 'Tanpa supplier' }} · {{ formatDate(pi.due_date || pi.invoice_date) }}</p>
            </div>
            <p class="shrink-0 text-xs font-extrabold text-rose-600 dark:text-rose-400">{{ formatRupiahShort(pi.remaining_amount) }}</p>
          </button>
        </div>
      </section>

      <!-- PO perlu diterima -->
      <section>
        <div class="mb-2 flex items-center justify-between">
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">PO perlu diterima</h2>
          <button @click="$router.push('/purchasing/pos')" class="text-[11px] font-bold text-blue-600 dark:text-blue-400">Lihat semua</button>
        </div>
        <div v-if="openPOs.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-8 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800">
          Tidak ada PO terbuka.
        </div>
        <div v-else class="space-y-2.5">
          <div
            v-for="po in openPOs.slice(0, 5)"
            :key="po.id"
            class="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ po.po_number }}</p>
              <p class="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">{{ po.supplier_name || 'Tanpa supplier' }} · {{ formatDate(po.po_date) }}</p>
              <span class="mt-1.5 inline-block rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
                {{ getStatusLabel(po.status) }}
              </span>
            </div>
            <button
              @click="$router.push(`/purchasing/grns/add?po_id=${po.id}`)"
              class="shrink-0 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white transition active:scale-95"
            >
              Terima
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- ================= DESKTOP ================= -->
    <div v-if="!loading" class="hidden space-y-4 pb-6 md:block">
      <!-- Statistik Cards (2 kolom mobile, 4 kolom desktop) -->
      <div class="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4">
        <div class="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-4">
          <div class="mb-2 h-1 w-8 rounded-full bg-blue-500"></div>
          <p class="text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">{{ stats.supplierCount }}</p>
          <p class="text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">Supplier</p>
        </div>
        <div class="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-4">
          <div class="mb-2 h-1 w-8 rounded-full bg-amber-500"></div>
          <p class="text-xl font-extrabold text-gray-900 dark:text-white sm:text-2xl">{{ stats.openPOCount }}</p>
          <p class="text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">PO Aktif</p>
        </div>
        <div class="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-4">
          <div class="mb-2 h-1 w-8 rounded-full bg-emerald-500"></div>
          <p class="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 sm:text-sm">{{ formatRupiahShort(stats.totalPurchases) }}</p>
          <p class="text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">Total Pembelian</p>
        </div>
        <div class="rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-4">
          <div class="mb-2 h-1 w-8 rounded-full bg-red-500"></div>
          <p class="text-xs font-extrabold text-red-600 dark:text-red-400 sm:text-sm">{{ formatRupiahShort(stats.totalOutstanding) }}</p>
          <p class="text-[10px] text-gray-500 dark:text-gray-400 sm:text-xs">Hutang Berjalan</p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900 sm:p-4">
        <h3 class="mb-3 text-xs font-bold text-gray-900 dark:text-white sm:text-sm">Aksi Cepat</h3>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          <button @click="$router.push('/purchasing/suppliers')" class="rounded-xl border border-gray-200 p-2.5 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 sm:p-3">
            <span class="mb-1 block text-lg sm:text-base">🏢</span>
            <span class="text-[10px] font-medium text-gray-700 dark:text-gray-300 sm:text-xs">Kelola Supplier</span>
          </button>
          <button @click="$router.push('/purchasing/pos/add')" class="rounded-xl border border-gray-200 p-2.5 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 sm:p-3">
            <span class="mb-1 block text-lg sm:text-base">📋</span>
            <span class="text-[10px] font-medium text-gray-700 dark:text-gray-300 sm:text-xs">Buat PO</span>
          </button>
          <button @click="$router.push('/purchasing/grns/add')" class="rounded-xl border border-gray-200 p-2.5 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 sm:p-3">
            <span class="mb-1 block text-lg sm:text-base">📦</span>
            <span class="text-[10px] font-medium text-gray-700 dark:text-gray-300 sm:text-xs">Terima Barang</span>
          </button>
          <button @click="$router.push('/purchasing/pis/add')" class="rounded-xl border border-gray-200 p-2.5 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 sm:p-3">
            <span class="mb-1 block text-lg sm:text-base">🧾</span>
            <span class="text-[10px] font-medium text-gray-700 dark:text-gray-300 sm:text-xs">Buat Faktur</span>
          </button>
          <button @click="$router.push('/purchasing/returns/add')" class="rounded-xl border border-gray-200 p-2.5 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800 sm:p-3">
            <span class="mb-1 block text-lg sm:text-base">↩️</span>
            <span class="text-[10px] font-medium text-gray-700 dark:text-gray-300 sm:text-xs">Retur Barang</span>
          </button>
        </div>
      </div>

      <!-- Hutang Belum Lunas -->
      <div class="rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900 sm:p-4">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-xs font-bold text-gray-900 dark:text-white sm:text-sm">Hutang Belum Lunas</h3>
          <button @click="$router.push('/purchasing/pis')" class="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400 sm:text-xs">Lihat semua</button>
        </div>
        <div v-if="unpaidInvoices.length === 0" class="rounded-xl border border-dashed border-gray-300 p-4 text-center text-[10px] text-gray-500 dark:border-gray-700 dark:text-gray-400 sm:p-6 sm:text-xs">
          Tidak ada hutang berjalan 🎉
        </div>
        <div v-else class="space-y-2">
          <div v-for="pi in unpaidInvoices" :key="pi.id" class="flex items-center justify-between rounded-xl border border-gray-200 p-2.5 dark:border-gray-700 sm:p-3">
            <div class="min-w-0 flex-1">
              <p class="truncate font-mono text-[10px] font-bold text-gray-900 dark:text-white sm:text-xs">{{ pi.pi_number }}</p>
              <p class="truncate text-[9px] text-gray-500 dark:text-gray-400 sm:text-[10px]">{{ pi.supplier_name || 'Tanpa supplier' }} · {{ formatDate(pi.due_date || pi.invoice_date) }}</p>
            </div>
            <div class="ml-2 flex-shrink-0 text-right">
              <p class="text-[10px] font-bold text-red-600 dark:text-red-400 sm:text-xs">{{ formatRupiahShort(pi.remaining_amount) }}</p>
              <button @click="$router.push(`/purchasing/pis/${pi.id}`)" class="text-[9px] font-medium text-blue-600 hover:underline dark:text-blue-400 sm:text-[10px]">Bayar</button>
            </div>
          </div>
        </div>
      </div>

      <!-- PO Terbuka -->
      <div class="rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900 sm:p-4">
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-xs font-bold text-gray-900 dark:text-white sm:text-sm">PO Perlu Diterima</h3>
          <button @click="$router.push('/purchasing/pos')" class="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400 sm:text-xs">Lihat semua</button>
        </div>
        <div v-if="openPOs.length === 0" class="rounded-xl border border-dashed border-gray-300 p-4 text-center text-[10px] text-gray-500 dark:border-gray-700 dark:text-gray-400 sm:p-6 sm:text-xs">
          Tidak ada PO terbuka.
        </div>
        <div v-else class="space-y-2">
          <div v-for="po in openPOs" :key="po.id" class="flex items-center justify-between rounded-xl border border-gray-200 p-2.5 dark:border-gray-700 sm:p-3">
            <div class="min-w-0 flex-1">
              <p class="truncate font-mono text-[10px] font-bold text-gray-900 dark:text-white sm:text-xs">{{ po.po_number }}</p>
              <p class="truncate text-[9px] text-gray-500 dark:text-gray-400 sm:text-[10px]">{{ po.supplier_name || 'Tanpa supplier' }} · {{ formatDate(po.po_date) }}</p>
            </div>
            <div class="ml-2 flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
              <span class="rounded-lg px-1.5 py-0.5 text-[8px] font-bold uppercase bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 sm:px-2 sm:text-[9px]">{{ getStatusLabel(po.status) }}</span>
              <button @click="$router.push(`/purchasing/grns/add?po_id=${po.id}`)" class="text-[9px] font-medium text-blue-600 hover:underline dark:text-blue-400 sm:text-[10px]">Terima</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import { usePurchasingStore } from '@/stores/purchasing'

const store = usePurchasingStore()
const loading = ref(true)

const stats = computed(() => {
  const suppliers = store.suppliersWithStats
  const pos = store.purchaseOrders
  const pis = store.purchaseInvoices
  return {
    supplierCount: suppliers.length,
    openPOCount: pos.filter((p) => !['completed', 'cancelled'].includes(p.status)).length,
    totalPurchases: pos.reduce((sum, p) => sum + Number(p.total || 0), 0),
    totalOutstanding: pis.reduce((sum, p) => sum + Number(p.remaining_amount || 0), 0),
  }
})

const unpaidInvoices = computed(() =>
  store.purchaseInvoices.filter((p) => p.payment_status !== 'lunas' && p.remaining_amount > 0)
)

const openPOs = computed(() =>
  store.purchaseOrders.filter((p) => ['draft', 'submitted', 'confirmed', 'partial'].includes(p.status))
)

const mobileMenus = [
  {
    to: '/purchasing/suppliers',
    title: 'Supplier',
    desc: 'Kelola data supplier',
    icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 11h.01M15 11h.01',
  },
  {
    to: '/purchasing/pos/add',
    title: 'Buat PO',
    desc: 'Purchase order baru',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4',
  },
  {
    to: '/purchasing/grns/add',
    title: 'Terima Barang',
    desc: 'Goods receipt note',
    icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  },
  {
    to: '/purchasing/pis/add',
    title: 'Buat Faktur',
    desc: 'Purchase invoice',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
  {
    to: '/purchasing/returns/add',
    title: 'Retur Barang',
    desc: 'Retur ke supplier',
    icon: 'M3 10h10a4 4 0 010 8H7m-4-8l4-4m-4 4l4 4',
  },
  {
    to: '/purchasing/pis',
    title: 'Daftar Faktur',
    desc: 'Semua purchase invoice',
    icon: 'M4 6h16M4 12h16M4 18h10',
  },
]

const formatRupiah = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)

const formatRupiahShort = (n: number) => {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)} M`
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1)} Jt`
  if (n >= 1_000) return `Rp ${(n / 1_000).toFixed(0)} Rb`
  return formatRupiah(n)
}

const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const getStatusLabel = (s: string) => { const m: Record<string, string> = { draft: 'Draft', submitted: 'Diajukan', confirmed: 'Dikonfirmasi', partial: 'Parsial', completed: 'Selesai', cancelled: 'Batal' }; return m[s] || s }

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      store.fetchSuppliersWithStats(),
      store.fetchPurchaseOrders(),
      store.fetchGoodsReceipts(),
      store.fetchPurchaseInvoices(),
      store.fetchPurchaseReturns(),
    ])
  } catch (e: any) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>