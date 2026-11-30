import { getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router'

interface MobileBackOptions {
  /** Route tujuan eksplisit (prioritas tertinggi). */
  backTo?: string
  /** Route cadangan bila tidak ada riwayat di dalam aplikasi. */
  fallbackRoute?: string
}

/**
 * Logika tombol back pada header mobile.
 *
 * Dipakai oleh `MobileScreenHeader` dan `MobilePageHeader` agar perilakunya
 * konsisten. Penting: `getCurrentInstance()` HARUS dipanggil saat setup —
 * nilainya `null` bila dipanggil dari event handler, yang sebelumnya membuat
 * deteksi listener `@back` selalu gagal sehingga navigasi berjalan dua kali.
 */
export function useMobileBackNavigation(getOptions: () => MobileBackOptions) {
  const router = useRouter()
  const instance = getCurrentInstance()

  /** Apakah parent memasang listener `@back` (sehingga parent yang mengatur navigasi). */
  const hasCustomHandler = (): boolean => !!instance?.vnode.props?.onBack

  /** Apakah ada riwayat route di dalam aplikasi yang bisa dituju. */
  const canGoBackInApp = (): boolean => !!router.options.history.state?.back

  /** Navigasi mundur: backTo → riwayat aplikasi → fallbackRoute → parent path. */
  const navigateBack = (): void => {
    const { backTo, fallbackRoute } = getOptions()

    if (backTo) {
      router.push(backTo)
      return
    }

    if (canGoBackInApp()) {
      router.back()
      return
    }

    if (fallbackRoute) {
      router.push(fallbackRoute)
      return
    }

    // Turunkan parent path, mis. /products/:id → /products
    const currentPath = router.currentRoute.value.path
    router.push(currentPath.split('/').slice(0, -1).join('/') || '/')
  }

  return { hasCustomHandler, canGoBackInApp, navigateBack }
}
