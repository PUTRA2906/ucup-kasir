import type { Router } from 'vue-router'

/** Resolve path dari string URL/route (abaikan query & hash). */
function resolvePath(router: Router, target: string): string | null {
  try {
    return router.resolve(target).path
  } catch {
    return null
  }
}

/**
 * Navigasi ke halaman tujuan tanpa menumpuk riwayat.
 *
 * - Jika halaman sebelumnya memang `target`, pakai `router.back()`.
 * - Jika tidak, pakai `router.replace(target)` (bukan `push`).
 *
 * `push(target)` pada tombol "Kembali" menambah entri history baru, sehingga
 * back berikutnya justru kembali ke halaman yang baru ditinggalkan dan
 * menyebabkan loop (mis. Produk → Pengaturan Produk → Produk → Pengaturan …).
 */
export function navigateBackTo(router: Router, target: string): void {
  const previous = router.options.history.state?.back

  if (typeof previous === 'string' && resolvePath(router, previous) === resolvePath(router, target)) {
    router.back()
    return
  }

  router.replace(target)
}

/**
 * Mundur satu langkah bila ada riwayat di dalam aplikasi, selain itu ke
 * `fallback`. Menggantikan pola rapuh `window.history.length > 2`.
 */
export function navigateBackOr(router: Router, fallback: string): void {
  if (router.options.history.state?.back) {
    router.back()
    return
  }

  router.replace(fallback)
}
