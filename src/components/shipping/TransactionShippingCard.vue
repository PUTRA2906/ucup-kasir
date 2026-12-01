<template>
  <section class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
    <!-- Header -->
    <div class="flex items-center justify-between gap-2">
      <h3 class="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
        <svg class="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
        </svg>
        Pengiriman
      </h3>
      <span v-if="order" class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold" :class="statusBadge(order.status)">
        {{ statusLabel(order.status) }}
      </span>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="py-6 text-center text-xs text-slate-400 dark:text-slate-500">Memuat pengiriman...</div>

    <!-- Belum ada pengiriman -->
    <div
      v-else-if="!order"
      class="mt-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-6 text-center dark:border-slate-600 dark:bg-slate-900/40"
    >
      <p class="text-xs font-bold text-slate-600 dark:text-slate-300">Belum ada pengiriman</p>
      <p class="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
        {{ canManage ? 'Buat surat jalan untuk transaksi ini.' : 'Transaksi ini belum memiliki surat jalan.' }}
      </p>
      <button
        v-if="canManage"
        @click="goToForm"
        :disabled="creating"
        class="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:opacity-50"
      >
        <svg v-if="creating" class="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <svg v-else class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        {{ creating ? 'Membuat draft...' : 'Tambah Pengiriman' }}
      </button>
    </div>

    <!-- Sudah ada pengiriman -->
    <div v-else class="mt-3 space-y-3">
      <!-- Ringkasan -->
      <div class="divide-y divide-slate-100 text-xs dark:divide-slate-700/60">
        <div class="flex items-start justify-between gap-3 py-2">
          <span class="text-slate-500 dark:text-slate-400">No. Surat Jalan</span>
          <span class="text-right font-bold text-slate-900 dark:text-white">{{ order.do_number || '-' }}</span>
        </div>
        <div class="flex items-start justify-between gap-3 py-2">
          <span class="text-slate-500 dark:text-slate-400">Tanggal Kirim</span>
          <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDate(order.do_date) }}</span>
        </div>
        <div class="flex items-start justify-between gap-3 py-2">
          <span class="text-slate-500 dark:text-slate-400">Sopir</span>
          <span class="text-right font-bold text-slate-900 dark:text-white">{{ order.driver_name || '-' }}</span>
        </div>
        <div class="flex items-start justify-between gap-3 py-2">
          <span class="text-slate-500 dark:text-slate-400">Kendaraan</span>
          <span class="text-right font-bold text-slate-900 dark:text-white">
            {{ order.vehicle?.plate_number || '-' }}
            <span v-if="order.vehicle?.vehicle_type" class="font-medium text-slate-400">({{ order.vehicle.vehicle_type }})</span>
          </span>
        </div>
      </div>

      <!-- Aksi -->
      <div class="flex flex-wrap gap-2">
        <button
          v-if="canManage && nextStatus"
          @click="advanceStatus"
          :disabled="changingStatus"
          class="flex-1 rounded-xl px-3 py-2.5 text-xs font-bold text-white transition active:scale-95 disabled:opacity-50"
          :class="nextStatus.class"
        >
          {{ changingStatus ? 'Menyimpan...' : nextStatus.label }}
        </button>
        <button
          @click="router.push(`/shipping/deliveries/${order.id}`)"
          class="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          Lihat Detail
        </button>
        <button
          @click="router.push(`/shipping/deliveries/print/${order.id}`)"
          class="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-600 transition active:scale-95 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
        >
          Cetak
        </button>
      </div>

      <!-- Tracking -->
      <div>
        <p class="mb-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
          Tracking Pengiriman
        </p>
        <div v-if="trackingLoading" class="py-3 text-center text-[11px] text-slate-400 dark:text-slate-500">Memuat tracking...</div>
        <div
          v-else-if="tracking.length === 0"
          class="rounded-2xl border border-dashed border-slate-200 px-3 py-4 text-center text-[11px] text-slate-400 dark:border-slate-700 dark:text-slate-500"
        >
          Belum ada riwayat tracking.
        </div>
        <div
          v-else
          class="relative space-y-3 pl-5 text-xs before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-[2px] before:bg-slate-200/70 dark:before:bg-slate-700/60"
        >
          <div v-for="(t, i) in chronologicalTracking" :key="t.id || i" class="relative">
            <span
              class="absolute -left-[19px] top-0.5 h-3 w-3 rounded-full ring-4 ring-white dark:ring-slate-800"
              :class="dotClass(t.status)"
            ></span>
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="font-bold text-slate-800 dark:text-slate-200">{{ statusLabel(t.status) }}</p>
                <p v-if="t.note" class="text-[10px] text-slate-500 dark:text-slate-400">{{ t.note }}</p>
              </div>
              <span class="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">{{ formatDateTime(t.created_at) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useShippingStore } from '@/stores/shipping'
import { useTransactionsStore } from '@/stores/transactions'
import { useCustomersStore } from '@/stores/customers'
import { useToast } from '@/composables/useToast'
import type { DeliveryOrder, DeliveryTracking } from '@/types/database'

const props = withDefaults(
  defineProps<{
    transactionId: string
    /** Tampilkan aksi tambah & ubah status (detail transaksi). */
    canManage?: boolean
  }>(),
  { canManage: false },
)

const router = useRouter()
const route = useRoute()
const shipping = useShippingStore()
const transactionsStore = useTransactionsStore()
const customersStore = useCustomersStore()
const toast = useToast()

const loading = ref(true)
const tracking = ref<DeliveryTracking[]>([])
const trackingLoading = ref(false)
const changingStatus = ref(false)
const creating = ref(false)

// Surat jalan aktif yang merujuk transaksi ini (satu transaksi = satu DO aktif)
const order = computed<DeliveryOrder | null>(
  () =>
    (shipping.deliveryOrders || []).find(
      (o) => o.status !== 'batal' && (o.transaction_ids || []).includes(props.transactionId),
    ) || null,
)

const chronologicalTracking = computed(() => [...tracking.value].reverse())

const nextStatus = computed(() => {
  switch (order.value?.status) {
    case 'draft':
      return { value: 'disiapkan' as const, label: 'Mulai Siapkan', class: 'bg-blue-600 hover:bg-blue-500' }
    case 'disiapkan':
      return { value: 'dikirim' as const, label: 'Kirim Sekarang', class: 'bg-amber-500 hover:bg-amber-400' }
    case 'dikirim':
      return { value: 'selesai' as const, label: 'Tandai Selesai', class: 'bg-emerald-600 hover:bg-emerald-500' }
    default:
      return null
  }
})

const loadTracking = async () => {
  if (!order.value) {
    tracking.value = []
    return
  }
  trackingLoading.value = true
  try {
    tracking.value = await shipping.fetchDeliveryTracking(order.value.id)
  } catch {
    tracking.value = []
  } finally {
    trackingLoading.value = false
  }
}

/**
 * "Tambah Pengiriman": langsung buat draft surat jalan dari transaksi ini,
 * lalu buka form pengiriman (mode edit) supaya sopir/kendaraan/tim muat bisa dilengkapi.
 */
const goToForm = async () => {
  if (creating.value) return
  creating.value = true
  try {
    let txData = (transactionsStore.transactions || []).find((t) => t.id === props.transactionId)
    if (!txData || !txData.items) {
      txData = (await transactionsStore.getTransaction(props.transactionId)) ?? undefined
    }

    const customer = txData?.customer_id
      ? (customersStore.customers || []).find((c) => c.id === txData.customer_id)
      : null

    const draft = await shipping.createDeliveryOrder({
      // do_number kosong → digenerate otomatis oleh trigger database
      do_number: '',
      do_date: new Date().toISOString().slice(0, 10),
      customer_id: txData?.customer_id || undefined,
      customer_name: customer?.name || txData?.customer_name || undefined,
      customer_address: customer?.address || undefined,
      driver_fee: 0,
      status: 'draft',
    })

    // Salin item transaksi sebagai item pengiriman (gabung per produk)
    const itemsMap = new Map<string, { product_id?: string; product_name: string; quantity: number }>()
    for (const item of txData?.items || []) {
      const key = item.product_id || item.product_name
      const existing = itemsMap.get(key)
      if (existing) existing.quantity += item.quantity || 0
      else
        itemsMap.set(key, {
          product_id: item.product_id || undefined,
          product_name: item.product_name || '',
          quantity: item.quantity || 0,
        })
    }
    const items = Array.from(itemsMap.values())
    if (items.length > 0) {
      await shipping.saveDeliveryItems(
        draft.id,
        items.map((i) => ({ ...i, delivery_order_id: draft.id })),
      )
    }
    await shipping.saveDeliveryOrderTransactions(draft.id, [props.transactionId])
    await shipping.fetchDeliveryOrders()

    toast.success('Draft dibuat', 'Lengkapi sopir & kendaraan pengiriman')
    router.push({
      path: `/shipping/deliveries/edit/${draft.id}`,
      query: { return: route.fullPath },
    })
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal membuat draft pengiriman')
  } finally {
    creating.value = false
  }
}

const advanceStatus = async () => {
  if (!order.value || !nextStatus.value) return

  // Sebelum disiapkan, sopir & kendaraan wajib lengkap — arahkan ke form edit.
  if (nextStatus.value.value === 'disiapkan' && (!order.value.driver_id || !order.value.vehicle_id)) {
    toast.warning('Perhatian', 'Lengkapi sopir & kendaraan terlebih dahulu')
    router.push(`/shipping/deliveries/edit/${order.value.id}?return=${encodeURIComponent(route.fullPath)}`)
    return
  }

  changingStatus.value = true
  try {
    await shipping.updateDeliveryStatus(order.value.id, nextStatus.value.value)
    // updateDeliveryStatus mengembalikan baris tanpa transaction_ids — muat ulang
    // agar kartu tetap mengenali surat jalan ini.
    await shipping.fetchDeliveryOrders()
    await loadTracking()
    toast.success('Berhasil!', `Status pengiriman diperbarui`)
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal mengubah status pengiriman')
  } finally {
    changingStatus.value = false
  }
}

const statusBadge = (status: string) => {
  switch (status) {
    case 'draft': return 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
    case 'disiapkan': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
    case 'dikirim': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'selesai': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    default: return 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
  }
}

const dotClass = (status: string) => {
  switch (status) {
    case 'disiapkan': return 'bg-blue-500'
    case 'dikirim': return 'bg-amber-500'
    case 'selesai': return 'bg-emerald-500'
    case 'batal': return 'bg-rose-500'
    default: return 'bg-slate-400'
  }
}

const statusLabel = (status: string) => {
  switch (status) {
    case 'draft': return 'Draft'
    case 'disiapkan': return 'Disiapkan'
    case 'dikirim': return 'Dikirim'
    case 'selesai': return 'Selesai'
    case 'batal': return 'Batal'
    default: return status
  }
}

const formatDate = (d?: string) => {
  if (!d) return '-'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T00:00:00') : new Date(d)
  if (isNaN(date.getTime())) return d
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatDateTime = (d?: string) => {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return d
  return date.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  try {
    await shipping.fetchDeliveryOrders()
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal memuat data pengiriman')
  } finally {
    loading.value = false
  }
  await loadTracking()
})

watch(() => order.value?.id, () => {
  if (!loading.value) loadTracking()
})
</script>
