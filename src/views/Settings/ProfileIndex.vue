<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Profil" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="md:hidden">
      <header class="mb-4">
        <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Akun &amp; preferensi</p>
        <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Pengaturan Profil</h1>
      </header>

      <div class="space-y-5 pb-28">
        <!-- Kartu profil -->
        <section class="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <span class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-2xl font-extrabold text-white">
            <img v-if="avatarUrl" :src="avatarUrl" alt="Avatar" class="h-full w-full object-cover" />
            <template v-else>{{ profileInitial }}</template>
          </span>
          <div class="min-w-0">
            <div class="truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              {{ displayName }}
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">{{ roleLabel }}</div>
            <span
              v-if="storeName"
              class="mt-1.5 inline-block max-w-full truncate rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
            >
              {{ storeName }}
            </span>
          </div>
        </section>

        <MobileListSection title="Akun">
          <MobileListRow
            to="/settings/profile"
            label="Edit Profil"
            description="Nama, nomor telepon & foto"
            icon-path="M12 8a4 4 0 100-8 4 4 0 000 8zM4 21v-1a6 6 0 016-6h4a6 6 0 016 6v1"
          />
          <MobileListRow
            to="/settings/password"
            label="Ubah Kata Sandi"
            description="Perbarui kata sandi akun"
            icon-path="M4 11h16v10H4zM8 11V7a4 4 0 018 0v4"
          />
        </MobileListSection>

        <MobileListSection title="Pengaturan">
          <MobileListRow
            v-if="can('settings.read')"
            to="/settings/store"
            label="Pengaturan"
            description="Pajak, kredit, nomor invoice & struk"
            icon-path="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"
          />
          <MobileListRow
            v-if="can('user.manage')"
            to="/settings/users"
            label="Kelola Pengguna"
            description="Tambah akun & atur role"
            icon-path="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
          />
        </MobileListSection>

        <MobileListSection title="Preferensi">
          <MobileListRow
            to="/notifications"
            label="Notifikasi"
            description="Stok menipis, piutang & sinkronisasi"
            icon-path="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
          />
          <MobileListRow
            label="Sembunyikan Saldo"
            description="Samarkan nominal di halaman utama"
            icon-path="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 100-6 3 3 0 000 6z"
            @click="toggleMask"
          >
            <template #trailing>
              <span
                role="switch"
                :aria-checked="masked"
                class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
                :class="masked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'"
              >
                <span
                  class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                  :class="masked ? 'translate-x-5' : 'translate-x-0'"
                />
              </span>
            </template>
          </MobileListRow>
          <MobileListRow
            v-if="can('settings.read')"
            to="/settings/store-info"
            label="Info Toko"
            description="Nama, alamat & kontak toko"
            icon-path="M3 9l1-5h16l1 5M4 9v11h16V9M9 20v-6h6v6"
          />
        </MobileListSection>

        <MobileListSection title="Lainnya">
          <MobileListRow
            label="Bantuan"
            description="Panduan & hubungi dukungan"
            icon-path="M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 113.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"
            chevron
            @click="showHelp = true"
          />
          <MobileListRow
            label="Keluar"
            description="Keluar dari akun ini"
            icon-path="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
            tone="rose"
            danger
            chevron
            @click="handleLogout"
          />
        </MobileListSection>
      </div>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="mx-auto hidden max-w-3xl space-y-6 md:block">
      <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Profil</h1>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Akun, pengaturan toko &amp; preferensi</p>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <router-link
          v-for="link in desktopLinks"
          :key="link.to"
          :to="link.to"
          class="rounded-2xl border border-gray-200 bg-white p-5 transition hover:shadow-lg dark:border-gray-800 dark:bg-white/[0.03]"
        >
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="link.iconPath" />
            </svg>
          </div>
          <p class="mt-3 text-sm font-bold text-gray-900 dark:text-white">{{ link.label }}</p>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ link.description }}</p>
        </router-link>
      </div>

      <button
        @click="handleLogout"
        class="flex w-full items-center justify-between rounded-2xl border border-red-200 bg-white p-5 text-left transition hover:bg-red-50 dark:border-red-900/30 dark:bg-gray-900 dark:hover:bg-red-500/5"
      >
        <div class="flex items-center gap-3">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500 dark:bg-red-500/10">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </span>
          <div>
            <p class="text-sm font-semibold text-red-600 dark:text-red-400">Keluar</p>
            <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Keluar dari akun aplikasi ini</p>
          </div>
        </div>
      </button>
    </div>

    <ConfirmDialog
      v-model="showLogoutConfirm"
      title="Keluar Aplikasi"
      message="Yakin ingin keluar dari akun ini?"
      confirm-text="Keluar"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmLogout"
    />

    <LoadingOverlay :visible="logoutLoading" message="Keluar..." />

    <ConfirmDialog
      v-model="showHelp"
      title="Bantuan"
      message="Hubungi admin toko untuk panduan penggunaan aplikasi. Untuk kendala teknis, sertakan tangkapan layar dan waktu kejadian."
      confirm-text="Mengerti"
      cancel-text="Tutup"
      variant="primary"
      @confirm="showHelp = false"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileListSection from '@/components/mobile/MobileListSection.vue'
import MobileListRow from '@/components/mobile/MobileListRow.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import { useAuthStore } from '@/stores/auth'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { usePermission } from '@/composables/usePermission'
import { useToast } from '@/composables/useToast'
import { ROLE_LABELS } from '@/constants/permissions'

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useStoreSettingsStore()
const { can, role } = usePermission()
const toast = useToast()

const showLogoutConfirm = ref(false)
const showHelp = ref(false)
const logoutLoading = ref(false)
const masked = ref(localStorage.getItem('dashboard_financial_hidden') === 'true')

const displayName = computed(() => {
  const user = authStore.user
  const fullName = user?.user_metadata?.full_name as string | undefined
  return fullName || user?.email?.split('@')[0] || 'User'
})

const avatarUrl = computed(() => (authStore.user?.user_metadata?.avatar_url as string) || '')

const profileInitial = computed(() => displayName.value.charAt(0).toUpperCase())

const roleLabel = computed(() => {
  if (!role.value) return 'Anggota'
  return role.value === 'owner' ? 'Pemilik Usaha' : ROLE_LABELS[role.value]
})

const storeName = computed(() => settingsStore.settings.store_name || '')

const desktopLinks = computed(() =>
  [
    { to: '/settings/profile', label: 'Edit Profil', description: 'Nama, nomor telepon & foto', iconPath: 'M12 8a4 4 0 100-8 4 4 0 000 8zM4 21v-1a6 6 0 016-6h4a6 6 0 016 6v1' },
    { to: '/settings/password', label: 'Ubah Kata Sandi', description: 'Perbarui kata sandi akun', iconPath: 'M4 11h16v10H4zM8 11V7a4 4 0 018 0v4' },
    { to: '/settings/store', label: 'Pengaturan', description: 'Pajak, kredit, struk & lainnya', iconPath: 'M12 15a3 3 0 100-6 3 3 0 000 6z', permission: 'settings.read' as const },
    { to: '/settings/users', label: 'Kelola Pengguna', description: 'Tambah akun & atur role', iconPath: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8z', permission: 'user.manage' as const },
    { to: '/notifications', label: 'Notifikasi', description: 'Stok menipis & piutang', iconPath: 'M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9' },
    { to: '/settings/store-info', label: 'Info Toko', description: 'Nama, alamat & kontak', iconPath: 'M3 9l1-5h16l1 5M4 9v11h16V9M9 20v-6h6v6', permission: 'settings.read' as const },
  ].filter((link) => !link.permission || can(link.permission))
)

const toggleMask = () => {
  masked.value = !masked.value
  localStorage.setItem('dashboard_financial_hidden', String(masked.value))
  localStorage.setItem('finance_masked', String(masked.value))
  toast.success('Berhasil!', masked.value ? 'Nominal disembunyikan' : 'Nominal ditampilkan')
}

const handleLogout = () => {
  showLogoutConfirm.value = true
}

const confirmLogout = async () => {
  showLogoutConfirm.value = false
  logoutLoading.value = true
  try {
    await authStore.signOut()
    router.push('/signin')
  } catch (error: any) {
    logoutLoading.value = false
    toast.error('Gagal!', error.message || 'Gagal keluar dari akun')
  }
}
</script>
