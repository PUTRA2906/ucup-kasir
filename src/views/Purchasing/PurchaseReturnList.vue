<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Retur Pembelian" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Retur Pembelian" :subtitle="`${store.purchaseReturns.length} retur`">
      <template #actions>
        <button
          v-can="'purchasing.write'"
          @click="$router.push('/purchasing/returns/add')"
          class="shrink-0 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
        >
          + Retur
        </button>
      </template>
    </MobileScreenHeader>

    <div class="mb-4 hidden items-center justify-between md:flex">
      <div></div>
      <button v-can="'purchasing.write'" @click="$router.push('/purchasing/returns/add')" class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">+ Retur Barang</button>
    </div>

    <div v-if="store.loading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat retur...</p>
      </div>
    </div>

    <div v-else>
      <div v-if="store.error" class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ store.error }}</p>
      </div>

      <!-- Empty: mobile -->
      <div v-if="!store.error && store.purchaseReturns.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 md:hidden dark:border-slate-600 dark:bg-slate-800">
        <p>Belum ada retur pembelian.</p>
        <button
          v-can="'purchasing.write'"
          @click="$router.push('/purchasing/returns/add')"
          class="mt-3 rounded-full bg-blue-600 px-3.5 py-1.5 text-[11px] font-bold text-white"
        >
          Buat retur pertama
        </button>
      </div>

      <!-- Empty: desktop -->
      <div v-if="!store.error && store.purchaseReturns.length === 0" class="hidden rounded-2xl border border-gray-200 bg-white p-8 text-center md:block dark:border-gray-800 dark:bg-gray-900">
        <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10">
          <svg class="h-7 w-7 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" /></svg>
        </div>
        <h3 class="text-sm font-bold text-gray-900 dark:text-white">Belum ada retur pembelian</h3>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Retur barang yang rusak atau tidak sesuai.</p>
        <button v-can="'purchasing.write'" @click="$router.push('/purchasing/returns/add')" class="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500">Buat Retur</button>
      </div>

      <div v-else-if="store.purchaseReturns.length > 0" class="space-y-3">
        <div class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:block dark:border-gray-800 dark:bg-gray-900">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
              <tr>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">No. Retur</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Supplier</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total Refund</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Alasan</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
              <tr v-for="pr in store.purchaseReturns" :key="pr.id" class="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" @click="$router.push(`/purchasing/returns/${pr.id}`)">
                <td class="px-4 py-3 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{{ pr.pr_number }}</td>
                <td class="px-4 py-3 text-xs text-gray-900 dark:text-white">{{ pr.supplier_name || '—' }}</td>
                <td class="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">{{ formatDate(pr.return_date) }}</td>
                <td class="px-4 py-3 text-xs font-semibold text-gray-900 dark:text-white">{{ formatRupiah(pr.total_refund) }}</td>
                <td class="px-4 py-3 text-xs"><span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getReasonBadge(pr.reason)">{{ getReasonLabel(pr.reason) }}</span></td>
                <td class="px-4 py-3"><span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">Selesai</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="grid grid-cols-1 gap-2.5 md:hidden">
          <div v-for="pr in store.purchaseReturns" :key="pr.id" class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none" @click="$router.push(`/purchasing/returns/${pr.id}`)">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0 flex-1">
                <p class="font-mono text-xs font-extrabold text-blue-600 dark:text-blue-400">{{ pr.pr_number }}</p>
                <p class="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-white">{{ pr.supplier_name || 'Tanpa supplier' }}</p>
              </div>
              <span class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase" :class="getReasonBadge(pr.reason)">{{ getReasonLabel(pr.reason) }}</span>
            </div>
            <div class="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-700">
              <span class="text-[11px] text-slate-500 dark:text-slate-400">{{ formatDate(pr.return_date) }}</span>
              <span class="text-xs font-extrabold text-rose-600 dark:text-rose-400">{{ formatRupiah(pr.total_refund) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import { usePurchasingStore } from '@/stores/purchasing'

const store = usePurchasingStore()
const formatRupiah = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)
const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const getReasonLabel = (r: string) => { const m: Record<string, string> = { cacat: 'Cacat', salah_produk: 'Salah Produk', kadaluarsa: 'Kadaluarsa', rusak_kirim: 'Rusak Kirim', lainnya: 'Lainnya' }; return m[r] || r }
const getReasonBadge = (r: string) => {
  const b: Record<string, string> = { cacat: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400', salah_produk: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400', kadaluarsa: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400', rusak_kirim: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400', lainnya: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400' }
  return b[r] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
}
onMounted(async () => { if (store.purchaseReturns.length === 0) await store.fetchPurchaseReturns() })
</script>