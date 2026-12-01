<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Edit Profil" class="hidden md:block" />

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
          <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Akun saya</p>
          <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Edit Profil</h1>
        </div>
      </header>

      <form class="space-y-5" novalidate @submit.prevent="saveProfile">
        <!-- Avatar -->
        <section class="flex flex-col items-center gap-3 rounded-3xl bg-white p-5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="relative">
            <span class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-4xl font-extrabold text-white">
              <img v-if="form.photo" :src="form.photo" alt="Foto profil" class="h-full w-full object-cover" />
              <template v-else>{{ initial }}</template>
            </span>
            <button
              type="button"
              aria-label="Ganti foto"
              :disabled="uploading"
              class="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-600 shadow-[0_2px_10px_rgba(112,125,170,0.35)] transition active:scale-95 disabled:opacity-60 dark:bg-slate-700 dark:text-blue-400"
              @click="photoInput?.click()"
            >
              <svg v-if="uploading" class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>
          <input ref="photoInput" type="file" accept="image/*" class="hidden" @change="pickPhoto" />
          <div class="flex gap-2">
            <button
              type="button"
              class="rounded-xl bg-blue-50 px-3.5 py-2 text-[11px] font-bold text-blue-600 active:scale-95 dark:bg-blue-500/10 dark:text-blue-400"
              @click="photoInput?.click()"
            >
              Ganti Foto
            </button>
            <button
              v-if="form.photo"
              type="button"
              class="rounded-xl bg-rose-50 px-3.5 py-2 text-[11px] font-bold text-rose-600 active:scale-95 dark:bg-rose-500/10 dark:text-rose-400"
              @click="form.photo = ''"
            >
              Hapus Foto
            </button>
          </div>
          <p class="text-[10px] text-slate-400 dark:text-slate-500">JPG/PNG, maks. 8 MB · otomatis dipotong persegi &amp; diperkecil</p>
        </section>

        <!-- Data pribadi -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Data Pribadi</h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Lengkap</label>
            <input
              v-model="form.name"
              type="text"
              maxlength="40"
              autocomplete="name"
              placeholder="Nama lengkap"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.name ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="clearError('name')"
            />
            <p v-if="errors.name" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.name }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nomor Telepon / WhatsApp</label>
            <input
              :value="form.phone"
              type="tel"
              inputmode="tel"
              maxlength="16"
              autocomplete="tel"
              placeholder="Contoh: 0812 3456 7890"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.phone ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="onPhoneInput"
            />
            <p v-if="errors.phone" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.phone }}</p>
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email</label>
            <input
              v-model="form.email"
              type="email"
              inputmode="email"
              maxlength="60"
              autocomplete="email"
              autocapitalize="none"
              placeholder="nama@usaha.com"
              class="w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
              :class="errors.email ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
              @input="clearError('email')"
            />
            <p v-if="errors.email" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.email }}</p>
            <p v-else-if="emailChanged || emailPending" class="mt-1 text-[11px] leading-snug text-amber-600 dark:text-amber-400">
              Perubahan email harus dikonfirmasi lewat tautan yang dikirim ke alamat baru.
            </p>
          </div>
        </section>

        <!-- Info akun -->
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Info Akun
            <span class="ml-1 font-semibold normal-case tracking-normal text-slate-400 dark:text-slate-500">(tidak bisa diubah di sini)</span>
          </h2>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Username</label>
            <input
              :value="username"
              type="text"
              disabled
              class="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-400 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500"
            />
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Role</label>
            <input
              :value="roleLabel"
              type="text"
              disabled
              class="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-400 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500"
            />
          </div>
          <p class="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            Username dan role hanya bisa diatur oleh pemilik lewat menu Kelola Pengguna.
          </p>
        </section>

        <button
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
import { useAuthStore } from '@/stores/auth'
import { usePermission } from '@/composables/usePermission'
import { useToast } from '@/composables/useToast'
import { supabase } from '@/lib/supabase'
import { dataUrlToBlob, fileToSquareDataUrl } from '@/lib/image'
import { isWebPlatform } from '@/lib/platform'
import { ROLE_LABELS } from '@/constants/permissions'

const router = useRouter()
const authStore = useAuthStore()
const { role } = usePermission()
const toast = useToast()

const photoInput = ref<HTMLInputElement | null>(null)
const saving = ref(false)
const uploading = ref(false)
const showDiscard = ref(false)

const form = reactive({
  name: '',
  phone: '',
  email: '',
  photo: '',
})

const errors = reactive<{ name: string; phone: string; email: string }>({
  name: '',
  phone: '',
  email: '',
})

const baseline = ref({ name: '', phone: '', email: '', photo: '' })

const initial = computed(() => (form.name.trim() || form.email || 'U').charAt(0).toUpperCase())

const username = computed(() => {
  const email = authStore.user?.email || ''
  return email ? '@' + email.split('@')[0] : '-'
})

const roleLabel = computed(() => {
  if (!role.value) return 'Anggota'
  return role.value === 'owner' ? 'Pemilik Usaha' : ROLE_LABELS[role.value]
})

const emailChanged = computed(
  () => !!form.email.trim() && form.email.trim() !== baseline.value.email
)

/** Supabase menyimpan alamat baru di `new_email` sampai tautan konfirmasi diklik. */
const emailPending = computed(() => !!authStore.user?.new_email)

const dirty = computed(() => {
  const b = baseline.value
  return (
    form.name.trim() !== b.name ||
    normalizePhone(form.phone) !== b.phone ||
    form.email.trim() !== b.email ||
    form.photo !== b.photo
  )
})

function normalizePhone(v: string) {
  return v.replace(/[\s.\-]/g, '')
}

function loadProfile() {
  const meta = authStore.user?.user_metadata || {}
  form.name = (meta.full_name as string) || ''
  form.phone = (meta.phone as string) || ''
  form.email = authStore.user?.email || ''
  form.photo = (meta.avatar_url as string) || ''
  baseline.value = {
    name: form.name.trim(),
    phone: normalizePhone(form.phone),
    email: form.email.trim(),
    photo: form.photo,
  }
}

function clearError(key: keyof typeof errors) {
  errors[key] = ''
}

function onPhoneInput(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/[^0-9+\s\-]/g, '')
  form.phone = el.value
  errors.phone = ''
}

async function pickPhoto(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  if (!file.type.startsWith('image/')) {
    toast.error('Gagal!', 'File harus berupa gambar (JPG/PNG/WebP)')
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    toast.error('Gagal!', 'Ukuran foto maksimal 8 MB')
    return
  }

  uploading.value = true
  try {
    // Perkecil & potong persegi di klien → file kecil, aman untuk bucket avatars.
    form.photo = await fileToSquareDataUrl(file, 512)
  } catch (err: any) {
    toast.error('Gagal!', err?.message || 'Foto tidak dapat dibaca')
  } finally {
    uploading.value = false
  }
}

async function uploadAvatarIfNeeded(): Promise<string> {
  // Foto baru dari pemilihan file berupa data URL; foto lama sudah URL publik.
  if (!form.photo.startsWith('data:image/')) return form.photo

  const userId = authStore.user?.id
  if (!userId) throw new Error('User tidak ditemukan')

  const blob = dataUrlToBlob(form.photo)
  const path = `${userId}/avatar-${Date.now()}.jpg`
  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
  if (error) throw error

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}

function validate(): boolean {
  let ok = true
  if (form.name.trim().length < 2) {
    errors.name = 'Nama minimal 2 karakter'
    ok = false
  }
  const phone = normalizePhone(form.phone)
  if (phone && !/^(\+62|62|0)[0-9]{8,13}$/.test(phone)) {
    errors.phone = 'Nomor tidak valid. Contoh: 081234567890 atau +6281234567890'
    ok = false
  }
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = 'Format email tidak valid'
    ok = false
  }
  return ok
}

async function saveProfile() {
  if (!validate() || saving.value) return

  saving.value = true
  try {
    const avatarUrl = await uploadAvatarIfNeeded()
    const email = form.email.trim()
    const payload: Record<string, unknown> = {
      full_name: form.name.trim(),
      phone: normalizePhone(form.phone) || null,
      avatar_url: avatarUrl || null,
    }

    if (emailChanged.value) {
      // Supabase mengirim tautan konfirmasi; email baru berlaku setelah diklik.
      // Di aplikasi Android origin-nya `capacitor://localhost` yang bukan URL
      // web valid, jadi redirect hanya dikirim saat berjalan di browser.
      const redirect = isWebPlatform() ? `${window.location.origin}/settings/profile` : undefined
      const { error } = await supabase.auth.updateUser(
        { email, data: payload },
        redirect ? { emailRedirectTo: redirect } : undefined,
      )
      if (error) throw error
      toast.info('Konfirmasi email', 'Tautan konfirmasi dikirim ke alamat email baru.')
    } else {
      const { error } = await supabase.auth.updateUser({ data: payload })
      if (error) throw error
      toast.success('Berhasil!', 'Informasi profil berhasil disimpan')
    }

    // Email baru baru berlaku setelah konfirmasi; catatan pending ditampilkan
    // lewat `emailPending`, jadi baseline boleh ikut nilai form agar tombol
    // simpan kembali nonaktif.
    baseline.value = {
      name: form.name.trim(),
      phone: normalizePhone(form.phone),
      email,
      photo: avatarUrl,
    }
    form.photo = avatarUrl
  } catch (e: any) {
    console.error('Error saving profile:', e)
    toast.error('Gagal!', e?.message || 'Gagal menyimpan profil')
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

onMounted(loadProfile)
</script>
