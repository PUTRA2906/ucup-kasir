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
          <div
            v-if="modelValue"
            class="max-h-[92vh] w-full overflow-hidden rounded-t-3xl bg-white shadow-xl dark:bg-slate-800 sm:max-w-6xl sm:rounded-xl sm:dark:bg-gray-800"
          >
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-700/60 sm:border-gray-200 sm:p-6 sm:dark:border-white/[0.08]">
          <div class="min-w-0">
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg sm:font-semibold sm:text-gray-900">
              Stock Opname
            </h3>
            <p class="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400 sm:text-sm sm:text-gray-600 sm:dark:text-gray-400">
              {{ opnameNumber }} - {{ formatDate(opnameDate) }}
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
        <div class="max-h-[calc(100vh-160px)] overflow-y-auto p-4 sm:p-6">
          <!-- Filter & Search -->
          <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex-1">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari produk..."
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:rounded-lg sm:border-gray-300 sm:py-2 sm:text-sm sm:focus:ring-1 sm:focus:ring-brand-500 sm:dark:border-white/[0.08] sm:dark:bg-white/[0.05]"
              />
            </div>
            <div class="flex gap-2">
              <button
                @click="addAllProducts"
                :disabled="items.length > 0"
                class="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition active:scale-95 hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500 sm:w-auto sm:rounded-lg sm:px-4 sm:py-2 sm:text-sm sm:font-medium sm:bg-brand-600 sm:hover:bg-brand-700 sm:disabled:bg-gray-300 sm:dark:disabled:bg-gray-700"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
                Tambah Semua Produk
              </button>
            </div>
          </div>

          <!-- Empty State -->
          <div v-if="items.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800 sm:rounded-lg sm:border-2 sm:border-gray-300 sm:p-12 sm:dark:border-white/[0.08]">
            <p class="text-sm font-bold text-slate-900 dark:text-white sm:font-medium sm:text-gray-900">Belum ada produk</p>
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm sm:text-gray-600 sm:dark:text-gray-400">
              Klik "Tambah Semua Produk" untuk memulai stock opname
            </p>
          </div>

          <!-- Items Table -->
          <div v-else class="overflow-x-auto rounded-lg border border-gray-200 dark:border-white/[0.08]">
            <table class="min-w-[720px] divide-y divide-gray-200 dark:divide-white/[0.08]">
              <thead class="bg-gray-50 dark:bg-white/[0.03]">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    Produk
                  </th>
                  <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    SKU
                  </th>
                  <th class="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    Stok Sistem
                  </th>
                  <th class="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    Stok Fisik
                  </th>
                  <th class="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    Selisih
                  </th>
                  <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                    Catatan
                  </th>
                  <th class="w-10 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 bg-white dark:divide-white/[0.08] dark:bg-gray-800">
                <tr v-for="(item, index) in filteredItems" :key="item.product_id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td class="px-4 py-3">
                    <p class="font-medium text-gray-900 dark:text-white">{{ item.product_name }}</p>
                  </td>
                  <td class="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {{ item.product_sku }}
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span class="font-medium text-gray-900 dark:text-white">{{ item.system_quantity }}</span>
                  </td>
                  <td class="px-4 py-3">
                    <input
                      v-model.number="item.actual_quantity"
                      type="number"
                      min="0"
                      class="w-24 rounded-lg border border-gray-300 px-2 py-1 text-center focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white"
                      @input="calculateDifference(item)"
                    />
                  </td>
                  <td class="px-4 py-3 text-center">
                    <span
                      :class="[
                        'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium',
                        item.difference === 0
                          ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                          : item.difference > 0
                            ? 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-500'
                            : 'bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-500'
                      ]"
                    >
                      <svg v-if="item.difference > 0" class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"/>
                      </svg>
                      <svg v-else-if="item.difference < 0" class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
                      </svg>
                      {{ item.difference > 0 ? '+' : '' }}{{ item.difference }}
                    </span>
                  </td>
                  <td class="px-4 py-3">
                    <input
                      v-model="item.notes"
                      type="text"
                      placeholder="Catatan..."
                      class="w-full rounded-lg border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-white"
                    />
                  </td>
                  <td class="px-4 py-3">
                    <button
                      @click="removeItem(index)"
                      class="rounded-lg p-1 text-error-600 hover:bg-error-50 dark:text-error-500 dark:hover:bg-error-500/15"
                    >
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary -->
          <div v-if="items.length > 0" class="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
            <div class="rounded-2xl bg-slate-50 px-2 py-2.5 text-center dark:bg-slate-700/40 sm:rounded-lg sm:border sm:border-gray-200 sm:bg-gray-50 sm:p-4 sm:text-left sm:dark:border-white/[0.08] sm:dark:bg-white/[0.03]">
              <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400 sm:text-sm sm:text-gray-600 sm:dark:text-gray-400">Total Produk</p>
              <p class="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white sm:mt-1 sm:text-2xl sm:font-bold sm:text-gray-900">{{ items.length }}</p>
            </div>
            <div class="rounded-2xl bg-emerald-50 px-2 py-2.5 text-center dark:bg-emerald-500/15 sm:rounded-lg sm:border sm:border-success-200 sm:bg-success-50 sm:p-4 sm:text-left sm:dark:border-success-500/20 sm:dark:bg-success-500/10">
              <p class="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm sm:text-success-700 sm:dark:text-success-500">Selisih Lebih</p>
              <p class="mt-0.5 text-base font-extrabold text-emerald-700 dark:text-emerald-400 sm:mt-1 sm:text-2xl sm:font-bold sm:text-success-700 sm:dark:text-success-500">{{ positiveCount }}</p>
            </div>
            <div class="rounded-2xl bg-rose-50 px-2 py-2.5 text-center dark:bg-rose-500/15 sm:rounded-lg sm:border sm:border-error-200 sm:bg-error-50 sm:p-4 sm:text-left sm:dark:border-error-500/20 sm:dark:bg-error-500/10">
              <p class="text-[10px] font-medium text-rose-700 dark:text-rose-400 sm:text-sm sm:text-error-700 sm:dark:text-error-500">Selisih Kurang</p>
              <p class="mt-0.5 text-base font-extrabold text-rose-700 dark:text-rose-400 sm:mt-1 sm:text-2xl sm:font-bold sm:text-error-700 sm:dark:text-error-500">{{ negativeCount }}</p>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="items.length > 0" class="mt-4">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Catatan Opname
            </label>
            <textarea
              v-model="notes"
              rows="3"
              class="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:rounded-lg sm:border-gray-300 sm:py-2 sm:text-sm sm:focus:ring-1 sm:focus:ring-brand-500 sm:dark:border-white/[0.08] sm:dark:bg-white/[0.05]"
              placeholder="Tambahkan catatan untuk stock opname ini..."
            ></textarea>
          </div>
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
            :disabled="items.length === 0 || !isFormValid || loading"
            :class="[
              'flex-1 rounded-2xl px-4 py-2.5 text-xs font-bold text-white active:scale-95 sm:rounded-lg sm:text-sm sm:font-medium',
              items.length > 0 && isFormValid && !loading
                ? 'bg-blue-600 hover:bg-blue-500 sm:bg-brand-600 sm:hover:bg-brand-700'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-700 dark:text-slate-500 sm:bg-gray-300 sm:text-white sm:dark:bg-gray-700'
            ]"
          >
            {{ loading ? 'Menyimpan...' : 'Simpan Stock Opname' }}
          </button>
        </div>
        </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useProductsStore } from '@/stores/products'
import { useStockStore } from '@/stores/stock'

interface Props {
  modelValue: boolean
}

interface OpnameItem {
  product_id: string
  product_name: string
  product_sku: string
  system_quantity: number
  actual_quantity: number
  difference: number
  notes: string
}

const props = defineProps<Props>()
const emit = defineEmits(['update:modelValue', 'saved'])

const productsStore = useProductsStore()
const stockStore = useStockStore()

const opnameNumber = ref('')
const opnameDate = ref(new Date().toISOString().split('T')[0])
const items = ref<OpnameItem[]>([])
const notes = ref('')
const searchQuery = ref('')
const loading = ref(false)

const filteredItems = computed(() => {
  if (!searchQuery.value) return items.value

  const query = searchQuery.value.toLowerCase()
  return items.value.filter(item =>
    item.product_name.toLowerCase().includes(query) ||
    item.product_sku.toLowerCase().includes(query)
  )
})

const positiveCount = computed(() => {
  return items.value.filter(item => item.difference > 0).length
})

const negativeCount = computed(() => {
  return items.value.filter(item => item.difference < 0).length
})

const isFormValid = computed(() => {
  return items.value.every(item => item.actual_quantity >= 0)
})

const generateOpnameNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  opnameNumber.value = `OPN-${date}-${random}`
}

const addAllProducts = () => {
  items.value = productsStore.products.map(product => ({
    product_id: product.id,
    product_name: product.name,
    product_sku: product.sku || '-',
    system_quantity: product.stock || 0,
    actual_quantity: product.stock || 0,
    difference: 0,
    notes: ''
  }))
}

const calculateDifference = (item: OpnameItem) => {
  item.difference = item.actual_quantity - item.system_quantity
}

const removeItem = (index: number) => {
  items.value.splice(index, 1)
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const handleSubmit = async () => {
  if (!isFormValid.value || loading.value) return

  loading.value = true
  try {
    await stockStore.createOpname({
      opname_number: opnameNumber.value,
      opname_date: opnameDate.value,
      notes: notes.value,
      items: items.value
    })

    emit('saved')
    close()
  } catch (error) {
    console.error('Error creating stock opname:', error)
  } finally {
    loading.value = false
  }
}

const close = () => {
  emit('update:modelValue', false)
  resetForm()
}

const resetForm = () => {
  items.value = []
  notes.value = ''
  searchQuery.value = ''
  generateOpnameNumber()
}

onMounted(() => {
  generateOpnameNumber()
})
</script>
