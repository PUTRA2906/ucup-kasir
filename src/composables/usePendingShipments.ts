import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import type { Transaction } from '@/types/database'
import type { DeliveryOrder } from '@/types/database'

/**
 * Transaksi yang "perlu dikirim":
 * - belum void / batal
 * - belum dirujuk surat jalan mana pun
 * - transaction_status masih 'disiapkan' (belum ditandai dikirim/selesai)
 *
 * Dipakai bersama oleh dashboard, daftar surat jalan, dan halaman Perlu Dikirim
 * agar badge & daftar selalu konsisten.
 */
export function computePendingShipmentTransactions(
  transactions: Transaction[] | undefined,
  deliveryOrders: DeliveryOrder[] | undefined,
): Transaction[] {
  const shippedIds = new Set<string>()
  for (const order of deliveryOrders || []) {
    for (const id of order.transaction_ids || []) shippedIds.add(id)
  }

  return (transactions || []).filter((t) => {
    if (t.status === 'void' || t.status === 'batal') return false
    if (shippedIds.has(t.id)) return false
    // Hanya yang belum ditandai terkirim
    return (t.transaction_status ?? 'disiapkan') === 'disiapkan'
  })
}

/** Versi reaktif: computed count untuk badge. */
export function usePendingShipmentCount(
  transactions: ComputedRef<Transaction[]> | (() => Transaction[] | undefined),
  deliveryOrders: ComputedRef<DeliveryOrder[]> | (() => DeliveryOrder[] | undefined),
) {
  return computed(() => {
    const tx = typeof transactions === 'function' ? transactions() : transactions.value
    const orders = typeof deliveryOrders === 'function' ? deliveryOrders() : deliveryOrders.value
    return computePendingShipmentTransactions(tx, orders).length
  })
}
