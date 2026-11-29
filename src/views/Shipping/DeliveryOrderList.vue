<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Surat Jalan" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Pengiriman" subtitle="Surat jalan & pengiriman">
      <template #actions>
        <button
          @click="router.push('/shipping/pending-shipments')"
          class="relative flex h-[42px] w-[42px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-[0_2px_10px_rgba(112,125,170,0.16)] transition active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none"
          aria-label="Perlu dikirim"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <span
            v-if="pendingCount > 0"
            class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
          >
            {{ pendingCount }}
          </span>
        </button>
        <button
          v-can="'shipping.write'"
          @click="router.push('/shipping/deliveries/add')"
          class="shrink-0 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
        >
          + Tambah
        </button>
      </template>
    </MobileScreenHeader>

    <!-- Desktop Header -->
    <div class="mb-4 hidden items-center justify-between md:flex">
      <h2 class="text-lg font-bold text-gray-900 dark:text-white">Daftar Surat Jalan</h2>
      <div class="flex items-center gap-2">
        <button @click="router.push('/shipping/pending-shipments')" class="relative flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.05]">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
          Perlu Dikirim
          <span v-if="pendingCount > 0" class="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">{{ pendingCount }}</span>
        </button>
        <button @click="router.push('/shipping/deliveries/add')" class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
          Buat Surat Jalan
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="mt-4 mb-3 space-y-2.5">
      <div class="flex gap-2">
        <div class="relative flex-1">
          <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input v-model="search" type="search" placeholder="Cari no. surat jalan / pelanggan / sopir" class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
        </div>
      </div>
      <div class="no-scrollbar flex gap-2 overflow-x-auto">
        <button v-for="f in statusFilters" :key="f.value" @click="statusFilter = f.value" :class="statusFilter === f.value ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'" class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition">
          {{ f.label }}
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="store.loading && store.deliveryOrders.length === 0" class="flex items-center justify-center py-16">
      <div class="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
    </div>

    <div v-else-if="filtered.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800">
      Belum ada pengiriman.
    </div>

    <!-- Desktop Table -->
    <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 md:block">
      <table class="w-full text-left text-xs">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">No. Surat Jalan</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Tanggal</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Pelanggan</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Sopir</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Kendaraan</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Status</th>
            <th class="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in filtered" :key="d.id" @click="router.push(`/shipping/deliveries/${d.id}`)" class="cursor-pointer border-b border-gray-100 transition hover:bg-blue-50/50 dark:border-gray-800 dark:hover:bg-blue-500/5">
            <td class="px-4 py-3 font-medium text-blue-600 dark:text-blue-400">{{ d.do_number }}</td>
            <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ formatDate(d.do_date) }}</td>
            <td class="px-4 py-3 text-gray-900 dark:text-white">{{ d.customer_name || '-' }}</td>
            <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ d.driver_name || '-' }}</td>
            <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ d.vehicle?.plate_number || '-' }}</td>
            <td class="px-4 py-3"><span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getStatusBadge(d.status)">{{ statusLabel(d.status) }}</span></td>
            <td class="px-4 py-3 text-right">
              <button @click.stop="router.push(`/shipping/deliveries/print/${d.id}`)" class="mr-2 rounded-lg border border-blue-300 px-2.5 py-1 text-[9px] font-medium text-blue-600 hover:bg-blue-50 dark:border-blue-500/30 dark:text-blue-400 dark:hover:bg-blue-500/10">Cetak</button>
              <button @click.stop="router.push(`/shipping/deliveries/edit/${d.id}`)" class="mr-2 rounded-lg border border-gray-300 px-2.5 py-1 text-[9px] font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800">Edit</button>
              <button @click.stop="handleDelete(d.id)" class="rounded-lg border border-red-300 px-2.5 py-1 text-[9px] font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10">Hapus</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Cards -->
    <div v-else class="space-y-2.5 md:hidden">
      <div
        v-for="d in filtered"
        :key="d.id"
        @click="router.push(`/shipping/deliveries/${d.id}`)"
        class="cursor-pointer rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none"
      >
        <!-- Header: Customer & Status -->
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            <h3 class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ d.customer_name || 'Pelanggan Umum' }}</h3>
            <p class="mt-0.5 truncate text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              {{ d.do_number }} · {{ formatDate(d.do_date) }}
            </p>
          </div>
          <span class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold" :class="getStatusBadge(d.status)">
            {{ statusLabel(d.status) }}
          </span>
        </div>

        <!-- Info ringkas -->
        <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span class="flex items-center gap-1">
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {{ d.driver_name || '-' }}
          </span>
          <span class="flex items-center gap-1">
            <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
            {{ d.vehicle?.plate_number || '-' }}
          </span>
          <span>{{ d.items?.length || 0 }} item</span>
        </div>

        <!-- Action Buttons -->
        <div class="mt-2.5 flex gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-700">
          <button
            @click.stop="router.push(`/shipping/deliveries/print/${d.id}`)"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-600 transition active:scale-95 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
          >
            Cetak
          </button>
          <button
            @click.stop="router.push(`/shipping/deliveries/edit/${d.id}`)"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            Edit
          </button>
          <button
            @click.stop="handleDelete(d.id)"
            class="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition active:scale-95 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
            aria-label="Hapus surat jalan"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { useConfirm } from '@/composables/useConfirm'
import { useToast } from '@/composables/useToast'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import { useShippingStore } from '@/stores/shipping'
import { useTransactionsStore } from '@/stores/transactions'
import type { Transaction } from '@/types/database'

const { confirm } = useConfirm()
const toast = useToast()
const router = useRouter()
const store = useShippingStore()
const txStore = useTransactionsStore()

// Hitung jumlah transaksi yang belum masuk surat jalan
const pendingCount = computed(() => {
  const shippedIds = new Set<string>()
  for (const d of store.deliveryOrders) {
    for (const id of (d.transaction_ids || [])) shippedIds.add(id)
  }
  return (txStore.transactions || []).filter((t: Transaction) =>
    t.status !== 'void' && t.status !== 'batal' && !shippedIds.has(t.id)
  ).length
})

const search = ref('')
const statusFilter = ref('all')

const statusFilters = [
  { value: 'all', label: 'Semua' },
  { value: 'draft', label: 'Draft' },
  { value: 'disiapkan', label: 'Disiapkan' },
  { value: 'dikirim', label: 'Dikirim' },
  { value: 'selesai', label: 'Selesai' },
]

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return store.deliveryOrders.filter((d) => {
    const matchStatus = statusFilter.value === 'all' || d.status === statusFilter.value
    const matchSearch =
      !q ||
      (d.do_number || '').toLowerCase().includes(q) ||
      (d.customer_name || '').toLowerCase().includes(q) ||
      (d.driver_name || '').toLowerCase().includes(q) ||
      (d.vehicle?.plate_number || '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })
})

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'draft': return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
    case 'disiapkan': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
    case 'dikirim': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'selesai': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    default: return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  }
}

const statusLabel = (s: string) => {
  switch (s) {
    case 'draft': return 'Draft'
    case 'disiapkan': return 'Siap'
    case 'dikirim': return 'Dikirim'
    case 'selesai': return 'Selesai'
    default: return s
  }
}

const formatDate = (d: string) => {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return d
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const handleDelete = async (id: string) => {
  if (!(await confirm('Hapus surat jalan ini?'))) return
  try { await store.deleteDeliveryOrder(id) } catch (e: any) { toast.error('Gagal!', e.message) }
}

onMounted(() => {
  store.fetchDeliveryOrders()
  txStore.fetchTransactions()
})
</script>