<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Pengaturan Toko" class="hidden md:block" />

    <div v-if="loading && !settingsStore.loaded" class="flex items-center justify-center py-12">
      <div class="text-center">
        <svg class="mx-auto h-12 w-12 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="mt-4 text-sm text-gray-600 dark:text-gray-400">Memuat pengaturan...</p>
      </div>
    </div>

    <div v-else>
      <!-- Mobile Layout -->
      <div class="pb-28 md:hidden">
        <header class="mb-4 flex items-center gap-3">
          <router-link
            to="/settings"
            aria-label="Kembali"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-300"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </router-link>
          <div>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Konfigurasi aplikasi</p>
            <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Pengaturan</h1>
          </div>
        </header>

        <div class="space-y-5">
          <!-- Pajak -->
          <MobileListSection title="Pajak">
            <MobileListRow
              label="PPN"
              description="Tambahkan pajak pada setiap penjualan"
              icon-path="M19 5L5 19M6.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM17.5 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"
              @click="toggleTax"
            >
              <template #trailing>
                <span
                  role="switch"
                  :aria-checked="settingsStore.taxEnabled"
                  class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
                  :class="settingsStore.taxEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'"
                  :style="savingTax ? 'opacity:.5' : undefined"
                >
                  <span
                    class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                    :class="settingsStore.taxEnabled ? 'translate-x-5' : 'translate-x-0'"
                  />
                </span>
              </template>
            </MobileListRow>
            <MobileListRow
              label="Tarif PPN"
              description="Persentase pajak yang dikenakan"
              icon-path="M12 20V10M18 20V4M6 20v-4"
              :value="`${settingsStore.taxRate}%`"
              chevron
              @click="openEditor('taxRate')"
            />
            <MobileListRow
              label="Mode PPN"
              description="Ditambahkan di atas harga atau sudah termasuk"
              icon-path="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"
              :value="taxModeLabel"
              chevron
              @click="openEditor('taxMode')"
            />
            <MobileListRow
              label="Dasar PPN"
              description="Nilai yang dikenakan pajak"
              icon-path="M3 3v18h18M7 14l4-4 4 4 5-6"
              :value="taxBaseLabel"
              chevron
              @click="openEditor('taxBase')"
            />
          </MobileListSection>

          <!-- Kredit & Piutang -->
          <MobileListSection title="Kredit & Piutang">
            <MobileListRow
              label="Limit Kredit Default"
              description="Batas piutang tempo per customer"
              icon-path="M2 5h20v14H2zM2 10h20"
              :value="formatCurrency(settingsStore.defaultCreditLimit)"
              to="/settings/global-variables"
            />
            <MobileListRow
              label="Variabel Global"
              description="Upah bongkar muat per karung"
              icon-path="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4"
              to="/settings/global-variables"
            />
          </MobileListSection>

          <!-- Dokumen & Struk -->
          <MobileListSection title="Dokumen & Struk">
            <MobileListRow
              label="Catatan Kaki Struk"
              description="Teks di bagian bawah struk"
              icon-path="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
              :value="settingsStore.receiptFooter"
              chevron
              @click="openEditor('receiptFooter')"
            />
            <MobileListRow
              label="Informasi Toko"
              description="Nama, alamat & kontak pada invoice"
              icon-path="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              to="/settings/store-info"
            />
          </MobileListSection>

          <!-- Lainnya -->
          <MobileListSection title="Lainnya">
            <MobileListRow
              v-if="can('user.manage')"
              label="Kelola Pengguna"
              description="Anggota toko & undangan karyawan"
              icon-path="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
              to="/settings/users"
            />
            <MobileListRow
              label="Tema Gelap"
              description="Kenyamanan mata saat di lapangan"
              icon-path="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.34M11 7.34l1.66-1.66a2 2 0 012.83 0l2.83 2.83a2 2 0 010 2.83l-8.49 8.48M7 17h.01"
              @click="toggleTheme"
            >
              <template #trailing>
                <span
                  role="switch"
                  :aria-checked="isDarkMode"
                  class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
                  :class="isDarkMode ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'"
                >
                  <span
                    class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                    :class="isDarkMode ? 'translate-x-5' : 'translate-x-0'"
                  />
                </span>
              </template>
            </MobileListRow>
            <MobileListRow
              label="Log Event"
              description="Riwayat error & aktivitas"
              icon-path="M9 12h6m-6 4h6M9 8h6M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"
              to="/settings/event-log"
            />
            <MobileListRow
              label="Perbaikan Laba Terealisasi"
              description="Fix alokasi pembayaran cicilan"
              icon-path="M12 9v2m0 4h.01m-6.94 4h13.86c1.54 0 2.5-1.67 1.73-3L13.73 4c-.77-1.33-2.69-1.33-3.46 0L3.34 16c-.77 1.33.19 3 1.73 3z"
              to="/settings/fix-payment-allocation"
            />
            <MobileListRow
              label="Keluar"
              description="Keluar dari akun aplikasi ini"
              icon-path="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
              tone="rose"
              danger
              chevron
              @click="showLogoutConfirm = true"
            />
          </MobileListSection>
        </div>
      </div>

    <!-- Desktop Layout -->
    <div class="mx-auto hidden max-w-3xl space-y-6 md:block">
      <!-- Informasi Toko -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div class="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Informasi Toko</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Data ini ditampilkan di invoice dan cetak struk</p>
        </div>
        <div class="space-y-4 p-6">
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Nama Toko
            </label>
            <input
              v-model="formData.store_name"
              type="text"
              class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Ucup Kasir"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Deskripsi Toko
            </label>
            <input
              v-model="formData.store_subtitle"
              type="text"
              class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Deskripsi singkat toko"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Alamat
            </label>
            <textarea
              v-model="formData.store_address"
              rows="2"
              class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Alamat toko"
            ></textarea>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Telepon
              </label>
              <input
                v-model="formData.store_phone"
                type="text"
                class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Email
              </label>
              <input
                v-model="formData.store_email"
                type="email"
                class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                placeholder="toko@email.com"
              />
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Footer Struk
            </label>
            <input
              v-model="formData.receipt_footer"
              type="text"
              class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Terima kasih atas kunjungan Anda"
            />
          </div>
          <div class="flex justify-end pt-1">
            <button
              @click="saveStoreSection"
              :disabled="savingStore"
              class="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
            >
              <svg v-if="savingStore" class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ savingStore ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Variabel Global -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <button
          @click="router.push('/settings/global-variables')"
          class="flex w-full items-center justify-between gap-4 p-6 text-left transition hover:bg-gray-50 dark:hover:bg-white/[0.02]"
        >
          <div class="flex items-center gap-4">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10">
              <svg class="h-5 w-5 text-cyan-500 dark:text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
            <div>
              <h3 class="text-base font-semibold text-gray-900 dark:text-white">Variabel Global</h3>
              <p class="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Limit kredit default & upah bongkar muat per karung</p>
            </div>
          </div>
          <svg class="h-5 w-5 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- Kelola Pengguna -->
      <div v-can="'user.manage'" class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <button
          @click="router.push('/settings/users')"
          class="flex w-full items-center justify-between gap-4 p-6 text-left transition hover:bg-gray-50 dark:hover:bg-white/[0.02]"
        >
          <div class="flex items-center gap-4">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <svg class="h-5 w-5 text-violet-500 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4zm6-4a3 3 0 11-3-3" />
              </svg>
            </div>
            <div>
              <h3 class="text-base font-semibold text-gray-900 dark:text-white">Kelola Pengguna</h3>
              <p class="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Undang karyawan, atur role, dan nonaktifkan akses</p>
            </div>
          </div>
          <svg class="h-5 w-5 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- Pengaturan Tampilan -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div class="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Tampilan</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Pengaturan tampilan aplikasi</p>
        </div>
        <div class="space-y-4 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Mode Gelap (Dark Mode)</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">Gunakan tampilan gelap untuk kenyamanan mata</p>
            </div>
            <button
              @click="toggleTheme"
              :class="[
                'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2',
                isDarkMode ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700',
              ]"
            >
              <span
                :class="[
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                  isDarkMode ? 'translate-x-5' : 'translate-x-0',
                ]"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- Pajak / PPN -->
      <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div class="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Pajak / PPN</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Pengaturan PPN pada transaksi penjualan</p>
        </div>
        <div class="space-y-5 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Aktifkan PPN</p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Jika aktif, semua transaksi otomatis dikenakan PPN. Jika nonaktif, kasir bisa menyalakan PPN per transaksi.
              </p>
            </div>
            <button
              @click="toggleTax"
              :disabled="savingTax"
              :class="[
                'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50',
                settingsStore.taxEnabled ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700',
              ]"
            >
              <span
                :class="[
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                  settingsStore.taxEnabled ? 'translate-x-5' : 'translate-x-0',
                ]"
              />
            </button>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Tarif PPN (%)</label>
            <input
              v-model="desktopTaxRateInput"
              type="number"
              inputmode="decimal"
              min="0"
              max="100"
              placeholder="0"
              class="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Mode PPN</label>
            <SelectField
              v-model="desktopTaxMode"
              :options="taxModeOptions"
              title="Mode PPN"
              button-class="flex h-11 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Exclusive: PPN ditambahkan di atas harga. Inclusive: harga sudah termasuk PPN.
            </p>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Dasar PPN</label>
            <SelectField
              v-model="desktopTaxBase"
              :options="taxBaseOptions"
              title="Dasar PPN"
              button-class="flex h-11 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div class="flex justify-end pt-1">
            <button
              @click="saveTaxSection"
              :disabled="savingTax"
              class="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {{ savingTax ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Keluar -->
      <div class="overflow-hidden rounded-2xl border border-red-200 bg-white dark:border-red-900/30 dark:bg-gray-900">
        <div class="flex items-center justify-between gap-4 p-6">
          <div class="flex items-center gap-3">
            <LogoutIcon class="h-5 w-5 text-red-500 dark:text-red-400" />
            <div>
              <p class="text-sm font-semibold text-gray-900 dark:text-white">Keluar</p>
              <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Keluar dari akun aplikasi ini</p>
            </div>
          </div>
          <button
            @click="showLogoutConfirm = true"
            class="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50 dark:border-red-900/30 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20"
          >
            <LogoutIcon class="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

    </div>
    </div>

    <ConfirmDialog
      v-model="showLogoutConfirm"
      title="Keluar Aplikasi"
      message="Yakin ingin keluar dari akun ini?"
      confirm-text="Keluar"
      cancel-text="Batal"
      variant="danger"
      @confirm="handleLogout"
    />

    <LoadingOverlay
      :visible="logoutLoading"
      :message="logoutMessage"
      :sub-message="logoutSubMessage"
    />

    <!-- Editor nilai pengaturan (mobile) -->
    <div
      v-if="editor.field"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
      @click.self="closeEditor"
    >
      <div class="w-full max-w-md rounded-t-3xl bg-white p-5 md:rounded-2xl dark:bg-slate-900" @click.stop>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-900 dark:text-white">{{ editor.title }}</h3>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="closeEditor"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <label
          v-if="editor.field !== 'taxMode' && editor.field !== 'taxBase'"
          class="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {{ editor.hint }}
        </label>
        <div v-if="editor.field !== 'taxMode' && editor.field !== 'taxBase'" class="relative">
          <span
            v-if="editor.field === 'taxRate'"
            class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-slate-400"
          >%</span>
          <input
            v-model="editor.value"
            :type="editor.field === 'taxRate' ? 'number' : 'text'"
            :inputmode="editor.field === 'taxRate' ? 'decimal' : 'text'"
            class="w-full rounded-xl border border-slate-300 bg-white py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            :class="editor.field === 'taxRate' ? 'pl-8 pr-3' : 'px-3'"
          />
        </div>

        <div v-if="editor.field === 'taxMode' || editor.field === 'taxBase'" class="mt-1">
          <SelectField
            v-model="editor.value"
            :options="editor.field === 'taxMode' ? taxModeOptions : taxBaseOptions"
            :title="editor.title"
            button-class="flex h-11 w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div class="mt-4 flex gap-2">
          <button
            type="button"
            class="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
            @click="closeEditor"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="editor.saving"
            class="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            @click="saveEditor"
          >
            {{ editor.saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileListSection from '@/components/mobile/MobileListSection.vue'
import MobileListRow from '@/components/mobile/MobileListRow.vue'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useAuthStore } from '@/stores/auth'
import { usePermission } from '@/composables/usePermission'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import { useNavigationStack } from '@/composables/useNavigationStack'
import { useTheme } from '@/components/layout/ThemeProvider.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'
import SelectField from '@/components/common/SelectField.vue'
import { LogoutIcon } from '@/icons'

const settingsStore = useStoreSettingsStore()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const { isDarkMode, toggleTheme } = useTheme()
const { can } = usePermission()

const loading = ref(false)
const showLogoutConfirm = ref(false)
const savingTax = ref(false)

/* ---------- Form Pajak (desktop) ---------- */
const desktopTaxRateInput = ref('0')
const desktopTaxMode = ref<string>('exclusive')
const desktopTaxBase = ref<string>('after_discount')

/* ---------- Opsi PPN ---------- */
const taxModeOptions = [
  { label: 'Exclusive (ditambahkan di atas harga)', value: 'exclusive' },
  { label: 'Inclusive (sudah termasuk harga)', value: 'inclusive' },
]
const taxBaseOptions = [
  { label: 'Subtotal setelah diskon (tanpa ongkir)', value: 'after_discount' },
  { label: 'Subtotal sebelum diskon', value: 'before_discount' },
  { label: 'Subtotal setelah diskon + ongkir', value: 'after_discount_shipping' },
]
const taxModeLabel = computed(
  () => taxModeOptions.find((o) => o.value === settingsStore.taxMode)?.label || 'Exclusive',
)
const taxBaseLabel = computed(
  () => taxBaseOptions.find((o) => o.value === settingsStore.taxBase)?.label || 'Setelah diskon',
)

/* ---------- Editor nilai pengaturan (mobile) ---------- */
type EditorField = 'taxRate' | 'taxMode' | 'taxBase' | 'receiptFooter' | null

const editor = reactive({
  field: null as EditorField,
  title: '',
  hint: '',
  value: '',
  saving: false,
})

const openEditor = (field: Exclude<EditorField, null>) => {
  if (field === 'taxRate') {
    editor.field = field
    editor.title = 'Tarif PPN'
    editor.hint = 'Persentase pajak (0–100)'
    editor.value = String(settingsStore.taxRate ?? 0)
  } else if (field === 'taxMode') {
    editor.field = field
    editor.title = 'Mode PPN'
    editor.hint = 'Pilih cara PPN dihitung'
    editor.value = settingsStore.taxMode
  } else if (field === 'taxBase') {
    editor.field = field
    editor.title = 'Dasar PPN'
    editor.hint = 'Pilih nilai yang dikenakan pajak'
    editor.value = settingsStore.taxBase
  } else {
    editor.field = field
    editor.title = 'Catatan Kaki Struk'
    editor.hint = 'Teks yang tampil di bagian bawah struk'
    editor.value = settingsStore.receiptFooter || ''
  }
}

const closeEditor = () => {
  if (editor.saving) return
  editor.field = null
}

// Android back menutup bottom sheet editor sebelum keluar halaman
const { registerSheet, unregisterSheet } = useNavigationStack()
watch(
  () => editor.field,
  (field) => {
    if (field) registerSheet('settings-value-editor', closeEditor)
    else unregisterSheet('settings-value-editor')
  }
)

const saveEditor = async () => {
  editor.saving = true
  try {
    if (editor.field === 'taxRate') {
      const rate = Number(editor.value)
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        toast.error('Gagal!', 'Tarif PPN harus antara 0 dan 100')
        return
      }
      await settingsStore.updateSettings({ tax_rate: rate })
      toast.success('Berhasil!', 'Tarif PPN disimpan')
    } else if (editor.field === 'taxMode') {
      await settingsStore.updateSettings({ tax_mode: editor.value as 'exclusive' | 'inclusive' })
      toast.success('Berhasil!', 'Mode PPN disimpan')
    } else if (editor.field === 'taxBase') {
      await settingsStore.updateSettings({
        tax_base: editor.value as 'before_discount' | 'after_discount' | 'after_discount_shipping',
      })
      toast.success('Berhasil!', 'Dasar PPN disimpan')
    } else if (editor.field === 'receiptFooter') {
      await settingsStore.updateSettings({ receipt_footer: editor.value.trim() })
      toast.success('Berhasil!', 'Catatan kaki struk disimpan')
    }
    editor.field = null
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal menyimpan pengaturan')
  } finally {
    editor.saving = false
  }
}

const toggleTax = async () => {
  if (savingTax.value) return
  savingTax.value = true
  try {
    await settingsStore.updateSettings({ tax_enabled: !settingsStore.taxEnabled })
    toast.success('Berhasil!', settingsStore.taxEnabled ? 'PPN diaktifkan' : 'PPN dinonaktifkan')
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal menyimpan pengaturan PPN')
  } finally {
    savingTax.value = false
  }
}

const saveTaxSection = async () => {
  const rate = Number(desktopTaxRateInput.value)
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    toast.error('Gagal!', 'Tarif PPN harus antara 0 dan 100')
    return
  }
  savingTax.value = true
  try {
    await settingsStore.updateSettings({
      tax_rate: rate,
      tax_mode: desktopTaxMode.value as 'exclusive' | 'inclusive',
      tax_base: desktopTaxBase.value as
        | 'before_discount'
        | 'after_discount'
        | 'after_discount_shipping',
    })
    toast.success('Berhasil!', 'Pengaturan PPN disimpan')
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal menyimpan pengaturan PPN')
  } finally {
    savingTax.value = false
  }
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

// Loading overlay saat proses logout berlangsung
const logoutLoading = ref(false)
const logoutMessage = ref('Keluar...')
const logoutSubMessage = ref('')

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showLogoutConfirm, 'settings-logout-confirm-dialog')

// Per-section saving state
const savingStore = ref(false)

const saveStoreSection = async () => {
  savingStore.value = true
  try {
    await settingsStore.updateSettings({
      store_name: formData.store_name.trim() || 'Ucup Kasir',
      store_subtitle: formData.store_subtitle.trim() || 'Toko',
      store_address: formData.store_address.trim(),
      store_phone: formData.store_phone.trim(),
      store_email: formData.store_email.trim(),
      receipt_footer: formData.receipt_footer.trim(),
    })
    toast.success('Berhasil!', 'Informasi toko berhasil disimpan')
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal menyimpan informasi toko')
  } finally {
    savingStore.value = false
  }
}

const formData = reactive({
  store_name: '',
  store_subtitle: '',
  store_address: '',
  store_phone: '',
  store_email: '',
  receipt_footer: '',
})

const handleLogout = async () => {
  showLogoutConfirm.value = false

  logoutLoading.value = true
  logoutMessage.value = 'Keluar...'
  logoutSubMessage.value = ''

  try {
    await authStore.signOut()
    router.push('/signin')
  } catch (error: any) {
    logoutLoading.value = false
    toast.error('Gagal!', error.message || 'Gagal keluar dari akun')
  }
}

onMounted(async () => {
  loading.value = true
  await settingsStore.fetchSettings()
  const s = settingsStore.settings
  formData.store_name = s.store_name || ''
  formData.store_subtitle = s.store_subtitle || ''
  formData.store_address = s.store_address || ''
  formData.store_phone = s.store_phone || ''
  formData.store_email = s.store_email || ''
  formData.receipt_footer = s.receipt_footer || ''
  desktopTaxRateInput.value = String(settingsStore.taxRate ?? 0)
  desktopTaxMode.value = settingsStore.taxMode
  desktopTaxBase.value = settingsStore.taxBase

  loading.value = false
})

onUnmounted(() => {
  unregisterSheet('settings-value-editor')
})
</script>
