<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Tambah Produk" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Tambah Produk" icon-type="close" @back="showConfirmDialog = true" />

    <div class="space-y-4">
      <!-- Mobile Form -->
      <form @submit.prevent="handleSubmit" class="space-y-3 md:hidden">
        <div class="space-y-3 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <!-- Nama Produk -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Nama Produk <span class="text-rose-500">*</span>
            </label>
            <input
              type="text"
              v-model="formData.name"
              placeholder="Masukkan nama produk"
              required
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <!-- SKU -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              SKU <span class="text-rose-500">*</span>
            </label>
            <div class="flex items-center gap-2">
              <input
                type="text"
                v-model="formData.sku"
                placeholder="Masukkan SKU produk"
                required
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                @click="generateSKU"
                class="shrink-0 rounded-xl bg-blue-50 px-3 py-2.5 text-[11px] font-bold text-blue-600 active:scale-95 dark:bg-blue-500/15 dark:text-blue-400"
                title="Generate SKU otomatis"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Kategori -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Kategori <span class="text-rose-500">*</span>
            </label>
            <div class="relative z-20 bg-transparent">
              <SelectField
                v-model="formData.category_id"
                :options="[
                  { label: 'Pilih Kategori', value: '', disabled: true },
                  ...categoryOptions.map((cat) => ({ label: cat.label, value: cat.value })),
                  { label: '+ Tambah Kategori Baru', value: '__new__' }
                ]"
                title="Pilih Kategori"
                placeholder="Pilih Kategori"
                searchable
                search-placeholder="Cari kategori..."
                button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                @change="handleCategoryChange"
              />
            </div>

            <!-- Input Kategori Baru -->
            <div v-if="showNewCategoryInput" class="mt-2 space-y-2">
              <input
                type="text"
                v-model="newCategoryName"
                placeholder="Masukkan nama kategori baru"
                class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                @keyup.enter="createNewCategory"
              />
              <div class="flex gap-2">
                <button
                  type="button"
                  @click="createNewCategory"
                  :disabled="!newCategoryName.trim() || isCreatingCategory"
                  class="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {{ isCreatingCategory ? 'Menyimpan...' : 'Simpan Kategori' }}
                </button>
                <button
                  type="button"
                  @click="cancelNewCategory"
                  class="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 active:scale-95 dark:border-slate-700 dark:text-slate-300"
                >
                  Batal
                </button>
              </div>
            </div>
          </div>

          <!-- Harga Beli -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Harga Beli <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">Rp</span>
              <input
                type="text"
                v-model="displayPriceBuy"
                @input="handlePriceBuyInput"
                @blur="formatPriceBuy"
                placeholder="0"
                required
                class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <!-- Harga Jual -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Harga Jual <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">Rp</span>
              <input
                type="text"
                v-model="displayPriceSell"
                @input="handlePriceSellInput"
                @blur="formatPriceSell"
                placeholder="0"
                required
                class="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <!-- Stok Awal -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Stok Awal
            </label>
            <input
              type="number"
              v-model.number="formData.stock"
              placeholder="0"
              min="0"
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Opsional. Stok dapat diupdate melalui Pembelian atau Stock Opname
            </p>
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Deskripsi Produk
            </label>
            <textarea
              v-model="formData.description"
              rows="3"
              placeholder="Masukkan deskripsi produk (opsional)"
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            ></textarea>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="space-y-2.5 pb-4">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Produk' }}
          </button>
          <button
            type="button"
            @click="showConfirmDialog = true"
            class="w-full rounded-2xl border border-slate-200 py-3 text-xs font-bold text-slate-600 active:scale-95 dark:border-slate-700 dark:text-slate-300"
          >
            Batal
          </button>
        </div>
      </form>

      <!-- Form Card (Desktop) -->
      <ComponentCard class="hidden md:block" title="Informasi Produk" desc="Masukkan detail produk baru">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <!-- Nama Produk -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Nama Produk <span class="text-error-500">*</span>
              </label>
              <input
                type="text"
                v-model="formData.name"
                placeholder="Masukkan nama produk"
                required
                class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
            </div>

            <!-- SKU -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                SKU <span class="text-error-500">*</span>
              </label>
              <div class="flex gap-2">
                <input
                  type="text"
                  v-model="formData.sku"
                  placeholder="Masukkan SKU produk"
                  required
                  class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
                <button
                  type="button"
                  @click="generateSKU"
                  class="h-11 whitespace-nowrap rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                  title="Generate SKU otomatis"
                >
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Kategori -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Kategori <span class="text-error-500">*</span>
              </label>
              <div class="space-y-2">
                <div class="relative z-20 bg-transparent">
                  <SelectField
                    v-model="formData.category_id"
                    :options="[
                      { label: 'Pilih Kategori', value: '', disabled: true },
                      ...categoryOptions.map((cat) => ({ label: cat.label, value: cat.value })),
                      { label: '+ Tambah Kategori Baru', value: '__new__' }
                    ]"
                    title="Pilih Kategori"
                    placeholder="Pilih Kategori"
                    searchable
                    search-placeholder="Cari kategori..."
                    button-class="flex h-11 w-full items-center justify-between rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-900 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    @change="handleCategoryChange"
                  />
                </div>

                <!-- Input Kategori Baru -->
                <div v-if="showNewCategoryInput" class="space-y-2">
                <input
                  type="text"
                  v-model="newCategoryName"
                  placeholder="Masukkan nama kategori baru"
                  class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                  @keyup.enter="createNewCategory"
                />
                <div class="flex gap-2">
                  <button
                    type="button"
                    @click="createNewCategory"
                    :disabled="!newCategoryName.trim() || isCreatingCategory"
                    class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {{ isCreatingCategory ? 'Menyimpan...' : 'Simpan Kategori' }}
                  </button>
                  <button
                    type="button"
                    @click="cancelNewCategory"
                    class="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                  >
                    Batal
                  </button>
                </div>
                </div>
              </div>
            </div>

            <!-- Harga Beli -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Harga Beli <span class="text-error-500">*</span>
              </label>
              <div class="relative">
                <span
                  class="absolute left-0 top-1/2 flex h-11 w-12 -translate-y-1/2 items-center justify-center border-r border-gray-200 text-sm font-medium text-gray-700 dark:border-gray-800 dark:text-gray-400"
                >
                  Rp
                </span>
                <input
                  type="text"
                  v-model="displayPriceBuy"
                  @input="handlePriceBuyInput"
                  @blur="formatPriceBuy"
                  placeholder="0"
                  required
                  class="h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pl-14 pr-4 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
            </div>

            <!-- Harga Jual -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Harga Jual <span class="text-error-500">*</span>
              </label>
              <div class="relative">
                <span
                  class="absolute left-0 top-1/2 flex h-11 w-12 -translate-y-1/2 items-center justify-center border-r border-gray-200 text-sm font-medium text-gray-700 dark:border-gray-800 dark:text-gray-400"
                >
                  Rp
                </span>
                <input
                  type="text"
                  v-model="displayPriceSell"
                  @input="handlePriceSellInput"
                  @blur="formatPriceSell"
                  placeholder="0"
                  required
                  class="h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pl-14 pr-4 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
            </div>

            <!-- Stok Awal -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Stok Awal
              </label>
              <input
                type="number"
                v-model.number="formData.stock"
                placeholder="0"
                min="0"
                class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
              />
              <p class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                Opsional. Stok dapat diupdate melalui Pembelian atau Stock Opname
              </p>
            </div>
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Deskripsi Produk
            </label>
            <textarea
              v-model="formData.description"
              rows="4"
              placeholder="Masukkan deskripsi produk (opsional)"
              class="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
            ></textarea>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center justify-end gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">
            <button
              type="button"
              @click="showConfirmDialog = true"
              class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="isSubmitting"
              class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Produk' }}
            </button>
          </div>
        </form>
      </ComponentCard>
    </div>

    <!-- Confirm Dialog -->
    <ConfirmDialog
      v-model="showConfirmDialog"
      title="Batalkan Penambahan Produk?"
      message="Data yang sudah diisi akan hilang dan tidak dapat dikembalikan."
      confirm-text="Ya, Batalkan"
      cancel-text="Tidak"
      @confirm="handleConfirmCancel"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useProductsStore } from '@/stores/products'
import { useCategoriesStore } from '@/stores/categories'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'

const router = useRouter()
const productsStore = useProductsStore()
const categoriesStore = useCategoriesStore()
const toast = useToast()
const showConfirmDialog = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showConfirmDialog, 'add-product-confirm-dialog')
const isSubmitting = ref(false)

const formData = reactive({
  name: '',
  sku: '',
  category_id: '',
  price_buy: 0,
  price_sell: 0,
  stock: null as number | null,
  description: '',
})

const displayPriceBuy = ref('')
const displayPriceSell = ref('')
const showNewCategoryInput = ref(false)
const newCategoryName = ref('')
const isCreatingCategory = ref(false)

const categoryOptions = computed(() =>
  categoriesStore.categories.map(cat => ({
    value: cat.id,
    label: cat.name
  }))
)

onMounted(async () => {
  await categoriesStore.fetchCategories()
})

const handleCategoryChange = () => {
  if (formData.category_id === '__new__') {
    showNewCategoryInput.value = true
    formData.category_id = ''
  } else {
    showNewCategoryInput.value = false
  }
}

const createNewCategory = async () => {
  if (!newCategoryName.value.trim() || isCreatingCategory.value) return

  isCreatingCategory.value = true
  try {
    const newCategory = await categoriesStore.createCategory({
      name: newCategoryName.value.trim()
    })

    formData.category_id = newCategory.id
    showNewCategoryInput.value = false
    newCategoryName.value = ''
    toast.success('Berhasil!', 'Kategori baru berhasil dibuat')
  } catch (error) {
    console.error('Error creating category:', error)
    toast.error('Gagal!', 'Gagal membuat kategori baru. Silakan coba lagi.')
  } finally {
    isCreatingCategory.value = false
  }
}

const cancelNewCategory = () => {
  showNewCategoryInput.value = false
  newCategoryName.value = ''
  formData.category_id = ''
}

const formatCurrency = (value: number): string => {
  if (!value) return ''
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const parseCurrency = (value: string): number => {
  return parseInt(value.replace(/\D/g, '')) || 0
}

const handlePriceBuyInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const numericValue = parseCurrency(input.value)
  formData.price_buy = numericValue
  displayPriceBuy.value = formatCurrency(numericValue)
}

const formatPriceBuy = () => {
  displayPriceBuy.value = formatCurrency(formData.price_buy)
}

const handlePriceSellInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const numericValue = parseCurrency(input.value)
  formData.price_sell = numericValue
  displayPriceSell.value = formatCurrency(numericValue)
}

const formatPriceSell = () => {
  displayPriceSell.value = formatCurrency(formData.price_sell)
}

const generateSKU = () => {
  const prefix = 'SKU'
  const timestamp = Date.now().toString().slice(-8)
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  formData.sku = `${prefix}-${timestamp}-${random}`
}

const handleSubmit = async () => {
  if (isSubmitting.value) return

  isSubmitting.value = true
  try {
    await productsStore.createProduct({
      name: formData.name,
      sku: formData.sku || undefined,
      category_id: formData.category_id || undefined,
      price_buy: formData.price_buy,
      price_sell: formData.price_sell,
      stock: formData.stock ?? 0,
      description: formData.description || undefined,
      is_active: true
    })
    toast.success('Berhasil!', 'Produk berhasil ditambahkan')
    setTimeout(() => {
      router.replace('/products')
    }, 1000)
  } catch (error) {
    console.error('Error creating product:', error)
    toast.error('Gagal!', 'Gagal menambahkan produk. Silakan coba lagi.')
  } finally {
    isSubmitting.value = false
  }
}

const handleConfirmCancel = () => {
  router.replace('/products')
}
</script>
