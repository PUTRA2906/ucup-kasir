<template>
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
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
        @click.self="close"
      >
        <Transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="translate-y-full opacity-0 sm:translate-y-0 sm:scale-95"
          enter-to-class="translate-y-0 opacity-100 sm:scale-100"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="translate-y-0 opacity-100 sm:scale-100"
          leave-to-class="translate-y-full opacity-0 sm:translate-y-0 sm:scale-95"
        >
          <div v-if="modelValue" class="w-full rounded-t-3xl bg-white shadow-xl dark:bg-slate-800 sm:max-w-2xl sm:rounded-2xl sm:dark:bg-gray-900">
            <!-- Header -->
            <div class="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-700/60 sm:border-gray-200 sm:p-6 sm:dark:border-white/[0.08]">
              <div>
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg sm:font-semibold sm:text-gray-900">
                  Penyesuaian Stok
                </h3>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs sm:text-gray-500 sm:dark:text-gray-400">
                  Tambah, kurangi, atau koreksi stok produk
                </p>
              </div>
              <button
                @click="close"
                class="rounded-xl bg-slate-100 p-2 text-slate-500 active:scale-95 dark:bg-slate-700 dark:text-slate-300 sm:rounded-lg sm:bg-transparent sm:text-gray-400 sm:hover:bg-gray-100 sm:hover:text-gray-500 sm:dark:bg-transparent sm:dark:hover:bg-white/[0.05]"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <!-- Body -->
            <div class="max-h-[70vh] overflow-y-auto p-4 sm:p-6">
              <!-- mobile form token overrides applied below -->
              <form @submit.prevent="handleSubmit" class="space-y-4 sm:space-y-6">
            <!-- Pilih Produk -->
            <div v-if="!product">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Pilih Produk <span class="text-error-500">*</span>
              </label>
              <button
                type="button"
                @click="showProductPicker = true"
                class="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:rounded-lg sm:border-gray-300 sm:py-2 sm:text-sm sm:hover:border-brand-500 sm:focus:ring-1 sm:focus:ring-brand-500 sm:dark:border-white/[0.08] sm:dark:bg-white/[0.05]"
              >
                <span v-if="selectedProduct" class="text-gray-900 dark:text-white">
                  {{ selectedProduct.name }} (Stok: {{ selectedProduct.stock }})
                </span>
                <span v-else class="text-gray-500">Pilih produk...</span>
              </button>
            </div>

            <!-- Info Produk (jika product prop ada) -->
            <div v-else class="rounded-2xl bg-slate-50 p-4 dark:bg-slate-700/40 sm:rounded-lg sm:bg-gray-50 sm:dark:bg-white/[0.03]">
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-medium text-gray-900 dark:text-white">{{ product.name }}</p>
                  <p class="text-sm text-gray-600 dark:text-gray-400">SKU: {{ product.sku }}</p>
                </div>
                <div class="text-right">
                  <p class="text-sm text-gray-600 dark:text-gray-400">Stok Saat Ini</p>
                  <p class="text-2xl font-extrabold text-slate-900 dark:text-white sm:font-bold sm:text-gray-900">{{ product.stock }}</p>
                </div>
              </div>
            </div>

            <!-- Tipe Penyesuaian -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Tipe Penyesuaian <span class="text-error-500">*</span>
              </label>
              <div class="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  type="button"
                  @click="form.adjustmentType = 'add'"
                  :class="[
                    'rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all sm:px-4 sm:py-3 sm:text-sm',
                    form.adjustmentType === 'add'
                      ? 'border-success-500 bg-success-50 text-success-700 shadow-sm ring-2 ring-success-200 dark:bg-success-500/10 dark:text-success-500 dark:ring-success-500/20'
                      : 'border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 dark:border-white/[0.08] dark:text-gray-300 dark:hover:bg-white/[0.03]'
                  ]"
                >
                  <svg class="mx-auto mb-0.5 h-4 w-4 sm:mb-1 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                  <span class="block">Tambah</span>
                </button>
                <button
                  type="button"
                  @click="form.adjustmentType = 'subtract'"
                  :class="[
                    'rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all sm:px-4 sm:py-3 sm:text-sm',
                    form.adjustmentType === 'subtract'
                      ? 'border-error-500 bg-error-50 text-error-700 shadow-sm ring-2 ring-error-200 dark:bg-error-500/10 dark:text-error-500 dark:ring-error-500/20'
                      : 'border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 dark:border-white/[0.08] dark:text-gray-300 dark:hover:bg-white/[0.03]'
                  ]"
                >
                  <svg class="mx-auto mb-0.5 h-4 w-4 sm:mb-1 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/>
                  </svg>
                  <span class="block">Kurangi</span>
                </button>
                <button
                  type="button"
                  @click="form.adjustmentType = 'correction'"
                  :class="[
                    'rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all sm:px-4 sm:py-3 sm:text-sm',
                    form.adjustmentType === 'correction'
                      ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-sm ring-2 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-500 dark:ring-brand-500/20'
                      : 'border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 dark:border-white/[0.08] dark:text-gray-300 dark:hover:bg-white/[0.03]'
                  ]"
                >
                  <svg class="mx-auto mb-0.5 h-4 w-4 sm:mb-1 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                  </svg>
                  <span class="block">Koreksi</span>
                </button>
              </div>
            </div>

            <!-- Jumlah -->
            <div v-if="form.adjustmentType !== 'correction'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Jumlah <span class="text-error-500">*</span>
              </label>
              <input
                v-model.number="form.quantity"
                type="number"
                min="1"
                required
                class="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:rounded-lg sm:border-gray-300 sm:py-2 sm:text-sm sm:focus:ring-1 sm:focus:ring-brand-500 sm:dark:border-white/[0.08] sm:dark:bg-white/[0.05]"
              />
            </div>

            <!-- Stok Baru (untuk koreksi) -->
            <div v-else>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Stok Baru <span class="text-error-500">*</span>
              </label>
              <input
                v-model.number="form.newStock"
                type="number"
                min="0"
                required
                class="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:rounded-lg sm:border-gray-300 sm:py-2 sm:text-sm sm:focus:ring-1 sm:focus:ring-brand-500 sm:dark:border-white/[0.08] sm:dark:bg-white/[0.05]"
              />
              <p class="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm sm:text-gray-600 sm:dark:text-gray-400">
                Stok saat ini: {{ currentStock }}
              </p>
            </div>

            <!-- Preview Hasil -->
            <div v-if="canShowPreview" class="rounded-xl border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-white p-4 dark:border-white/[0.08] dark:from-white/[0.03] dark:to-transparent">
              <div class="mb-3 flex items-center gap-2">
                <svg class="h-5 w-5 text-brand-600 dark:text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                </svg>
                <p class="text-sm font-semibold text-gray-900 dark:text-white">Preview Perubahan</p>
              </div>
              <div class="grid grid-cols-3 gap-3 sm:gap-4">
                <div class="rounded-lg bg-white p-3 shadow-sm dark:bg-white/[0.05]">
                  <p class="text-xs text-gray-500 dark:text-gray-400">Stok Sekarang</p>
                  <p class="mt-1 text-xl font-bold text-gray-900 dark:text-white">{{ currentStock }}</p>
                </div>
                <div class="flex items-center justify-center">
                  <svg class="h-6 w-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                  </svg>
                </div>
                <div class="rounded-lg bg-white p-3 shadow-sm dark:bg-white/[0.05]">
                  <p class="text-xs text-gray-500 dark:text-gray-400">Stok Setelah</p>
                  <p :class="[
                    'mt-1 text-xl font-bold',
                    calculatedStock < 0 ? 'text-error-600 dark:text-error-500' : 'text-success-600 dark:text-success-500'
                  ]">
                    {{ calculatedStock }}
                  </p>
                </div>
              </div>
              <div v-if="stockDifference !== 0" class="mt-3 flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm dark:bg-white/[0.05]">
                <span class="text-xs font-medium text-gray-600 dark:text-gray-400">Perubahan:</span>
                <span :class="[
                  'text-lg font-bold',
                  stockDifference > 0 ? 'text-success-600 dark:text-success-500' : 'text-error-600 dark:text-error-500'
                ]">
                  {{ stockDifference > 0 ? '+' : '' }}{{ stockDifference }}
                </span>
              </div>
              <div v-if="calculatedStock < 0" class="mt-3 flex items-start gap-2 rounded-lg bg-error-50 p-3 dark:bg-error-500/10">
                <svg class="mt-0.5 h-5 w-5 flex-shrink-0 text-error-600 dark:text-error-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
                <div>
                  <p class="text-sm font-semibold text-error-700 dark:text-error-500">Peringatan!</p>
                  <p class="mt-0.5 text-xs text-error-600 dark:text-error-400">Stok akan menjadi negatif. Pastikan perhitungan sudah benar.</p>
                </div>
              </div>
            </div>

            <!-- Alasan -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Alasan <span class="text-error-500">*</span>
              </label>
              <SelectField
                v-model="form.reason"
                :options="reasonOptions.map((reason) => ({ label: reason, value: reason }))"
                title="Alasan Penyesuaian"
                placeholder="Pilih alasan..."
                button-class="mt-1 flex w-full items-center justify-between rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-brand-500 focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white"
              />
            </div>

            <!-- Catatan -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Catatan
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                class="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white"
                placeholder="Tambahkan catatan tambahan..."
              ></textarea>
            </div>
          </form>
        </div>

        <!-- Footer -->
        <div class="flex gap-3 border-t border-slate-100 p-4 dark:border-slate-700/60 sm:border-gray-200 sm:p-6 sm:dark:border-white/[0.08]">
          <button
            type="button"
            @click="close"
            class="flex-1 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-600 active:scale-95 dark:bg-slate-700 dark:text-slate-300 sm:rounded-lg sm:bg-transparent sm:text-sm sm:font-medium sm:text-gray-700 sm:ring-1 sm:ring-gray-300 sm:hover:bg-gray-50 sm:dark:bg-transparent sm:dark:ring-white/[0.08] sm:dark:text-gray-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="handleSubmit"
            :disabled="!isFormValid || loading"
            :class="[
              'flex-1 rounded-2xl px-4 py-2.5 text-xs font-bold text-white transition-all active:scale-95 sm:rounded-lg sm:text-sm sm:font-medium',
              isFormValid && !loading
                ? 'bg-blue-600 hover:bg-blue-500 sm:bg-brand-600 sm:hover:bg-brand-700'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700 dark:text-slate-500 sm:bg-gray-300 sm:text-white sm:dark:bg-gray-700'
            ]"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <svg class="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Menyimpan...
            </span>
            <span v-else>Simpan Penyesuaian</span>
          </button>
        </div>
      </div>
        </Transition>
      </div>
    </Transition>

    <!-- Product Picker Modal -->
    <ProductPickerModal
      v-model="showProductPicker"
      :products="productsStore.products"
      :single-select="true"
      @select="handleProductSelect"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ProductPickerModal from '@/components/common/ProductPickerModal.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useStockStore } from '@/stores/stock'
import { useProductsStore } from '@/stores/products'

interface Props {
  modelValue: boolean
  product?: any
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'saved'])

const stockStore = useStockStore()
const productsStore = useProductsStore()
const showProductPicker = ref(false)
const selectedProduct = ref<any>(null)
const loading = ref(false)

const form = ref({
  adjustmentType: 'add' as 'add' | 'subtract' | 'correction',
  quantity: 1,
  newStock: 0,
  reason: '',
  notes: ''
})

const reasonOptions = [
  'Pembelian/Restok',
  'Penjualan Manual',
  'Produk Rusak/Kadaluarsa',
  'Kehilangan/Dicuri',
  'Koreksi Perhitungan',
  'Retur dari Supplier',
  'Sample/Promosi',
  'Lainnya'
]

const currentStock = computed(() => {
  if (props.product) return props.product.stock
  if (selectedProduct.value) return selectedProduct.value.stock
  return 0
})

const calculatedStock = computed(() => {
  if (form.value.adjustmentType === 'correction') {
    return form.value.newStock
  }

  const change = form.value.quantity || 0
  if (form.value.adjustmentType === 'add') {
    return currentStock.value + change
  } else {
    return currentStock.value - change
  }
})

const stockDifference = computed(() => {
  return calculatedStock.value - currentStock.value
})

const canShowPreview = computed(() => {
  if (form.value.adjustmentType === 'correction') {
    return form.value.newStock >= 0
  }
  return form.value.quantity > 0
})

const isFormValid = computed(() => {
  const hasProduct = props.product || selectedProduct.value
  const hasType = !!form.value.adjustmentType
  const hasReason = !!form.value.reason

  if (form.value.adjustmentType === 'correction') {
    return hasProduct && hasType && hasReason && form.value.newStock >= 0
  }

  return hasProduct && hasType && hasReason && form.value.quantity > 0
})

const handleProductSelect = (product: any) => {
  selectedProduct.value = product
  showProductPicker.value = false
}

const handleSubmit = async () => {
  if (!isFormValid.value || loading.value) return

  const targetProduct = props.product || selectedProduct.value
  if (!targetProduct) return

  loading.value = true
  try {
    await stockStore.createAdjustment({
      product_id: targetProduct.id,
      adjustment_type: form.value.adjustmentType,
      quantity_before: currentStock.value,
      quantity_after: calculatedStock.value,
      quantity_change: stockDifference.value,
      reason: form.value.reason,
      notes: form.value.notes
    })

    emit('saved')
    close()
  } catch (error) {
    console.error('Error creating adjustment:', error)
  } finally {
    loading.value = false
  }
}

const close = () => {
  emit('update:modelValue', false)
  resetForm()
}

const resetForm = () => {
  selectedProduct.value = null
  form.value = {
    adjustmentType: 'add',
    quantity: 1,
    newStock: 0,
    reason: '',
    notes: ''
  }
}

watch(() => props.modelValue, (newValue) => {
  if (newValue && props.product) {
    form.value.newStock = props.product.stock
  }
})
</script>
