<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Ubah Kata Sandi" class="hidden md:block" />

    <div class="mx-auto max-w-lg pb-10">
      <!-- Header -->
      <header class="mb-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Kembali"
          @click="goBack"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] transition active:scale-95 dark:bg-slate-800 dark:text-slate-300"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div>
          <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Keamanan akun</p>
          <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Ubah Kata Sandi</h1>
        </div>
      </header>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <section class="space-y-3.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <!-- Kata sandi saat ini -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Kata Sandi Saat Ini</label>
            <div class="relative">
              <input
                v-model="form.current"
                :type="show.current ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Masukkan kata sandi saat ini"
                class="w-full rounded-xl border bg-slate-50 py-2.5 pl-3.5 pr-11 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
                :class="errors.current ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
                @input="errors.current = ''"
              />
              <button
                type="button"
                :aria-label="show.current ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                class="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                @click="show.current = !show.current"
              >
                <svg v-if="show.current" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="errors.current" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.current }}</p>
          </div>

          <div class="border-t border-slate-100 dark:border-slate-700"></div>

          <!-- Kata sandi baru -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Kata Sandi Baru</label>
            <div class="relative">
              <input
                v-model="form.next"
                :type="show.next ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Minimal 8 karakter"
                class="w-full rounded-xl border bg-slate-50 py-2.5 pl-3.5 pr-11 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
                :class="errors.next ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
                @input="errors.next = ''"
              />
              <button
                type="button"
                :aria-label="show.next ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                class="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                @click="show.next = !show.next"
              >
                <svg v-if="show.next" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="errors.next" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.next }}</p>

            <!-- Indikator kekuatan -->
            <div v-if="form.next" class="mt-2">
              <div class="flex items-center gap-2">
                <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div class="h-full rounded-full transition-all duration-200" :class="strength.bar" :style="{ width: strength.pct + '%' }" />
                </div>
                <span class="w-12 text-right text-[10px] font-bold" :class="strength.text">{{ strength.label }}</span>
              </div>
            </div>
          </div>

          <!-- Syarat -->
          <div class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
            <span v-for="r in ruleList" :key="r.key" :class="r.ok ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'">
              {{ r.ok ? '✓' : '○' }} {{ r.label }}
            </span>
          </div>

          <!-- Konfirmasi -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Konfirmasi Kata Sandi Baru</label>
            <div class="relative">
              <input
                v-model="form.confirm"
                :type="show.confirm ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Ulangi kata sandi baru"
                class="w-full rounded-xl border bg-slate-50 py-2.5 pl-3.5 pr-11 text-xs text-slate-900 outline-none focus:bg-white dark:bg-slate-900 dark:text-white"
                :class="errors.confirm ? 'border-rose-400' : 'border-slate-200 focus:border-blue-500 dark:border-slate-700'"
                @input="onConfirmInput"
              />
              <button
                type="button"
                :aria-label="show.confirm ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                class="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                @click="show.confirm = !show.confirm"
              >
                <svg v-if="show.confirm" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
                <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
            <p v-if="errors.confirm" class="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ errors.confirm }}</p>
          </div>
        </section>

        <section class="rounded-2xl bg-blue-50 p-3.5 text-[11px] leading-snug text-blue-800 dark:bg-blue-500/10 dark:text-blue-300">
          <b>Tips:</b> hindari nama usaha, tanggal lahir atau urutan angka (123456). Jangan pakai kata sandi yang sama dengan akun lain.
        </section>

        <button
          type="submit"
          :disabled="!canSubmit || saving || lockRemaining > 0"
          class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-[.99] disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
        >
          <span v-if="saving" class="flex items-center justify-center gap-2">
            <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Memeriksa…
          </span>
          <span v-else-if="lockRemaining > 0">Coba lagi dalam {{ lockRemaining }} detik</span>
          <span v-else>Ubah Kata Sandi</span>
        </button>
      </form>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackTo } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { supabase } from '@/lib/supabase'

const MAX_FAILS = 5
const LOCK_MS = 30_000

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const form = reactive({ current: '', next: '', confirm: '' })
const show = reactive({ current: false, next: false, confirm: false })
const errors = reactive({ current: '', next: '', confirm: '' })

const saving = ref(false)
const fails = ref(0)
const lockRemaining = ref(0)
let lockTimer: ReturnType<typeof setInterval> | null = null

const rules = computed(() => ({
  len: form.next.length >= 8,
  case: /[a-z]/.test(form.next) && /[A-Z]/.test(form.next),
  num: /\d/.test(form.next),
  sym: /[^A-Za-z0-9]/.test(form.next),
}))

const ruleList = computed(() => [
  { key: 'len', label: 'Minimal 8 karakter', ok: rules.value.len },
  { key: 'case', label: 'Huruf besar & kecil', ok: rules.value.case },
  { key: 'num', label: 'Mengandung angka', ok: rules.value.num },
  { key: 'sym', label: 'Simbol (disarankan)', ok: rules.value.sym },
])

const score = computed(
  () =>
    [
      form.next.length >= 8,
      form.next.length >= 12,
      rules.value.case,
      rules.value.num,
      rules.value.sym,
    ].filter(Boolean).length
)

const strength = computed(() => {
  const s = score.value
  if (s <= 2) return { label: 'Lemah', bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-400', pct: (s / 5) * 100 }
  if (s === 3) return { label: 'Cukup', bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-400', pct: (s / 5) * 100 }
  return { label: 'Kuat', bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', pct: (s / 5) * 100 }
})

const canSubmit = computed(() => !!form.current && !!form.next && !!form.confirm)

function onConfirmInput() {
  errors.confirm = ''
  if (form.confirm && form.confirm !== form.next) {
    errors.confirm = 'Konfirmasi belum sama dengan kata sandi baru'
  }
}

function startLock() {
  lockRemaining.value = Math.ceil(LOCK_MS / 1000)
  if (lockTimer) clearInterval(lockTimer)
  lockTimer = setInterval(() => {
    lockRemaining.value -= 1
    if (lockRemaining.value <= 0) {
      lockRemaining.value = 0
      if (lockTimer) clearInterval(lockTimer)
      lockTimer = null
      errors.current = ''
    }
  }, 1000)
}

function validate(): boolean {
  let ok = true
  if (!form.current) {
    errors.current = 'Masukkan kata sandi saat ini'
    ok = false
  }
  if (form.next.length < 8) {
    errors.next = 'Minimal 8 karakter'
    ok = false
  } else if (!/[A-Za-z]/.test(form.next) || !/\d/.test(form.next)) {
    errors.next = 'Harus mengandung huruf dan angka'
    ok = false
  } else if (form.next === form.current) {
    errors.next = 'Tidak boleh sama dengan kata sandi saat ini'
    ok = false
  }
  if (form.confirm !== form.next) {
    errors.confirm = 'Konfirmasi tidak sama dengan kata sandi baru'
    ok = false
  }
  return ok
}

/**
 * Verifikasi kata sandi lama.
 *
 * Supabase tidak menyediakan endpoint "cek kata sandi" terpisah, jadi kita
 * memakai `signInWithPassword` untuk email akun yang sedang login. Bila benar,
 * sesi yang sama diperbarui (tidak mengeluarkan pengguna); bila salah, error
 * `Invalid login credentials`.
 */
async function verifyCurrent(password: string): Promise<boolean> {
  const email = authStore.user?.email
  if (!email) throw new Error('Akun ini tidak memiliki email sehingga kata sandi tidak dapat diverifikasi')

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (!error) return true
  if (/invalid login credentials/i.test(error.message)) return false
  throw error
}

async function save() {
  if (lockRemaining.value > 0 || saving.value) return
  errors.current = ''
  errors.next = ''
  errors.confirm = ''
  if (!validate()) return

  saving.value = true
  try {
    const valid = await verifyCurrent(form.current)
    if (!valid) {
      fails.value += 1
      if (fails.value >= MAX_FAILS) {
        fails.value = 0
        startLock()
        errors.current = 'Terlalu banyak percobaan salah. Coba lagi 30 detik lagi'
      } else {
        errors.current = `Kata sandi saat ini salah (sisa ${MAX_FAILS - fails.value} percobaan)`
      }
      return
    }
    fails.value = 0

    const { error } = await supabase.auth.updateUser({ password: form.next })
    if (error) throw error

    form.current = ''
    form.next = ''
    form.confirm = ''
    toast.success('Berhasil!', 'Kata sandi berhasil diubah')
    router.replace('/settings')
  } catch (e: any) {
    console.error('Error changing password:', e)
    toast.error('Gagal!', e?.message || 'Gagal mengubah kata sandi')
  } finally {
    saving.value = false
  }
}

function goBack() {
  navigateBackTo(router, '/settings')
}

onBeforeUnmount(() => {
  if (lockTimer) clearInterval(lockTimer)
})
</script>
