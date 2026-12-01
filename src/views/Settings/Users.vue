<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Kelola Pengguna" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="pb-10 md:hidden">
      <header class="mb-4 flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Kembali"
            @click="goBack"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] transition active:scale-95 dark:bg-slate-800 dark:text-slate-400"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <div class="min-w-0">
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Akun &amp; hak akses</p>
            <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Kelola Pengguna</h1>
          </div>
        </div>
        <button
          type="button"
          @click="openCreateModal"
          class="flex shrink-0 items-center gap-1.5 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 active:scale-95"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Tambah
        </button>
      </header>

      <!-- Loading -->
      <div v-if="loading" class="space-y-2.5">
        <div v-for="i in 3" :key="i" class="h-[76px] animate-pulse rounded-2xl bg-white dark:bg-slate-800" />
      </div>

      <div v-else-if="loadError" class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        <p class="font-semibold">Gagal memuat data</p>
        <p class="mt-1 text-xs">{{ loadError }}</p>
        <button @click="load" class="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">
          Coba lagi
        </button>
      </div>

      <template v-else>
        <!-- Filter role -->
        <div class="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          <button
            v-for="chip in filterChips"
            :key="chip.key"
            type="button"
            @click="mobileFilter = chip.key"
            class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
            :class="mobileFilter === chip.key
              ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
              : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'"
          >
            {{ chip.label }} ({{ chip.count }})
          </button>
        </div>

        <!-- Daftar anggota -->
        <div class="space-y-2.5">
          <button
            v-for="m in filteredMembers"
            :key="m.member_id"
            type="button"
            @click="openEditSheet(m)"
            class="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[.99] dark:bg-slate-800 dark:shadow-none"
            :class="!m.is_active && 'opacity-60'"
          >
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-base font-extrabold text-white">
              {{ getInitial(m.display_name || m.email) }}
            </span>
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-bold text-slate-900 dark:text-white">
                {{ m.display_name || 'Tanpa nama' }}
              </span>
              <span class="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                {{ m.email || '-' }}
              </span>
            </span>
            <span class="flex shrink-0 flex-col items-end gap-1">
              <span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold" :class="roleBadge(m.role)">
                {{ roleLabel(m.role) }}
              </span>
              <span v-if="!m.is_active" class="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                Nonaktif
              </span>
            </span>
          </button>

          <div
            v-if="filteredMembers.length === 0"
            class="rounded-2xl bg-white p-6 text-center text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400"
          >
            Belum ada pengguna.
          </div>
        </div>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="mx-auto hidden max-w-3xl space-y-4 pb-10 md:block">
      <!-- Info -->
      <div class="rounded-2xl border border-blue-200 bg-blue-50 p-3.5 text-xs leading-relaxed text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
        Tambahkan akun karyawan langsung dari sini: isi nama, email, kata sandi, dan role.
        Akun dibuat sebagai anggota toko Anda dengan role yang dipilih — bukan pemilik toko baru.
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex items-center justify-center py-12">
        <svg class="h-8 w-8 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>

      <div v-else-if="loadError" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
        <p class="font-semibold">Gagal memuat data</p>
        <p class="mt-1 text-xs">{{ loadError }}</p>
        <button @click="load" class="mt-3 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
          Coba lagi
        </button>
      </div>

      <section
        v-else
        class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
      >
        <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div>
            <h2 class="text-sm font-semibold text-gray-900 dark:text-white">Anggota Toko</h2>
            <p class="text-[11px] text-gray-500 dark:text-gray-400">{{ members.length }} akun terdaftar</p>
          </div>
          <button
            @click="openCreateModal"
            class="flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-500 active:scale-95"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Tambah Anggota
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="border-b border-gray-200 bg-gray-50 text-[10px] uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-white/[0.02] dark:text-gray-400">
              <tr>
                <th class="px-4 py-3 font-semibold">Anggota</th>
                <th class="px-4 py-3 font-semibold">Role</th>
                <th class="px-4 py-3 font-semibold">Status</th>
                <th class="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="m in members"
                :key="m.member_id"
                class="border-b border-gray-100 last:border-0 dark:border-gray-800"
              >
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-xs font-bold text-brand-600 dark:text-brand-400">
                      {{ getInitial(m.display_name || m.email) }}
                    </div>
                    <div class="min-w-0">
                      <p class="truncate font-medium text-gray-900 dark:text-white">
                        {{ m.display_name || 'Tanpa nama' }}
                      </p>
                      <p class="truncate text-[11px] text-gray-500 dark:text-gray-400">{{ m.email || '-' }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span
                    class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase"
                    :class="roleBadge(m.role)"
                  >
                    {{ roleLabel(m.role) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <span
                    class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase"
                    :class="m.is_active
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-700/50 dark:text-gray-400'"
                  >
                    {{ m.is_active ? 'Aktif' : 'Nonaktif' }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div v-if="m.role !== 'owner'" class="flex items-center justify-end gap-2">
                    <SelectField
                      :model-value="m.role"
                      :options="roleOptions"
                      title="Ubah Role"
                      placeholder="Pilih role"
                      :disabled="savingMemberId === m.member_id"
                      button-class="flex items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-[10px] font-medium text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                      @update:model-value="(v) => changeRole(m, v)"
                    />
                    <button
                      @click="toggleActive(m)"
                      :disabled="savingMemberId === m.member_id"
                      class="rounded-lg border px-2.5 py-1.5 text-[10px] font-medium transition disabled:opacity-50"
                      :class="m.is_active
                        ? 'border-red-300 text-red-600 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10'
                        : 'border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-400 dark:hover:bg-emerald-500/10'"
                    >
                      {{ m.is_active ? 'Nonaktifkan' : 'Aktifkan' }}
                    </button>
                  </div>
                  <p v-else class="text-right text-[10px] text-gray-400 dark:text-gray-500">
                    Pemilik toko
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- ================= Sheet: Tambah Anggota ================= -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="showCreateModal"
          class="fixed inset-0 z-[10000] flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4"
          @click.self="closeCreateModal"
        >
          <div class="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-slate-800">
            <div class="flex shrink-0 items-center justify-between px-5 pb-2 pt-4">
              <div>
                <h3 class="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">Tambah Pengguna</h3>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Akun langsung aktif sebagai {{ roleLabel(createForm.role) }}
                </p>
              </div>
              <button
                type="button"
                @click="closeCreateModal"
                class="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:text-slate-900 active:scale-95 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
                aria-label="Tutup"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form class="flex min-h-0 flex-1 flex-col" @submit.prevent="createMember">
              <div class="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-4 pt-2">
                <div>
                  <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama Lengkap</label>
                  <input
                    v-model="createForm.fullName"
                    type="text"
                    maxlength="40"
                    placeholder="Contoh: Budi Santoso"
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Email <span class="text-rose-500">*</span>
                  </label>
                  <input
                    v-model="createForm.email"
                    type="email"
                    placeholder="karyawan@email.com"
                    autocapitalize="none"
                    autocomplete="off"
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                  />
                  <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                    Email ini dipakai karyawan untuk masuk.
                  </p>
                </div>
                <div>
                  <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Kata Sandi Awal <span class="text-rose-500">*</span>
                  </label>
                  <input
                    v-model="createForm.password"
                    type="password"
                    placeholder="Minimal 6 karakter"
                    autocomplete="new-password"
                    class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                  />
                  <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                    Berikan kata sandi ini kepada karyawan. Minta mereka menggantinya lewat Profil &amp; Keamanan.
                  </p>
                </div>
                <div>
                  <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Role</label>
                  <div class="space-y-2">
                    <label v-for="r in assignableRoles" :key="r" class="block cursor-pointer">
                      <input v-model="createForm.role" type="radio" name="create-role" :value="r" class="peer sr-only" />
                      <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 transition peer-checked:border-blue-600 peer-checked:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:peer-checked:border-blue-500 dark:peer-checked:bg-blue-500/10">
                        <div class="flex items-center justify-between">
                          <span class="text-xs font-bold text-slate-900 dark:text-white">{{ ROLE_LABELS[r] }}</span>
                          <span class="rounded-full px-2 py-0.5 text-[10px] font-bold" :class="roleBadge(r)">Base role</span>
                        </div>
                        <p class="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                          {{ ROLE_DESCRIPTIONS[r] }}
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              <div class="shrink-0 border-t border-slate-100 px-5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] pt-3 dark:border-slate-700">
                <button
                  type="submit"
                  :disabled="creatingMember"
                  class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50"
                >
                  {{ creatingMember ? 'Membuat...' : 'Buat Akun' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ================= Sheet: Edit Anggota ================= -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="showEditSheet && editingMember"
          class="fixed inset-0 z-[10000] flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4"
          @click.self="closeEditSheet"
        >
          <div class="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-slate-800">
            <div class="flex shrink-0 items-center justify-between px-5 pb-2 pt-4">
              <h3 class="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">Edit Pengguna</h3>
              <button
                type="button"
                @click="closeEditSheet"
                class="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:text-slate-900 active:scale-95 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
                aria-label="Tutup"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4 pt-2">
              <!-- Identitas -->
              <div class="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-slate-900/60">
                <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-base font-extrabold text-white">
                  {{ getInitial(editingMember.display_name || editingMember.email) }}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {{ editingMember.display_name || 'Tanpa nama' }}
                  </p>
                  <p class="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {{ editingMember.email || '-' }}
                  </p>
                </div>
                <span class="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold" :class="roleBadge(editingMember.role)">
                  {{ roleLabel(editingMember.role) }}
                </span>
              </div>

              <div>
                <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Role</label>
                <div v-if="editingMember.role === 'owner'" class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-snug text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  Pemilik toko — role tidak dapat diubah.
                </div>
                <div v-else class="space-y-2">
                  <label v-for="r in assignableRoles" :key="r" class="block cursor-pointer">
                    <input v-model="editRole" type="radio" name="edit-role" :value="r" class="peer sr-only" />
                    <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 transition peer-checked:border-blue-600 peer-checked:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:peer-checked:border-blue-500 dark:peer-checked:bg-blue-500/10">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-900 dark:text-white">{{ ROLE_LABELS[r] }}</span>
                        <span class="rounded-full px-2 py-0.5 text-[10px] font-bold" :class="roleBadge(r)">Base role</span>
                      </div>
                      <p class="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {{ ROLE_DESCRIPTIONS[r] }}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <div v-if="editingMember.role !== 'owner'" class="border-t border-slate-100 pt-3 dark:border-slate-700">
                <button
                  type="button"
                  @click="toggleActive(editingMember)"
                  :disabled="savingMemberId === editingMember.member_id"
                  class="w-full rounded-2xl border py-2.5 text-xs font-bold transition active:scale-95 disabled:opacity-50"
                  :class="editingMember.is_active
                    ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'"
                >
                  {{ editingMember.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Kembali' }}
                </button>
                <p v-if="!editingMember.is_active" class="mt-2 text-center text-[10px] text-slate-400 dark:text-slate-500">
                  Akun nonaktif — tidak bisa mengakses data toko
                </p>
              </div>
            </div>

            <div
              v-if="editingMember.role !== 'owner'"
              class="shrink-0 border-t border-slate-100 px-5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] pt-3 dark:border-slate-700"
            >
              <button
                type="button"
                @click="saveEdit"
                :disabled="savingMemberId === editingMember.member_id || editRole === editingMember.role"
                class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50"
              >
                {{ savingMemberId === editingMember.member_id ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import { ROLE_LABELS, ROLES, type Role } from '@/constants/permissions'
import { storeUsersService, type StoreMember } from '@/services/storeUsers'

const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()

const members = ref<StoreMember[]>([])
const loading = ref(true)
const loadError = ref('')
const savingMemberId = ref<string | null>(null)

/** Role yang boleh diberikan admin (owner tidak bisa dibuat dari sini). */
const assignableRoles = ['admin', 'kasir', 'gudang', 'keuangan'] as const

const roleOptions = assignableRoles.map((r) => ({ label: ROLE_LABELS[r], value: r }))

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  owner: 'Akses penuh: semua modul, laporan, pengaturan & pengguna.',
  admin: 'Kelola penjualan, keuangan, laporan & pengguna.',
  kasir: 'Buat penjualan, terima pembayaran & catat kas harian.',
  gudang: 'Kelola stok, pembelian & pengiriman barang.',
  keuangan: 'Kelola keuangan, laporan & tagihan pelanggan.',
}

// ---- Filter mobile ----
const mobileFilter = ref<'semua' | Role>('semua')

const filterChips = computed(() => {
  const counts: Record<string, number> = { semua: members.value.length }
  for (const r of ROLES) counts[r] = 0
  for (const m of members.value) counts[m.role] = (counts[m.role] ?? 0) + 1

  const chips: { key: 'semua' | Role; label: string; count: number }[] = [
    { key: 'semua', label: 'Semua', count: counts.semua },
  ]
  for (const r of ROLES) {
    if (counts[r] > 0) chips.push({ key: r, label: ROLE_LABELS[r], count: counts[r] })
  }
  return chips
})

const filteredMembers = computed(() =>
  mobileFilter.value === 'semua'
    ? members.value
    : members.value.filter((m) => m.role === mobileFilter.value),
)

watch(members, () => {
  if (
    mobileFilter.value !== 'semua' &&
    !members.value.some((m) => m.role === mobileFilter.value)
  ) {
    mobileFilter.value = 'semua'
  }
})

// ---- Tambah anggota ----
const showCreateModal = ref(false)
const creatingMember = ref(false)
const createForm = reactive({
  fullName: '',
  email: '',
  role: 'kasir' as string,
  password: '',
})

// ---- Edit anggota (mobile sheet) ----
const showEditSheet = ref(false)
const editingMember = ref<StoreMember | null>(null)
const editRole = ref<string>('kasir')

function getInitial(value: string | null | undefined): string {
  return (value || '?').trim().charAt(0).toUpperCase() || '?'
}

function roleLabel(role: string): string {
  return ROLE_LABELS[role as Role] ?? role
}

function roleBadge(role: string): string {
  switch (role) {
    case 'owner': return 'bg-violet-50 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
    case 'admin': return 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
    case 'kasir': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
    case 'gudang': return 'bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300'
    case 'keuangan': return 'bg-cyan-50 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300'
    default: return 'bg-gray-100 text-gray-500 dark:bg-gray-700/50 dark:text-gray-400'
  }
}

function goBack(): void {
  navigateBackOr(router, '/settings')
}

async function load(): Promise<void> {
  loading.value = true
  loadError.value = ''
  try {
    members.value = await storeUsersService.listMembers()
  } catch (e: any) {
    loadError.value = e?.message || 'Tidak dapat memuat data pengguna'
  } finally {
    loading.value = false
  }
}

function openCreateModal(): void {
  createForm.fullName = ''
  createForm.email = ''
  createForm.role = 'kasir'
  createForm.password = ''
  showCreateModal.value = true
}

function closeCreateModal(): void {
  if (creatingMember.value) return
  showCreateModal.value = false
}

function openEditSheet(m: StoreMember): void {
  editingMember.value = m
  editRole.value = m.role
  showEditSheet.value = true
}

function closeEditSheet(): void {
  if (savingMemberId.value) return
  showEditSheet.value = false
  editingMember.value = null
}

async function createMember(): Promise<void> {
  const email = createForm.email.trim()
  if (!email) {
    toast.warning('Email wajib', 'Isi email untuk akun karyawan.')
    return
  }
  if (createForm.password.length < 6) {
    toast.warning('Kata sandi terlalu pendek', 'Minimal 6 karakter.')
    return
  }
  creatingMember.value = true
  try {
    const result = await storeUsersService.createMemberAccount({
      role: createForm.role,
      email,
      password: createForm.password,
      fullName: createForm.fullName,
    })
    showCreateModal.value = false
    toast.success(
      'Akun dibuat',
      `${result.email} sekarang bisa masuk sebagai ${roleLabel(result.role)}.`,
    )
    await load()
  } catch (e: any) {
    toast.error('Gagal membuat akun', e?.message || 'Terjadi kesalahan')
  } finally {
    creatingMember.value = false
  }
}

async function changeRole(m: StoreMember, value: string | number | boolean | null): Promise<boolean> {
  const next = String(value)
  if (!next || next === m.role) return false
  savingMemberId.value = m.member_id
  try {
    await storeUsersService.updateMember(m.member_id, { role: next })
    m.role = next
    toast.success('Role diperbarui', `${m.display_name || m.email} sekarang ${roleLabel(next)}.`)
    return true
  } catch (e: any) {
    toast.error('Gagal mengubah role', e?.message || 'Terjadi kesalahan')
    await load()
    return false
  } finally {
    savingMemberId.value = null
  }
}

async function saveEdit(): Promise<void> {
  const m = editingMember.value
  if (!m || m.role === 'owner') return
  const ok = await changeRole(m, editRole.value)
  if (ok) closeEditSheet()
}

async function toggleActive(m: StoreMember): Promise<void> {
  const nextActive = !m.is_active
  const ok = await confirm({
    title: nextActive ? 'Aktifkan Anggota' : 'Nonaktifkan Anggota',
    message: nextActive
      ? `${m.display_name || m.email} akan bisa mengakses data toko lagi. Lanjutkan?`
      : `${m.display_name || m.email} akan langsung kehilangan akses ke data toko. Lanjutkan?`,
    confirmText: nextActive ? 'Aktifkan' : 'Nonaktifkan',
    cancelText: 'Batal',
    variant: nextActive ? 'primary' : 'danger',
  })
  if (!ok) return
  savingMemberId.value = m.member_id
  try {
    await storeUsersService.updateMember(m.member_id, { isActive: nextActive })
    m.is_active = nextActive
    toast.success(
      nextActive ? 'Anggota diaktifkan' : 'Anggota dinonaktifkan',
      `${m.display_name || m.email} ${nextActive ? 'kembali' : 'tidak lagi'} memiliki akses.`,
    )
  } catch (e: any) {
    toast.error('Gagal mengubah status', e?.message || 'Terjadi kesalahan')
    await load()
  } finally {
    savingMemberId.value = null
  }
}

onMounted(load)
</script>
