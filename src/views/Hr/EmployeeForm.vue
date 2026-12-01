<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader :title="isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'" subtitle="Data pribadi & pekerjaan" class="mb-4" />

    <!-- Error -->
    <div v-if="errorMsg" class="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
      {{ errorMsg }}
    </div>

    <form v-if="!loading || isEdit" @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Data Pribadi -->
      <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h3 class="mb-3 text-sm font-bold text-gray-900 dark:text-white">Data Pribadi</h3>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Nama Lengkap <span class="text-red-500">*</span></label>
            <input
              v-model="form.name"
              type="text"
              required
              class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              placeholder="Nama karyawan"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">No. Telepon</label>
            <input v-model="form.phone" type="tel" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white" placeholder="08xxxx" />
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Alamat</label>
            <textarea v-model="form.address" rows="2" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white" placeholder="Alamat lengkap"></textarea>
          </div>
        </div>
      </div>

      <!-- Data Pekerjaan -->
      <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h3 class="mb-3 text-sm font-bold text-gray-900 dark:text-white">Data Pekerjaan</h3>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Jabatan <span class="text-red-500">*</span></label>
            <SelectField
              v-model="form.position"
              :options="[
                { label: '- Pilih Jabatan -', value: '' },
                { label: 'Supir', value: 'supir' },
                { label: 'Loader', value: 'loader' },
              ]"
              title="Pilih Jabatan"
              placeholder="- Pilih Jabatan -"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Status Karyawan</label>
            <SelectField
              v-model="form.status"
              :options="[
                { label: 'Aktif', value: 'aktif' },
                { label: 'Cuti', value: 'cuti' },
                { label: 'Nonaktif', value: 'nonaktif' },
                { label: 'Keluar', value: 'keluar' },
              ]"
              title="Status Karyawan"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div v-if="isEdit" >
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Tanggal Keluar</label>
            <DateField v-model="form.resign_date" title="Tanggal Keluar" button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Tipe Gaji</label>
            <SelectField
              v-model="form.salary_type"
              :options="[
                { label: 'Bulanan', value: 'bulanan' },
                { label: 'Harian', value: 'harian' },
                { label: 'Per Perjalanan', value: 'per_perjalanan' },
              ]"
              title="Pilih Tipe Gaji"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div v-if="form.salary_type === 'bulanan' || form.salary_type === 'harian'">
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
              {{ form.salary_type === 'harian' ? 'Upah per Hari' : 'Gaji Pokok per Bulan' }}
            </label>
            <CurrencyInput
              v-model="form.base_salary"
              placeholder="0"
              class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <p v-if="form.salary_type === 'harian'" class="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
              Slip gaji = upah per hari × jumlah hari hadir (absensi) dalam periode.
            </p>
          </div>
          <div v-else class="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-[11px] text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            Upah per perjalanan dihitung otomatis dari surat jalan selesai — ongkos supir (driver fee) dan
            bagi hasil bongkar muat loader. Buat slip lewat menu <b>Slip Gaji → + Slip</b>.
          </div>
          <div class="sm:col-span-2">
            <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Catatan</label>
            <textarea v-model="form.notes" rows="2" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white" placeholder="Catatan tambahan"></textarea>
          </div>
          <div class="sm:col-span-2">
            <label class="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
              <input v-model="form.is_active" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              Karyawan aktif
            </label>
          </div>
        </div>
      </div>

      <!-- Submit -->
      <div class="flex gap-3">
        <button
          type="button"
          @click="$router.back()"
          class="flex-1 rounded-xl border border-gray-300 bg-white py-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Batal
        </button>
        <button
          type="submit"
          :disabled="store.loading"
          class="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <svg v-if="store.loading" class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          {{ isEdit ? 'Simpan Perubahan' : 'Simpan Karyawan' }}
        </button>
      </div>
    </form>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { navigateBackTo } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import DateField from '@/components/common/DateField.vue'
import SelectField from '@/components/common/SelectField.vue'
import CurrencyInput from '@/components/common/CurrencyInput.vue'
import { useHrStore } from '@/stores/hr'
import type { SalaryType } from '@/types/database'

const route = useRoute()
const router = useRouter()
const store = useHrStore()

const isEdit = computed(() => !!route.params.id)
const loading = ref(false)
const errorMsg = ref('')

const form = reactive({
  name: '',
  gender: '',
  birth_place: '',
  birth_date: '',
  phone: '',
  email: '',
  address: '',
  identity_type: '',
  identity_number: '',
  position: '',
  join_date: '',
  resign_date: '',
  status: 'aktif',
  salary_type: 'bulanan' as SalaryType,
  base_salary: 0,
  bank_name: '',
  bank_account_number: '',
  bank_account_name: '',
  npwp: '',
  notes: '',
  is_active: true,
})

const loadForm = async () => {
  if (!isEdit.value) return
  loading.value = true
  try {
    const emp = await store.getEmployee(route.params.id as string)
    if (!emp) {
      errorMsg.value = 'Karyawan tidak ditemukan'
      return
    }
    form.name = emp.name || ''
    form.gender = emp.gender || ''
    form.birth_place = emp.birth_place || ''
    form.birth_date = emp.birth_date || ''
    form.phone = emp.phone || ''
    form.email = emp.email || ''
    form.address = emp.address || ''
    form.identity_type = emp.identity_type || ''
    form.identity_number = emp.identity_number || ''
    form.position = emp.position || ''
    form.join_date = emp.join_date || ''
    form.resign_date = emp.resign_date || ''
    form.status = emp.status
    form.salary_type = emp.salary_type || 'bulanan'
    form.base_salary = emp.base_salary || 0
    form.bank_name = emp.bank_name || ''
    form.bank_account_number = emp.bank_account_number || ''
    form.bank_account_name = emp.bank_account_name || ''
    form.npwp = emp.npwp || ''
    form.notes = emp.notes || ''
    form.is_active = emp.is_active
  } catch (e: any) {
    errorMsg.value = e.message
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  errorMsg.value = ''
  if (!form.name.trim()) {
    errorMsg.value = 'Nama karyawan wajib diisi'
    return
  }
  if (form.salary_type !== 'per_perjalanan' && (Number(form.base_salary) || 0) <= 0) {
    errorMsg.value =
      form.salary_type === 'harian'
        ? 'Upah per hari wajib diisi (lebih dari 0)'
        : 'Gaji pokok wajib diisi (lebih dari 0)'
    return
  }
  const payload: any = {
    name: form.name.trim(),
    gender: form.gender || null,
    birth_place: form.birth_place || null,
    birth_date: form.birth_date || null,
    phone: form.phone || null,
    email: form.email || null,
    address: form.address || null,
    identity_type: form.identity_type || null,
    identity_number: form.identity_number || null,
    position: form.position || null,
    join_date: form.join_date || null,
    resign_date: form.resign_date || null,
    status: form.status,
    salary_type: form.salary_type,
    base_salary: form.salary_type === 'per_perjalanan' ? 0 : Number(form.base_salary) || 0,
    bank_name: form.bank_name || null,
    bank_account_number: form.bank_account_number || null,
    bank_account_name: form.bank_account_name || null,
    npwp: form.npwp || null,
    notes: form.notes || null,
    is_active: form.is_active,
  }

  try {
    if (isEdit.value) {
      await store.updateEmployee(route.params.id as string, payload)
    } else {
      await store.createEmployee(payload)
    }
    navigateBackTo(router, '/hr/employees')
  } catch (e: any) {
    errorMsg.value = e.message
  }
}

onMounted(async () => {
  await loadForm()
})
</script>