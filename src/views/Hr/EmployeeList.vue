<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Daftar Karyawan" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Karyawan" :subtitle="`${employeeStats.total} karyawan · ${employeeStats.aktif} aktif`">
      <template #actions>
        <button
          v-can="'hr.write'"
          @click="$router.push('/hr/employees/add')"
          class="shrink-0 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
        >
          + Tambah
        </button>
      </template>
    </MobileScreenHeader>

    <!-- Tab navigasi HR (mobile) -->
    <div class="mb-3 mt-4">
      <HrTabs active="employees" />
    </div>

    <!-- Mobile: Ringkasan karyawan -->
    <section class="mt-4 rounded-3xl bg-blue-600 p-4 text-white shadow-md md:hidden">
      <div class="flex items-center justify-between">
        <p class="text-[11px] font-medium text-blue-100">Total karyawan</p>
        <span class="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">{{ employeeStats.total }} orang</span>
      </div>
      <p class="mt-2 text-2xl font-extrabold leading-none tracking-tight">{{ employeeStats.aktif }} aktif</p>
      <div class="mt-4 grid grid-cols-2 gap-1.5 text-[11px]">
        <div class="rounded-2xl bg-white/15 px-2.5 py-2">
          <p class="text-blue-100">Cuti</p>
          <p class="mt-0.5 font-extrabold">{{ employeeStats.cuti }}</p>
        </div>
        <div class="rounded-2xl bg-white/15 px-2.5 py-2">
          <p class="text-blue-100">Nonaktif / keluar</p>
          <p class="mt-0.5 font-extrabold">{{ employeeStats.inactive }}</p>
        </div>
      </div>
    </section>

    <!-- Search + Filter Desktop -->
    <div class="mb-4 hidden flex-wrap items-center gap-3 md:flex">
      <div class="relative flex-1 max-w-xs">
        <svg class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama atau kode..."
          class="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-500"
        />
      </div>
      <SelectField
        v-model="filterPosition"
        :options="[
          { label: 'Semua Jabatan', value: '' },
          { label: 'Supir', value: 'supir' },
          { label: 'Loader', value: 'loader' },
        ]"
        title="Pilih Jabatan"
        placeholder="Semua Jabatan"
        button-class="flex items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
      />
      <SelectField
        v-model="filterStatus"
        :options="[
          { label: 'Semua Status', value: '' },
          { label: 'Aktif', value: 'aktif' },
          { label: 'Cuti', value: 'cuti' },
          { label: 'Nonaktif', value: 'nonaktif' },
          { label: 'Keluar', value: 'keluar' },
        ]"
        title="Pilih Status"
        placeholder="Semua Status"
        button-class="flex items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
      />
      <button
        v-can="'hr.write'"
        @click="openAddPage"
        class="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Tambah Karyawan
      </button>
    </div>

    <!-- Mobile Search + Filter -->
    <div class="mt-4 space-y-2.5 md:hidden">
      <div class="flex items-center gap-2">
        <div class="relative min-w-0 flex-1">
          <svg
            class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Cari nama atau kode karyawan"
            class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <button
          @click="showMobileFilter = !showMobileFilter"
          class="relative shrink-0 rounded-2xl border px-3.5 py-[11px] text-xs font-bold transition active:scale-95"
          :class="showMobileFilter || activeFilterCount > 0
            ? 'border-blue-600 bg-blue-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'"
        >
          Filter
          <span
            v-if="activeFilterCount > 0"
            class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
          >
            {{ activeFilterCount }}
          </span>
        </button>
      </div>

      <transition
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div v-if="showMobileFilter" class="space-y-2 rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <SelectField
            v-model="filterPosition"
            :options="[
              { label: 'Semua Jabatan', value: '' },
              { label: 'Supir', value: 'supir' },
              { label: 'Loader', value: 'loader' },
            ]"
            title="Pilih Jabatan"
            placeholder="Semua Jabatan"
            button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          />
          <SelectField
            v-model="filterStatus"
            :options="[
              { label: 'Semua Status', value: '' },
              { label: 'Aktif', value: 'aktif' },
              { label: 'Cuti', value: 'cuti' },
              { label: 'Nonaktif', value: 'nonaktif' },
              { label: 'Keluar', value: 'keluar' },
            ]"
            title="Pilih Status"
            placeholder="Semua Status"
            button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          />
        </div>
      </transition>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredEmployees.length === 0" class="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 md:hidden dark:border-slate-600 dark:bg-slate-800">
      <p>Belum ada karyawan.</p>
      <button
        v-can="'hr.write'"
        @click="openAddPage"
        class="mt-3 rounded-full bg-blue-600 px-3.5 py-1.5 text-[11px] font-bold text-white"
      >
        Tambah karyawan pertama
      </button>
    </div>

    <!-- Empty State Desktop -->
    <div v-else-if="filteredEmployees.length === 0" class="hidden py-20 text-center md:block">
      <svg class="mx-auto mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <p class="mb-1 text-sm font-medium text-gray-500 dark:text-gray-400">Tidak ada karyawan ditemukan</p>
      <p class="mb-4 text-xs text-gray-400 dark:text-gray-500">Coba ubah filter atau tambah karyawan baru</p>
      <button
        v-can="'hr.write'"
        @click="openAddPage"
        class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
      >
        + Tambah Karyawan
      </button>
    </div>

    <!-- Desktop Table -->
    <div v-else class="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 md:block">
      <table class="w-full text-left text-xs">
        <thead>
          <tr class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Kode</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Nama</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Jabatan</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">No. Telepon</th>
            <th class="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">Status</th>
            <th class="px-4 py-3 text-right font-semibold text-gray-700 dark:text-gray-300">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="emp in filteredEmployees"
            :key="emp.id"
            @click="router.push(`/hr/employees/${emp.id}`)"
            class="cursor-pointer border-b border-gray-100 transition hover:bg-blue-50/50 dark:border-gray-800 dark:hover:bg-blue-500/5"
          >
            <td class="px-4 py-3 font-mono text-[10px] text-gray-500 dark:text-gray-400">{{ emp.employee_code || '-' }}</td>
            <td class="px-4 py-3 font-medium text-gray-900 dark:text-white">{{ emp.name }}</td>
            <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
              <span v-if="emp.position" class="capitalize">{{ emp.position }}</span>
              <span v-else>-</span>
            </td>
            <td class="px-4 py-3 text-gray-600 dark:text-gray-400">{{ emp.phone || '-' }}</td>
            <td class="px-4 py-3">
              <span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getStatusBadge(emp.status)">
                {{ emp.status }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                @click.stop="router.push(`/hr/employees/edit/${emp.id}`)"
                class="rounded-lg border border-gray-300 px-2.5 py-1 text-[9px] font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                Edit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile Card Grid -->
    <div v-if="filteredEmployees.length > 0" class="mt-2.5 space-y-2.5 md:hidden">
      <div
        v-for="emp in filteredEmployees"
        :key="emp.id"
        @click="router.push(`/hr/employees/${emp.id}`)"
        class="flex cursor-pointer items-center gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none"
      >
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-extrabold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          {{ getInitial(emp.name) }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ emp.name }}</p>
          <p class="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
            {{ emp.employee_code || 'Tanpa kode' }}
            <template v-if="emp.position"> · {{ emp.position }}</template>
            <template v-if="emp.phone"> · {{ emp.phone }}</template>
          </p>
        </div>
        <span
          class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold capitalize"
          :class="getStatusBadge(emp.status)"
        >
          {{ emp.status }}
        </span>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import SelectField from '@/components/common/SelectField.vue'
import HrTabs from '@/components/hr/HrTabs.vue'
import { useHrStore } from '@/stores/hr'

const router = useRouter()
const store = useHrStore()

const loading = computed(() => store.loading)

const searchQuery = ref('')
const filterPosition = ref('')
const filterStatus = ref('')
const showMobileFilter = ref(false)

const activeFilterCount = computed(() => {
  let count = 0
  if (searchQuery.value) count++
  if (filterPosition.value) count++
  if (filterStatus.value) count++
  return count
})

const filteredEmployees = computed(() => {
  let list = store.employees
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter((e) => e.name.toLowerCase().includes(q) || (e.employee_code || '').toLowerCase().includes(q))
  }
  if (filterPosition.value) {
    list = list.filter((e) => e.position === filterPosition.value)
  }
  if (filterStatus.value) {
    list = list.filter((e) => e.status === filterStatus.value)
  }
  return list
})

const employeeStats = computed(() => {
  const list = store.employees
  const aktif = list.filter((e) => e.status === 'aktif').length
  const cuti = list.filter((e) => e.status === 'cuti').length
  return { total: list.length, aktif, cuti, inactive: list.length - aktif - cuti }
})

const getInitial = (name: string) => (name || '?').charAt(0).toUpperCase()

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'aktif': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    case 'cuti': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'nonaktif': return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
    case 'keluar': return 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
    default: return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  }
}

const openAddPage = () => router.push('/hr/employees/add')

onMounted(async () => {
  await store.fetchEmployees()
})
</script>