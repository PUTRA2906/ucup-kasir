<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Pengaturan Pengiriman" class="hidden md:block" />

    <MobileScreenHeader title="Pengaturan Pengiriman" subtitle="Kendaraan, tarif & tim" back-to="/shipping/deliveries" />

    <div class="mt-4 space-y-4 pb-10 md:mt-0">
      <!-- Tab bar -->
      <div class="-mx-1 overflow-x-auto px-1 pb-1">
        <div class="flex min-w-max gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            v-for="t in tabs"
            :key="t.key"
            type="button"
            @click="activeTab = t.key"
            class="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
            :class="activeTab === t.key
              ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'"
          >
            {{ t.label }}
          </button>
        </div>
      </div>

      <!-- ============================================================ -->
      <!-- TAB: KENDARAAN                                               -->
      <!-- ============================================================ -->
      <section v-if="activeTab === 'vehicles'" class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Daftar Kendaraan</h2>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Armada yang bisa dipilih di surat jalan.</p>
          </div>
          <button
            v-can="'shipping.write'"
            type="button"
            @click="openVehicleForm()"
            class="flex shrink-0 items-center rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          >
            + Tambah
          </button>
        </div>

        <div v-if="shipping.loading && shipping.vehicles.length === 0" class="flex items-center justify-center py-16">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        </div>

        <div v-else-if="shipping.vehicles.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800">
          Belum ada kendaraan. Tambahkan armada pertama Anda.
        </div>

        <div v-else class="space-y-2.5">
          <div
            v-for="v in shipping.vehicles"
            :key="v.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ v.plate_number }}</p>
                <p class="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {{ v.vehicle_type }}{{ v.brand ? ' · ' + v.brand : '' }}{{ v.capacity_kg ? ' · ' + formatNumber(v.capacity_kg) + ' kg' : '' }}
                </p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-1">
                <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold" :class="getStatusBadge(v.status)">{{ statusLabel(v.status) }}</span>
                <span v-if="!v.is_active" class="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-400">Nonaktif</span>
              </div>
            </div>
            <div class="mt-2 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-700">
              <button
                v-can="'shipping.write'"
                type="button"
                @click="openVehicleForm(v)"
                class="rounded-xl bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-600 active:scale-95 dark:bg-blue-500/15 dark:text-blue-400"
              >
                Edit
              </button>
              <button
                v-can="'shipping.write'"
                type="button"
                @click="removeVehicle(v)"
                class="rounded-2xl border border-rose-200 px-3 py-1.5 text-[11px] font-bold text-rose-600 active:scale-95 dark:border-rose-500/30 dark:text-rose-400"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ============================================================ -->
      <!-- TAB: TIPE KENDARAAN                                          -->
      <!-- ============================================================ -->
      <section v-else-if="activeTab === 'types'" class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Tipe Kendaraan</h2>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Pilihan tipe pada form kendaraan.</p>
          </div>
          <button
            v-can="'shipping.write'"
            type="button"
            @click="openTypeForm()"
            class="flex shrink-0 items-center rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          >
            + Tambah
          </button>
        </div>

        <div v-if="shipping.vehicleTypes.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800">
          Belum ada tipe kendaraan.
        </div>

        <div v-else class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700 dark:bg-slate-800 dark:shadow-none">
          <div v-for="t in shipping.vehicleTypes" :key="t.id" class="flex items-center gap-2 p-3.5">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-bold text-slate-900 dark:text-white">{{ t.name }}</p>
              <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {{ vehiclesUsingType(t.name) }} kendaraan
                <span v-if="!t.is_active" class="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-400">Nonaktif</span>
              </p>
            </div>
            <button
              v-can="'shipping.write'"
              type="button"
              @click="openTypeForm(t)"
              class="shrink-0 rounded-xl bg-blue-50 px-3 py-1.5 font-bold text-blue-600 transition active:scale-95 dark:bg-blue-500/15 dark:text-blue-400"
            >
              Edit
            </button>
            <button
              v-can="'shipping.write'"
              type="button"
              :disabled="vehiclesUsingType(t.name) > 0"
              @click="removeType(t)"
              class="shrink-0 rounded-xl bg-rose-50 px-3 py-1.5 font-bold text-rose-600 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-rose-500/15 dark:text-rose-400"
            >
              Hapus
            </button>
          </div>
        </div>
      </section>

      <!-- ============================================================ -->
      <!-- TAB: TARIF UPAH                                              -->
      <!-- ============================================================ -->
      <section v-else-if="activeTab === 'rates'" class="space-y-3">
        <div class="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Tarif Upah Default</h2>
          <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Dipakai otomatis saat membuat surat jalan baru. Masih bisa diubah manual per surat jalan.
          </p>

          <div class="mt-4 space-y-4">
            <div>
              <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Upah Muat per Karung</label>
              <div class="relative">
                <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-gray-400 dark:text-gray-500">Rp</span>
                <CurrencyInput
                  v-model="rates.loading_rate_per_sack"
                  class="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-8 pr-3 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                  placeholder="0"
                />
              </div>
              <p class="mt-1 text-[10px] text-gray-400 dark:text-gray-500">Harga per unit pada item muatan surat jalan &amp; dasar upah tim bongkar muat.</p>
            </div>

            <div>
              <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Upah Bongkar per Karung</label>
              <div class="relative">
                <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-gray-400 dark:text-gray-500">Rp</span>
                <CurrencyInput
                  v-model="rates.unloading_rate_per_sack"
                  class="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-8 pr-3 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                  placeholder="0"
                />
              </div>
              <p class="mt-1 text-[10px] text-gray-400 dark:text-gray-500">Acuan tarif bongkar di tujuan (opsional, untuk referensi).</p>
            </div>

            <div>
              <label class="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Ongkos Sopir Default</label>
              <div class="relative">
                <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-semibold text-gray-400 dark:text-gray-500">Rp</span>
                <CurrencyInput
                  v-model="rates.driver_fee_default"
                  class="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-8 pr-3 text-sm font-semibold text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                  placeholder="0"
                />
              </div>
              <p class="mt-1 text-[10px] text-gray-400 dark:text-gray-500">Otomatis terisi pada kolom "Gaji Sopir" di surat jalan baru.</p>
            </div>

            <button
              v-can="'shipping.write'"
              type="button"
              @click="saveRates"
              :disabled="savingRates"
              class="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white shadow-md transition active:scale-[0.98] disabled:opacity-50"
            >
              {{ savingRates ? 'Menyimpan...' : 'Simpan Tarif' }}
            </button>
          </div>
        </div>
      </section>

      <!-- ============================================================ -->
      <!-- TAB: SOPIR & TIM MUAT                                        -->
      <!-- ============================================================ -->
      <section v-else class="space-y-3">
        <div>
          <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Sopir &amp; Tim Muat</h2>
          <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Diambil dari master karyawan berdasarkan jabatan. Ubah di menu Karyawan &amp; Payroll.
          </p>
        </div>

        <div v-if="hr.loading && hr.employees.length === 0" class="flex items-center justify-center py-16">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        </div>

        <template v-else>
          <div class="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sopir</h3>
              <span class="text-[11px] font-bold text-slate-400">{{ drivers.length }}</span>
            </div>
            <p v-if="drivers.length === 0" class="py-2 text-[11px] text-slate-400">Belum ada karyawan berjabatan supir.</p>
            <div v-else class="divide-y divide-slate-100 dark:divide-slate-700">
              <div v-for="e in drivers" :key="e.id" class="flex items-center justify-between py-2">
                <div class="min-w-0">
                  <p class="truncate text-xs font-bold text-slate-900 dark:text-white">{{ e.name }}</p>
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">{{ e.employee_code }}{{ e.phone ? ' · ' + e.phone : '' }}</p>
                </div>
                <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold" :class="getEmployeeBadge(e.status)">{{ e.status }}</span>
              </div>
            </div>
          </div>

          <div class="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <div class="mb-2 flex items-center justify-between">
              <h3 class="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">Tim Muat</h3>
              <span class="text-[11px] font-bold text-slate-400">{{ loaders.length }}</span>
            </div>
            <p v-if="loaders.length === 0" class="py-2 text-[11px] text-slate-400">Belum ada karyawan berjabatan loader.</p>
            <div v-else class="divide-y divide-slate-100 dark:divide-slate-700">
              <div v-for="e in loaders" :key="e.id" class="flex items-center justify-between py-2">
                <div class="min-w-0">
                  <p class="truncate text-xs font-bold text-slate-900 dark:text-white">{{ e.name }}</p>
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">{{ e.employee_code }}{{ e.phone ? ' · ' + e.phone : '' }}</p>
                </div>
                <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold" :class="getEmployeeBadge(e.status)">{{ e.status }}</span>
              </div>
            </div>
          </div>
        </template>
      </section>
    </div>

    <!-- ============================================================ -->
    <!-- SHEET: KENDARAAN                                             -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showVehicleSheet"
          class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
          @click.self="closeVehicleForm"
        >
          <div class="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 md:rounded-3xl dark:bg-slate-800">
            <div class="mb-4 flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ editingVehicleId ? 'Edit Kendaraan' : 'Tambah Kendaraan' }}</h3>
              <button type="button" @click="closeVehicleForm" aria-label="Tutup" class="rounded-xl bg-slate-100 px-2.5 py-1 text-slate-500 transition hover:text-slate-900 active:scale-95 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white">&times;</button>
            </div>

            <form @submit.prevent="submitVehicle" class="space-y-3 text-xs">
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Plat nomor <span class="text-rose-500">*</span></span>
                <input v-model="vehicleForm.plate_number" type="text" required placeholder="B 1234 XYZ" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs uppercase text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500" />
              </label>

              <div>
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tipe kendaraan <span class="text-rose-500">*</span></span>
                <SelectField
                  v-model="vehicleForm.vehicle_type"
                  :options="typeOptions"
                  title="Pilih Tipe Kendaraan"
                  placeholder="Pilih tipe"
                  searchable
                  search-placeholder="Cari tipe..."
                  button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                />
                <p v-if="shipping.vehicleTypes.length === 0" class="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                  Belum ada tipe. Tambahkan dulu di tab Tipe Kendaraan.
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <label class="block">
                  <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Merek</span>
                  <input v-model="vehicleForm.brand" type="text" placeholder="Mitsubishi, Hino..." class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500" />
                </label>
                <label class="block">
                  <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Kapasitas (kg)</span>
                  <input v-model.number="vehicleForm.capacity_kg" type="number" min="0" step="100" placeholder="0" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500" />
                </label>
              </div>

              <div>
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Status</span>
                <SelectField
                  v-model="vehicleForm.status"
                  :options="statusOptions"
                  title="Status Kendaraan"
                  button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <label class="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input v-model="vehicleForm.is_active" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                Aktif (bisa dipilih di surat jalan)
              </label>

              <button type="submit" :disabled="savingVehicle || !vehicleForm.plate_number.trim()" class="w-full rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50">
                {{ savingVehicle ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- ============================================================ -->
    <!-- SHEET: TIPE KENDARAAN                                        -->
    <!-- ============================================================ -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showTypeSheet"
          class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
          @click.self="closeTypeForm"
        >
          <div class="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 md:rounded-3xl dark:bg-slate-800">
            <div class="mb-4 flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ editingTypeId ? 'Edit Tipe' : 'Tambah Tipe Kendaraan' }}</h3>
              <button type="button" @click="closeTypeForm" aria-label="Tutup" class="rounded-xl bg-slate-100 px-2.5 py-1 text-slate-500 transition hover:text-slate-900 active:scale-95 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white">&times;</button>
            </div>

            <form @submit.prevent="submitType" class="space-y-3 text-xs">
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Nama tipe <span class="text-rose-500">*</span></span>
                <input v-model="typeForm.name" type="text" required maxlength="40" placeholder="Contoh: Pickup" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500" />
              </label>

              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Urutan tampil</span>
                <input v-model.number="typeForm.sort_order" type="number" min="0" step="1" placeholder="0" class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500" />
              </label>

              <label class="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input v-model="typeForm.is_active" type="checkbox" class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                Aktif (tampil di pilihan tipe)
              </label>

              <button type="submit" :disabled="savingType || !typeForm.name.trim()" class="w-full rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50">
                {{ savingType ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import SelectField from '@/components/common/SelectField.vue'
import CurrencyInput from '@/components/common/CurrencyInput.vue'
import { useShippingStore } from '@/stores/shipping'
import { useHrStore } from '@/stores/hr'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import type { Vehicle, VehicleType } from '@/types/database'

const shipping = useShippingStore()
const hr = useHrStore()
const settingsStore = useStoreSettingsStore()
const toast = useToast()
const { confirm } = useConfirm()

type TabKey = 'vehicles' | 'types' | 'rates' | 'crew'
const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'vehicles', label: 'Kendaraan' },
  { key: 'types', label: 'Tipe' },
  { key: 'rates', label: 'Tarif Upah' },
  { key: 'crew', label: 'Sopir & Tim' },
]
const route = useRoute()
const requestedTab = String(route.query.tab || '')
const activeTab = ref<TabKey>(
  tabs.some((t) => t.key === requestedTab) ? (requestedTab as TabKey) : 'vehicles',
)

// ------------------------------------------------------------
// Kendaraan
// ------------------------------------------------------------
const showVehicleSheet = ref(false)
const savingVehicle = ref(false)
const editingVehicleId = ref<string | null>(null)
const vehicleForm = reactive<{
  plate_number: string
  vehicle_type: string
  brand: string
  capacity_kg: number
  status: 'tersedia' | 'dipakai' | 'service'
  is_active: boolean
}>({
  plate_number: '',
  vehicle_type: '',
  brand: '',
  capacity_kg: 0,
  status: 'tersedia',
  is_active: true,
})

const statusOptions = [
  { label: 'Tersedia', value: 'tersedia' },
  { label: 'Sedang Dipakai', value: 'dipakai' },
  { label: 'Service', value: 'service' },
]

const typeOptions = computed(() => {
  const active = shipping.vehicleTypes.filter((t) => t.is_active)
  const list = [...active]
  // Pertahankan nilai lama yang tipenya sudah nonaktif agar tidak hilang saat edit
  const current = vehicleForm.vehicle_type
  if (current && !list.some((t) => t.name === current)) {
    const existing = shipping.vehicleTypes.find((t) => t.name === current)
    if (existing) list.push(existing)
  }
  return list.map((t) => ({ label: t.name, value: t.name }))
})

function openVehicleForm(v?: Vehicle) {
  if (v) {
    editingVehicleId.value = v.id
    vehicleForm.plate_number = v.plate_number
    vehicleForm.vehicle_type = v.vehicle_type
    vehicleForm.brand = v.brand || ''
    vehicleForm.capacity_kg = v.capacity_kg || 0
    vehicleForm.status = v.status
    vehicleForm.is_active = v.is_active
  } else {
    editingVehicleId.value = null
    vehicleForm.plate_number = ''
    vehicleForm.vehicle_type = shipping.vehicleTypes.find((t) => t.is_active)?.name || ''
    vehicleForm.brand = ''
    vehicleForm.capacity_kg = 0
    vehicleForm.status = 'tersedia'
    vehicleForm.is_active = true
  }
  showVehicleSheet.value = true
}

function closeVehicleForm() {
  showVehicleSheet.value = false
  editingVehicleId.value = null
}

async function submitVehicle() {
  if (savingVehicle.value) return
  const plate = vehicleForm.plate_number.trim().toUpperCase()
  if (!plate) return
  if (!vehicleForm.vehicle_type) {
    toast.warning('Perhatian', 'Pilih tipe kendaraan terlebih dahulu')
    return
  }
  savingVehicle.value = true
  try {
    const payload = {
      plate_number: plate,
      vehicle_type: vehicleForm.vehicle_type,
      brand: vehicleForm.brand.trim() || undefined,
      capacity_kg: Number(vehicleForm.capacity_kg) || 0,
      status: vehicleForm.status,
      is_active: vehicleForm.is_active,
    }
    if (editingVehicleId.value) {
      await shipping.updateVehicle(editingVehicleId.value, payload)
      toast.success('Berhasil!', 'Kendaraan diperbarui')
    } else {
      await shipping.createVehicle(payload)
      toast.success('Berhasil!', `Kendaraan ${plate} ditambahkan`)
    }
    closeVehicleForm()
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal menyimpan kendaraan')
  } finally {
    savingVehicle.value = false
  }
}

async function removeVehicle(v: Vehicle) {
  if (!(await confirm(`Hapus kendaraan ${v.plate_number}?`))) return
  try {
    await shipping.deleteVehicle(v.id)
    toast.success('Berhasil!', 'Kendaraan dihapus')
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal menghapus kendaraan')
  }
}

// ------------------------------------------------------------
// Tipe kendaraan
// ------------------------------------------------------------
const showTypeSheet = ref(false)
const savingType = ref(false)
const editingTypeId = ref<string | null>(null)
const typeForm = reactive<{ name: string; sort_order: number; is_active: boolean }>({
  name: '',
  sort_order: 0,
  is_active: true,
})

function vehiclesUsingType(name: string): number {
  return shipping.vehicles.filter((v) => v.vehicle_type === name).length
}

function openTypeForm(t?: VehicleType) {
  if (t) {
    editingTypeId.value = t.id
    typeForm.name = t.name
    typeForm.sort_order = t.sort_order || 0
    typeForm.is_active = t.is_active
  } else {
    editingTypeId.value = null
    typeForm.name = ''
    const lastType = shipping.vehicleTypes[shipping.vehicleTypes.length - 1]
    typeForm.sort_order = (lastType?.sort_order || 0) + 1
    typeForm.is_active = true
  }
  showTypeSheet.value = true
}

function closeTypeForm() {
  showTypeSheet.value = false
  editingTypeId.value = null
}

async function submitType() {
  if (savingType.value) return
  const name = typeForm.name.trim()
  if (!name) return
  const duplicate = shipping.vehicleTypes.some(
    (t) => t.id !== editingTypeId.value && t.name.toLowerCase() === name.toLowerCase(),
  )
  if (duplicate) {
    toast.warning('Perhatian', 'Tipe kendaraan sudah ada')
    return
  }
  savingType.value = true
  try {
    if (editingTypeId.value) {
      await shipping.updateVehicleType(editingTypeId.value, {
        name,
        sort_order: Number(typeForm.sort_order) || 0,
        is_active: typeForm.is_active,
      })
      toast.success('Berhasil!', 'Tipe kendaraan diperbarui')
    } else {
      await shipping.createVehicleType({
        name,
        sort_order: Number(typeForm.sort_order) || 0,
        is_active: typeForm.is_active,
      })
      toast.success('Berhasil!', `Tipe ${name} ditambahkan`)
    }
    closeTypeForm()
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal menyimpan tipe kendaraan')
  } finally {
    savingType.value = false
  }
}

async function removeType(t: VehicleType) {
  if (vehiclesUsingType(t.name) > 0) {
    toast.warning('Tidak bisa dihapus', `Tipe ini dipakai ${vehiclesUsingType(t.name)} kendaraan`)
    return
  }
  if (!(await confirm(`Hapus tipe kendaraan ${t.name}?`))) return
  try {
    await shipping.deleteVehicleType(t.id)
    toast.success('Berhasil!', 'Tipe kendaraan dihapus')
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal menghapus tipe kendaraan')
  }
}

// ------------------------------------------------------------
// Tarif upah
// ------------------------------------------------------------
const savingRates = ref(false)
const rates = reactive({
  loading_rate_per_sack: 0,
  unloading_rate_per_sack: 0,
  driver_fee_default: 0,
})

async function saveRates() {
  savingRates.value = true
  try {
    await settingsStore.updateSettings({
      loading_rate_per_sack: rates.loading_rate_per_sack || 0,
      unloading_rate_per_sack: rates.unloading_rate_per_sack || 0,
      driver_fee_default: rates.driver_fee_default || 0,
    })
    toast.success('Berhasil!', 'Tarif upah berhasil disimpan')
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal menyimpan tarif upah')
  } finally {
    savingRates.value = false
  }
}

// ------------------------------------------------------------
// Sopir & tim muat (read-only)
// ------------------------------------------------------------
const activeEmployees = computed(() => (hr.employees || []).filter((e) => e.status === 'aktif'))
const drivers = computed(() => activeEmployees.value.filter((e) => e.position === 'supir'))
const loaders = computed(() => activeEmployees.value.filter((e) => e.position === 'loader'))

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
const formatNumber = (n: number) => new Intl.NumberFormat('id-ID').format(n || 0)

function statusLabel(status: string) {
  switch (status) {
    case 'tersedia': return 'Tersedia'
    case 'dipakai': return 'Dipakai'
    case 'service': return 'Service'
    default: return status
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'tersedia': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    case 'dipakai': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    case 'service': return 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'
    default: return 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
  }
}

function getEmployeeBadge(status: string) {
  switch (status) {
    case 'aktif': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
    case 'cuti': return 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
    default: return 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
  }
}

useAutoNavigationStack(showVehicleSheet, 'shipping-vehicle-sheet', { type: 'sheet', onClose: closeVehicleForm })
useAutoNavigationStack(showTypeSheet, 'shipping-type-sheet', { type: 'sheet', onClose: closeTypeForm })

onMounted(async () => {
  try {
    await Promise.all([
      shipping.fetchVehicles(),
      shipping.fetchVehicleTypes(),
      hr.fetchEmployees(),
      settingsStore.loaded ? Promise.resolve() : settingsStore.fetchSettings(),
    ])
  } catch (e: any) {
    toast.error('Gagal!', e.message || 'Gagal memuat data pengiriman')
  }

  const s = settingsStore.settings
  rates.loading_rate_per_sack = s.loading_rate_per_sack || 0
  rates.unloading_rate_per_sack = s.unloading_rate_per_sack || 0
  rates.driver_fee_default = s.driver_fee_default || 0
})
</script>
