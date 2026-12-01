<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Info Toko" class="hidden md:block" />

    <div class="mx-auto max-w-lg pb-10">
      <!-- Header -->
      <header class="mb-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Kembali"
          @click="handleBack"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] transition active:scale-95 dark:bg-slate-800 dark:text-slate-300"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div>
          <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Profil usaha</p>
          <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Info Toko</h1>
        </div>
      </header>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <!-- Logo -->
        <section class="flex flex-col items-center gap-3 rounded-3xl bg-white p-5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <span class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-blue-600 text-4xl font-extrabold text-white">
            <img v-if="logoPreview" :src="logoPreview" alt="Logo toko" class="h-full w-full object-cover" />
            <template v-else>{{ (form.name || '?').charAt(0).toUpperCase() }}</template>
          </span>
          <input ref="logoInput" type="file" accept="image/*" class="hidden" @change="pickLogo" />
          <div class="flex gap-2">
            <button
              type="button"
              :disabled="uploading"
              class="rounded-xl bg-blue-50 px-3.5 py-2 text-[11px] font-bold text-blue-600 active:scale-95 disabled:opacity-60 dark:bg-blue-500/10 dark:text-blue-400"
              @click="logoInput?.click()"
            >
              {{ uploading ? 'Memproses…' : 'Ganti Logo' }}
            </button>
            <button
              v-if="logoPreview"
              type="button"
              class="rounded-xl bg-rose-50 px-3.5 py-2 text-[11px] font-bold text-rose-600 active:scale-95 dark:bg-rose-500/10 dark:text-rose-400"
              @click="form.logo = ''"
            >
              Hapus Logo
            </button>
          </div>
          <p class="text-[10px] text-slate-400 dark:text-slate-500">Logo tampil di struk · JPG/PNG, maks. 8 MB</p>
        </section>

        <!-- Identitas usaha -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Identitas Usaha</h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Toko</label>
            <input
              v-model="form.name"
              type="text"
              maxlength="40"
              autocomplete="off"
              placeholder="Nama toko"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.name ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="errors.name = ''"
            />
            <p v-if="errors.name" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.name }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Keterangan Singkat</label>
            <input
              v-model="form.tagline"
              type="text"
              maxlength="40"
              autocomplete="off"
              placeholder="Contoh: Gudang & Kasir Induk"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">NPWP (opsional)</label>
            <input
              v-model="form.npwp"
              type="text"
              inputmode="numeric"
              maxlength="24"
              autocomplete="off"
              placeholder="15 atau 16 digit"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.npwp ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="onNpwpInput"
            />
            <p v-if="errors.npwp" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.npwp }}</p>
          </div>
        </section>

        <!-- Kontak & lokasi -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kontak &amp; Lokasi</h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nomor Telepon / WhatsApp Toko</label>
            <input
              v-model="form.phone"
              type="tel"
              inputmode="tel"
              maxlength="16"
              autocomplete="off"
              placeholder="Contoh: 0812 3456 7890"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.phone ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="onPhoneInput"
            />
            <p v-if="errors.phone" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.phone }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email Toko</label>
            <input
              v-model="form.email"
              type="email"
              inputmode="email"
              maxlength="60"
              autocomplete="off"
              autocapitalize="none"
              placeholder="toko@email.com"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.email ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="errors.email = ''"
            />
            <p v-if="errors.email" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.email }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Alamat Lengkap</label>
            <textarea
              v-model="form.address"
              rows="3"
              maxlength="150"
              placeholder="Jalan, nomor, kelurahan, kecamatan"
              class="w-full resize-none rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.address ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="errors.address = ''"
            />
            <div class="mt-1 text-right text-[10px] text-slate-400 dark:text-slate-500">{{ form.address.length }}/150</div>
            <p v-if="errors.address" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.address }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Kota / Kabupaten</label>
            <input
              v-model="form.city"
              type="text"
              maxlength="30"
              autocomplete="off"
              placeholder="Contoh: Banyuwangi"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </section>

        <!-- Jam operasional -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Jam Operasional</h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Hari Buka</label>
            <div class="flex gap-1.5">
              <button
                v-for="day in DAYS"
                :key="day.code"
                type="button"
                :aria-pressed="form.openDays.includes(day.code)"
                class="flex-1 rounded-xl py-2 text-[11px] font-bold transition active:scale-95"
                :class="form.openDays.includes(day.code) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'"
                @click="toggleDay(day.code)"
              >
                {{ day.label }}
              </button>
            </div>
            <p v-if="errors.days" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.days }}</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Jam Buka</label>
              <input
                v-model="form.openTime"
                type="time"
                class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Jam Tutup</label>
              <input
                v-model="form.closeTime"
                type="time"
                class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
                :class="errors.closeTime ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
                @input="errors.closeTime = ''"
              />
            </div>
          </div>
          <p v-if="errors.closeTime" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.closeTime }}</p>
        </section>

        <!-- Rekening bank -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Rekening Bank</h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Bank</label>
            <SelectField
              v-model="form.bankName"
              :options="BANK_OPTIONS"
              title="Pilih Bank"
              placeholder="- Pilih bank -"
              button-class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nomor Rekening</label>
            <input
              v-model="form.bankNumber"
              type="text"
              inputmode="numeric"
              maxlength="24"
              autocomplete="off"
              placeholder="Hanya angka"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.bankNumber ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="onBankNumberInput"
            />
            <p v-if="errors.bankNumber" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.bankNumber }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Atas Nama</label>
            <input
              v-model="form.bankHolder"
              type="text"
              maxlength="40"
              autocomplete="off"
              placeholder="Nama pemilik rekening"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.bankHolder ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="errors.bankHolder = ''"
            />
            <p v-if="errors.bankHolder" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.bankHolder }}</p>
          </div>
          <p class="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            Kosongkan nomor rekening &amp; atas nama jika tidak ingin menampilkan rekening.
          </p>
        </section>

        <!-- Tampilkan di struk -->
        <section class="overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <button type="button" class="flex w-full items-center gap-3.5 p-3.5 text-left active:bg-slate-100 dark:active:bg-slate-700" @click="form.showOnReceipt = !form.showOnReceipt">
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-bold text-slate-900 dark:text-white">Tampilkan di Struk</span>
              <span class="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">Logo, nama, alamat, telepon &amp; rekening (untuk nota Tempo)</span>
            </span>
            <span
              role="switch"
              :aria-checked="form.showOnReceipt"
              class="relative h-6 w-11 shrink-0 rounded-full transition-colors"
              :class="form.showOnReceipt ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'"
            >
              <span
                class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
                :class="form.showOnReceipt ? 'translate-x-5' : 'translate-x-0'"
              />
            </span>
          </button>
        </section>

        <p v-if="!canWrite" class="rounded-2xl bg-amber-50 p-3.5 text-[11px] leading-snug text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          Akun ini hanya bisa melihat info toko. Hubungi pemilik untuk mengubahnya.
        </p>

        <button
          v-if="canWrite"
          type="submit"
          :disabled="!dirty || saving || uploading"
          class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-[.99] disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
        >
          <span v-if="saving" class="flex items-center justify-center gap-2">
            <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Menyimpan…
          </span>
          <span v-else>Simpan Perubahan</span>
        </button>
      </form>
    </div>

    <ConfirmDialog
      v-model="showDiscard"
      title="Perubahan belum disimpan"
      message="Keluar tanpa menyimpan perubahan?"
      confirm-text="Keluar"
      cancel-text="Tetap di sini"
      variant="danger"
      @confirm="leave"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackTo } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { usePermission } from '@/composables/usePermission'
import { useToast } from '@/composables/useToast'
import { fileToSquareDataUrl } from '@/lib/image'

const DAYS = [
  { code: 'sen', label: 'Sen' },
  { code: 'sel', label: 'Sel' },
  { code: 'rab', label: 'Rab' },
  { code: 'kam', label: 'Kam' },
  { code: 'jum', label: 'Jum' },
  { code: 'sab', label: 'Sab' },
  { code: 'min', label: 'Min' },
] as const

const BANK_OPTIONS = ['BCA', 'BRI', 'BNI', 'Mandiri', 'BSI', 'CIMB Niaga', 'Permata', 'Lainnya'].map(
  (b) => ({ label: b, value: b })
)

const router = useRouter()
const settingsStore = useStoreSettingsStore()
const { can } = usePermission()
const toast = useToast()

const canWrite = computed(() => can('settings.write'))

const logoInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const saving = ref(false)
const showDiscard = ref(false)

const form = reactive({
  name: '',
  tagline: '',
  npwp: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  openDays: [] as string[],
  openTime: '07:00',
  closeTime: '21:00',
  bankName: '',
  bankNumber: '',
  bankHolder: '',
  showOnReceipt: true,
  /** URL logo tersimpan, atau data URL bila baru dipilih/dihapus. */
  logo: '',
})

const errors = reactive({
  name: '',
  npwp: '',
  phone: '',
  email: '',
  address: '',
  days: '',
  closeTime: '',
  bankNumber: '',
  bankHolder: '',
})

const baseline = ref('')

/** Logo yang ditampilkan: data URL pilihan baru, URL tersimpan, atau kosong. */
const logoPreview = computed(() => form.logo)

function normalize(s: string) {
  return s.trim()
}

function normalizeDigits(s: string) {
  return s.replace(/[\s.\-]/g, '')
}

/** Bentuk ternormalisasi untuk deteksi perubahan. */
function snapshot() {
  return JSON.stringify({
    name: normalize(form.name),
    tagline: normalize(form.tagline),
    npwp: normalizeDigits(form.npwp),
    phone: normalizeDigits(form.phone),
    email: normalize(form.email),
    address: normalize(form.address),
    city: normalize(form.city),
    days: [...form.openDays].sort(),
    openTime: form.openTime,
    closeTime: form.closeTime,
    bankName: form.bankName,
    bankNumber: normalizeDigits(form.bankNumber),
    bankHolder: normalize(form.bankHolder),
    showOnReceipt: form.showOnReceipt,
    logo: form.logo,
  })
}

const dirty = computed(() => snapshot() !== baseline.value)

function load() {
  const s = settingsStore.settings
  form.name = s.store_name || ''
  form.tagline = s.store_subtitle || ''
  form.npwp = s.npwp || ''
  form.phone = s.store_phone || ''
  form.email = s.store_email || ''
  form.address = s.store_address || ''
  form.city = s.city || ''
  form.openDays = Array.isArray(s.open_days) && s.open_days.length ? [...s.open_days] : ['sen', 'sel', 'rab', 'kam', 'jum', 'sab']
  form.openTime = s.open_time || '07:00'
  form.closeTime = s.close_time || '21:00'
  form.bankName = s.bank_name || ''
  form.bankNumber = s.bank_number || ''
  form.bankHolder = s.bank_holder || ''
  form.showOnReceipt = s.show_on_receipt !== false
  form.logo = s.logo_url || ''
  baseline.value = snapshot()
}

function toggleDay(code: string) {
  errors.days = ''
  const i = form.openDays.indexOf(code)
  if (i >= 0) form.openDays.splice(i, 1)
  else form.openDays.push(code)
}

function onPhoneInput(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9+\s\-]/g, '')
  form.phone = el.value
  errors.phone = ''
}

function onNpwpInput(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9.\-\s]/g, '')
  form.npwp = el.value
  errors.npwp = ''
}

function onBankNumberInput(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9\s\-]/g, '')
  form.bankNumber = el.value
  errors.bankNumber = ''
}

async function pickLogo(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  if (!file.type.startsWith('image/')) {
    toast.error('Gagal!', 'File harus berupa gambar (JPG/PNG/WebP)')
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    toast.error('Gagal!', 'Ukuran logo maksimal 8 MB')
    return
  }

  uploading.value = true
  try {
    // Latar putih agar logo transparan tetap terbaca di struk.
    form.logo = await fileToSquareDataUrl(file, 256, '#ffffff')
  } catch (err: any) {
    toast.error('Gagal!', err?.message || 'Logo tidak dapat dibaca')
  } finally {
    uploading.value = false
  }
}

function validate(): boolean {
  let ok = true
  if (normalize(form.name).length < 3) {
    errors.name = 'Nama toko minimal 3 karakter'
    ok = false
  }
  const npwp = normalizeDigits(form.npwp)
  if (npwp && !/^\d{15,16}$/.test(npwp)) {
    errors.npwp = 'NPWP harus 15 atau 16 digit angka'
    ok = false
  }
  const phone = normalizeDigits(form.phone)
  if (phone && !/^(\+62|62|0)[0-9]{8,13}$/.test(phone)) {
    errors.phone = 'Nomor tidak valid. Contoh: 081234567890 atau +6281234567890'
    ok = false
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = 'Format email tidak valid'
    ok = false
  }
  if (form.openDays.length === 0) {
    errors.days = 'Pilih minimal satu hari buka'
    ok = false
  }
  if (form.closeTime <= form.openTime) {
    errors.closeTime = 'Jam tutup harus setelah jam buka'
    ok = false
  }
  const bankNumber = normalizeDigits(form.bankNumber)
  if (bankNumber || form.bankHolder.trim()) {
    if (!/^\d{6,20}$/.test(bankNumber)) {
      errors.bankNumber = 'Nomor rekening 6–20 digit angka'
      ok = false
    }
    if (form.bankHolder.trim().length < 3) {
      errors.bankHolder = 'Isi nama pemilik rekening (minimal 3 karakter)'
      ok = false
    }
  }
  return ok
}

async function save() {
  if (!validate() || saving.value || uploading.value) return
  if (!can('settings.write')) {
    toast.error('Akses ditolak', 'Akun ini tidak punya hak mengubah info toko')
    return
  }

  saving.value = true
  try {
    // Logo baru (data URL) diunggah dulu; uploadLogo juga menyimpan logo_url.
    // Logo yang dihapus disimpan lewat patch di bawah (logo_url: '').
    if (form.logo.startsWith('data:image/')) {
      await settingsStore.uploadLogo(form.logo)
    }

    await settingsStore.updateSettings({
      store_name: normalize(form.name),
      store_subtitle: normalize(form.tagline),
      npwp: normalizeDigits(form.npwp),
      store_phone: normalizeDigits(form.phone),
      store_email: normalize(form.email),
      store_address: normalize(form.address),
      city: normalize(form.city),
      open_days: [...form.openDays],
      open_time: form.openTime,
      close_time: form.closeTime,
      bank_name: form.bankName,
      bank_number: normalizeDigits(form.bankNumber),
      bank_holder: normalize(form.bankHolder),
      show_on_receipt: form.showOnReceipt,
      ...(form.logo ? {} : { logo_url: '' }),
    })

    toast.success('Berhasil!', 'Info toko berhasil disimpan')
    form.logo = settingsStore.settings.logo_url || ''
    baseline.value = snapshot()
  } catch (e: any) {
    console.error('Error saving store info:', e)
    toast.error('Gagal!', e?.message || 'Gagal menyimpan info toko')
  } finally {
    saving.value = false
  }
}

function handleBack() {
  if (dirty.value) {
    showDiscard.value = true
    return
  }
  leave()
}

function leave() {
  showDiscard.value = false
  navigateBackTo(router, '/settings')
}

onMounted(async () => {
  if (!settingsStore.loaded) await settingsStore.fetchSettings()
  load()
})
</script>
