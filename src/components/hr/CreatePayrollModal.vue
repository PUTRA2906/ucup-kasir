<template>
  <transition
    enter-active-class="transition-all duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-all duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" @click.self="$emit('close')">
      <div class="flex max-h-[92vh] w-full max-w-lg flex-col rounded-t-2xl bg-white shadow-xl dark:bg-gray-900 sm:rounded-2xl">
        <!-- Header -->
        <div class="border-b border-gray-200 p-4 dark:border-gray-700">
          <h3 class="text-sm font-bold text-gray-900 dark:text-white">Buat Slip Gaji</h3>
          <p class="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
            Gaji dihitung otomatis sesuai tipe gaji karyawan.
          </p>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto p-4">
          <div class="space-y-3">
            <!-- Pilih Karyawan -->
            <div>
              <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                Karyawan <span class="text-red-500">*</span>
              </label>
              <SelectField
                v-model="employeeId"
                :options="employeeOptions"
                @update:modelValue="handleEmployeeChange"
                title="Pilih Karyawan"
                placeholder="-- Pilih Karyawan --"
                searchable
                search-placeholder="Cari karyawan..."
                button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <template v-if="employeeId">
              <!-- Tipe gaji -->
              <div class="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800">
                <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase" :class="salaryTypeBadge">
                  {{ salaryTypeLabel }}
                </span>
                <span class="text-[11px] text-slate-500 dark:text-slate-400">
                  {{ salaryTypeHint }}
                </span>
              </div>

              <!-- ============ BULANAN / HARIAN ============ -->
              <template v-if="salaryType !== 'per_perjalanan'">
                <div>
                  <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Periode Gaji</label>
                  <DateRangeField
                    v-model:start="periodStart"
                    v-model:end="periodEnd"
                    title="Periode Gaji"
                    placeholder="Pilih periode"
                    button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <template v-if="salaryType === 'harian'">
                  <div>
                    <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Jumlah Hari Kerja</label>
                    <div class="flex items-center gap-2">
                      <input
                        v-model="workDaysInput"
                        type="text"
                        inputmode="numeric"
                        class="w-24 rounded-xl border border-gray-300 bg-white px-3 py-2 text-center text-xs font-bold text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                      />
                      <span class="text-[11px] text-gray-500 dark:text-gray-400">
                        hari × {{ formatCurrency(hourlyRate) }}
                      </span>
                    </div>
                    <p class="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                      Otomatis diisi dari absensi "hadir". Bisa diubah manual.
                      <button
                        type="button"
                        class="font-semibold text-blue-600 dark:text-blue-400"
                        @click="loadAttendanceDays"
                      >
                        Hitung ulang dari absensi
                      </button>
                    </p>
                  </div>
                </template>
              </template>

              <!-- ============ PER PERJALANAN ============ -->
              <template v-else>
                <div>
                  <div class="mb-1.5 flex items-center justify-between">
                    <label class="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Pengiriman Belum Dibayar
                    </label>
                    <button
                      v-if="payableDeliveries.length > 0"
                      type="button"
                      class="text-[11px] font-semibold text-blue-600 active:scale-95 dark:text-blue-400"
                      @click="toggleAll"
                    >
                      {{ allSelected ? 'Batal semua' : 'Pilih semua' }}
                    </button>
                  </div>

                  <div v-if="loadingDeliveries" class="flex items-center justify-center rounded-xl border border-gray-200 py-8 dark:border-gray-700">
                    <div class="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                  </div>

                  <div v-else-if="payableDeliveries.length === 0" class="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-xs text-gray-400 dark:border-gray-600">
                    Tidak ada pengiriman selesai yang belum dibayar untuk karyawan ini.
                  </div>

                  <div v-else class="space-y-1.5">
                    <button
                      v-for="d in payableDeliveries"
                      :key="d.delivery_order_id"
                      type="button"
                      class="flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition active:scale-[.99]"
                      :class="
                        selected.includes(d.delivery_order_id)
                          ? 'border-blue-500 bg-blue-50 dark:border-blue-500/60 dark:bg-blue-500/10'
                          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                      "
                      @click="toggle(d.delivery_order_id)"
                    >
                      <span
                        class="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border"
                        :class="
                          selected.includes(d.delivery_order_id)
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900'
                        "
                      >
                        <svg v-if="selected.includes(d.delivery_order_id)" class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span class="min-w-0 flex-1">
                        <span class="flex items-center justify-between gap-2">
                          <span class="truncate text-[11px] font-bold text-slate-900 dark:text-white">{{ d.do_number }}</span>
                          <span class="flex-shrink-0 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">{{ formatCurrency(d.amount) }}</span>
                        </span>
                        <span class="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                          <span>{{ formatDate(d.do_date) }}</span>
                          <span class="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">{{ d.roles }}</span>
                        </span>
                        <span class="mt-0.5 block truncate text-[10px] text-slate-400 dark:text-slate-500">{{ d.description }}</span>
                      </span>
                    </button>
                  </div>
                </div>
              </template>

              <!-- Ringkasan perhitungan -->
              <div v-if="canPreview" class="space-y-1 rounded-xl border border-blue-200 bg-blue-50 p-3 text-[11px] dark:border-blue-500/30 dark:bg-blue-500/10">
                <div v-if="salaryType === 'harian'" class="flex items-center justify-between text-gray-700 dark:text-gray-300">
                  <span>{{ workDays }} hari × {{ formatCurrency(hourlyRate) }}</span>
                  <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(grossPay) }}</span>
                </div>
                <div v-else-if="salaryType === 'bulanan'" class="flex items-center justify-between text-gray-700 dark:text-gray-300">
                  <span>Gaji pokok</span>
                  <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(grossPay) }}</span>
                </div>
                <div v-else class="flex items-center justify-between text-gray-700 dark:text-gray-300">
                  <span>{{ selected.length }} perjalanan dipilih</span>
                  <span class="font-bold text-gray-900 dark:text-white">{{ formatCurrency(grossPay) }}</span>
                </div>
                <div class="flex items-center justify-between border-t border-blue-200 pt-1.5 dark:border-blue-400/30">
                  <span class="text-gray-700 dark:text-gray-300">Periode</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ formatDate(effectivePeriodStart) }} – {{ formatDate(effectivePeriodEnd) }}</span>
                </div>
              </div>

              <!-- Kasbon -->
              <div v-if="activeLoans.length > 0" class="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
                <div class="flex items-center justify-between text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                  <span>Kasbon Aktif</span>
                  <span>Sisa {{ formatCurrency(totalKasbon) }}</span>
                </div>
              </div>

              <div>
                <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Potongan Kasbon</label>
                <CurrencyInput
                  v-model="kasbonDeduction"
                  placeholder="0"
                  class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                />
                <p v-if="totalKasbon > 0" class="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                  Maksimal: {{ formatCurrency(totalKasbon) }}
                </p>
              </div>

              <!-- Auto jurnal -->
              <label class="flex cursor-pointer items-start gap-2.5 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                <input v-model="autoJournal" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span class="min-w-0">
                  <span class="block text-[11px] font-semibold text-gray-800 dark:text-gray-200">Posting jurnal otomatis</span>
                  <span class="block text-[10px] text-gray-500 dark:text-gray-400">
                    Jurnal beban (Beban Gaji / Hutang Gaji) + jurnal pembayaran (Hutang Gaji / Kas). Slip langsung berstatus Dibayar.
                  </span>
                </span>
              </label>

              <!-- Total bersih -->
              <div v-if="canPreview" class="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 dark:bg-slate-700">
                <span class="text-[11px] font-bold text-slate-200">Gaji Bersih</span>
                <span class="text-base font-extrabold text-white">{{ formatCurrency(netTotal) }}</span>
              </div>
            </template>
          </div>
        </div>

        <!-- Footer -->
        <div class="border-t border-gray-200 p-4 dark:border-gray-700">
          <div class="flex gap-3">
            <button
              type="button"
              @click="$emit('close')"
              class="flex-1 rounded-xl border border-gray-300 bg-white py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Batal
            </button>
            <button
              type="button"
              @click="handleSubmit"
              :disabled="!canSubmit || submitting"
              class="flex-[2] rounded-xl bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {{ submitting ? 'Memproses...' : 'Buat Slip' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useHrStore } from '@/stores/hr'
import { useToast } from '@/composables/useToast'
import SelectField from '@/components/common/SelectField.vue'
import CurrencyInput from '@/components/common/CurrencyInput.vue'
import DateRangeField from '@/components/common/DateRangeField.vue'
import { localDateStr } from '@/utils/date'
import type { PayableDelivery, SalaryType } from '@/types/database'

const emit = defineEmits<{
  close: []
  created: []
}>()

const toast = useToast()
const store = useHrStore()

const employeeId = ref('')
const payableDeliveries = ref<PayableDelivery[]>([])
const selected = ref<string[]>([])
const kasbonDeduction = ref(0)
const autoJournal = ref(true)
const loadingDeliveries = ref(false)
const submitting = ref(false)

// Periode default: bulan berjalan (awal s/d akhir bulan)
const monthStart = () => {
  const d = new Date()
  return localDateStr(new Date(d.getFullYear(), d.getMonth(), 1))
}
const monthEnd = () => {
  const d = new Date()
  return localDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))
}

const periodStart = ref(monthStart())
const periodEnd = ref(monthEnd())
const workDaysInput = ref('')

const activeEmployees = computed(() =>
  store.employees.filter((e) => e.is_active && e.status === 'aktif')
)

const employeeOptions = computed(() =>
  activeEmployees.value.map((e) => ({
    label: `${e.name} · ${salaryTypeLabelOf(e.salary_type)}`,
    value: e.id,
  }))
)

const selectedEmployee = computed(() =>
  activeEmployees.value.find((e) => e.id === employeeId.value) || null
)

const salaryType = computed<SalaryType>(() => selectedEmployee.value?.salary_type || 'bulanan')

const salaryTypeLabelOf = (t?: string) => {
  switch (t) {
    case 'harian': return 'Harian'
    case 'per_perjalanan': return 'Per Perjalanan'
    case 'mingguan': return 'Mingguan'
    default: return 'Bulanan'
  }
}

const salaryTypeLabel = computed(() => salaryTypeLabelOf(salaryType.value))

const salaryTypeHint = computed(() => {
  switch (salaryType.value) {
    case 'harian':
      return 'Upah harian × jumlah hari kerja'
    case 'per_perjalanan':
      return 'Dihitung dari surat jalan selesai'
    default:
      return 'Gaji pokok per periode'
  }
})

const salaryTypeBadge = computed(() => {
  switch (salaryType.value) {
    case 'harian':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'per_perjalanan':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    default:
      return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
  }
})

const hourlyRate = computed(() => Number(selectedEmployee.value?.base_salary || 0))

const workDays = computed(() => {
  const n = parseInt(workDaysInput.value.replace(/\D/g, ''), 10)
  return isNaN(n) || n < 0 ? 0 : n
})

const activeLoans = computed(() =>
  store.employeeLoans.filter(
    (l) => l.employee_id === employeeId.value && l.status === 'active' && l.remaining_amount > 0
  )
)

const totalKasbon = computed(() =>
  activeLoans.value.reduce((sum, l) => sum + l.remaining_amount, 0)
)

const selectedRows = computed(() =>
  payableDeliveries.value.filter((d) => selected.value.includes(d.delivery_order_id))
)

const selectedTotal = computed(() =>
  selectedRows.value.reduce((sum, d) => sum + Number(d.amount || 0), 0)
)

const grossPay = computed(() => {
  if (salaryType.value === 'harian') return hourlyRate.value * workDays.value
  if (salaryType.value === 'per_perjalanan') return selectedTotal.value
  return Number(selectedEmployee.value?.base_salary || 0)
})

const netTotal = computed(() =>
  Math.max(0, grossPay.value - (kasbonDeduction.value || 0))
)

// Untuk per_perjalanan, periode mengikuti tanggal DO terpilih.
const effectivePeriodStart = computed(() => {
  if (salaryType.value !== 'per_perjalanan') return periodStart.value
  const dates = selectedRows.value.map((d) => d.do_date).sort()
  return dates[0] || ''
})
const effectivePeriodEnd = computed(() => {
  if (salaryType.value !== 'per_perjalanan') return periodEnd.value
  const dates = selectedRows.value.map((d) => d.do_date).sort()
  return dates[dates.length - 1] || ''
})

const allSelected = computed(
  () => payableDeliveries.value.length > 0 && selected.value.length === payableDeliveries.value.length
)

const canPreview = computed(() => {
  if (!employeeId.value) return false
  if (salaryType.value === 'per_perjalanan') return selected.value.length > 0
  if (salaryType.value === 'harian') return workDays.value > 0 && !!periodStart.value && !!periodEnd.value
  return !!periodStart.value && !!periodEnd.value
})

const canSubmit = computed(() => canPreview.value && netTotal.value > 0 && !submitting.value)

const toggle = (id: string) => {
  const idx = selected.value.indexOf(id)
  if (idx >= 0) selected.value.splice(idx, 1)
  else selected.value.push(id)
}

const toggleAll = () => {
  if (allSelected.value) selected.value = []
  else selected.value = payableDeliveries.value.map((d) => d.delivery_order_id)
}

const loadAttendanceDays = async () => {
  if (!employeeId.value || !periodStart.value || !periodEnd.value) return
  try {
    const days = await store.countPresentDays(employeeId.value, periodStart.value, periodEnd.value)
    workDaysInput.value = String(days)
    if (days === 0) {
      toast.info('Info', 'Belum ada absensi "hadir" pada periode ini. Isi jumlah hari manual.')
    }
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal menghitung hari absensi')
  }
}

const handleEmployeeChange = async () => {
  selected.value = []
  kasbonDeduction.value = 0
  payableDeliveries.value = []
  workDaysInput.value = ''
  if (!employeeId.value) return

  if (salaryType.value === 'per_perjalanan') {
    loadingDeliveries.value = true
    try {
      payableDeliveries.value = await store.getPayableDeliveries(employeeId.value)
    } catch (e: any) {
      toast.error('Gagal!', e?.message || 'Gagal memuat pengiriman')
    } finally {
      loadingDeliveries.value = false
    }
  } else if (salaryType.value === 'harian') {
    await loadAttendanceDays()
  }
}

const handleSubmit = async () => {
  if (!canSubmit.value) return
  submitting.value = true
  try {
    if (salaryType.value === 'per_perjalanan') {
      await store.generatePayrollFromDeliveries(
        employeeId.value,
        selected.value,
        kasbonDeduction.value,
        autoJournal.value
      )
    } else {
      await store.generatePayroll(
        employeeId.value,
        periodStart.value,
        periodEnd.value,
        kasbonDeduction.value,
        salaryType.value === 'harian' ? workDays.value : null,
        autoJournal.value
      )
    }
    emit('created')
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal membuat slip gaji')
  } finally {
    submitting.value = false
  }
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v || 0)

const formatDate = (d: string) => {
  if (!d) return '-'
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

onMounted(async () => {
  if (store.employees.length === 0) await store.fetchEmployees()
  if (store.employeeLoans.length === 0) await store.fetchEmployeeLoans()
})
</script>
