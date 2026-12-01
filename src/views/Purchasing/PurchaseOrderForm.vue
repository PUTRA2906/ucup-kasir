<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Buat Purchase Order" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader
      class="mb-4"
      title="Buat PO"
      subtitle="Pesanan Pembelian"
      back-to="/purchasing/pos"
    />

    <form class="mx-auto max-w-3xl space-y-3 pb-8" @submit.prevent="handleSave">
      <!-- Info Supplier -->
      <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
        <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Supplier</h2>

        <SelectField
          v-model="form.supplier_id"
          :options="suppliers.map((s) => ({ label: s.name, value: s.id }))"
          title="Pilih Supplier"
          placeholder="Pilih supplier..."
          searchable
          search-placeholder="Cari supplier..."
          button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <div class="grid grid-cols-2 gap-2">
          <label class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tanggal PO *</span>
            <DateField
              v-model="form.po_date"
              title="Tanggal PO"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>
          <label class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Estimasi Tiba</span>
            <DateField
              v-model="form.expected_date"
              title="Perkiraan Tanggal Terima"
              placeholder="Opsional"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>
        </div>
      </div>

      <!-- Keranjang -->
      <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">
            Keranjang <span class="font-semibold text-slate-400 dark:text-slate-500">· {{ cartItems.length }} item</span>
          </h2>
          <button
            type="button"
            @click="showProductPicker = true"
            class="shrink-0 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white transition active:scale-95 hover:bg-blue-500"
          >
            + Tambah Produk
          </button>
        </div>

        <p v-if="cartItems.length === 0" class="rounded-xl bg-slate-50 p-3 text-center text-[11px] text-slate-500 dark:bg-slate-700/40 dark:text-slate-400">
          Keranjang kosong. Ketuk Tambah Produk.
        </p>

        <div v-else class="divide-y divide-slate-100 dark:divide-slate-700">
          <div v-for="item in cartItems" :key="item.product_id" class="py-2">
            <div class="grid grid-cols-[minmax(0,1fr)_3.5rem_auto_auto_auto] items-center gap-1.5">
              <div class="min-w-0">
                <span :title="item.name" class="block truncate text-[11px] font-bold leading-snug text-slate-900 dark:text-white">{{ item.name }}</span>
                <span class="mt-0.5 block truncate text-[9px] text-slate-500 dark:text-slate-400">stok {{ item.stock }}</span>
              </div>

              <input
                type="text"
                inputmode="numeric"
                aria-label="Harga satuan"
                :value="formatNumber(item.price)"
                @input="updatePrice(item, ($event.target as HTMLInputElement).value)"
                class="w-full rounded-lg border border-slate-200 bg-slate-50 px-1 py-1.5 text-right text-[10px] font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />

              <div class="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  @click="decrementQuantity(item)"
                  class="flex h-7 w-5 items-center justify-center text-sm font-extrabold text-slate-600 transition active:bg-slate-200 dark:text-slate-300 dark:active:bg-slate-700"
                >
                  −
                </button>
                <input
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  aria-label="Jumlah"
                  :value="getQtyDisplay(item)"
                  @input="updateQuantity(item, ($event.target as HTMLInputElement).value)"
                  @blur="validateQuantity(item)"
                  class="w-6 bg-transparent text-center text-[11px] font-bold text-slate-900 outline-none dark:text-white"
                />
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  @click="incrementQuantity(item)"
                  class="flex h-7 w-5 items-center justify-center text-sm font-extrabold text-slate-600 transition active:bg-slate-200 dark:text-slate-300 dark:active:bg-slate-700"
                >
                  +
                </button>
              </div>

              <span class="whitespace-nowrap text-right text-[10px] font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(lineSubtotal(item)) }}</span>

              <button
                type="button"
                aria-label="Hapus item"
                @click="removeFromCart(item.product_id)"
                class="flex h-7 w-6 shrink-0 items-center justify-center rounded-md text-rose-500 transition active:scale-95 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="mt-1 flex items-center justify-end gap-1.5">
              <span class="text-[9px] font-semibold text-slate-400 dark:text-slate-500">Disc</span>
              <input
                type="text"
                inputmode="numeric"
                aria-label="Diskon item"
                :value="formatNumber(item.discount)"
                @input="updateDiscount(item, ($event.target as HTMLInputElement).value)"
                class="w-16 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-right text-[10px] font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div
          v-if="cartItems.length > 0"
          class="flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-700"
        >
          <span class="font-semibold text-slate-500 dark:text-slate-400">Subtotal ({{ totalQty }} pcs)</span>
          <span class="text-sm font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(subtotal) }}</span>
        </div>
      </div>

      <!-- Ringkasan -->
      <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
        <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Ringkasan</h2>

        <div class="space-y-1 border-t border-slate-100 pt-3 text-[11px] dark:border-slate-700">
          <div class="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Barang ({{ totalQty }} pcs)</span>
            <span class="font-semibold text-slate-700 dark:text-slate-200">{{ formatCurrency(subtotal) }}</span>
          </div>
          <div class="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-extrabold text-slate-900 dark:border-slate-700 dark:text-white">
            <span>Total</span>
            <span>{{ formatCurrency(subtotal) }}</span>
          </div>
        </div>

        <label class="block">
          <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Catatan</span>
          <textarea
            v-model="form.notes"
            rows="2"
            placeholder="Catatan (opsional)"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          ></textarea>
        </label>

        <p
          v-if="formError"
          class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {{ formError }}
        </p>

        <div class="flex gap-2 pt-1">
          <button
            type="button"
            class="flex-1 rounded-2xl border border-slate-200 py-3 text-xs font-bold text-slate-600 transition active:scale-95 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700/40"
            @click="router.push('/purchasing/pos')"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="saving || cartItems.length === 0"
            class="flex-1 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition active:scale-95 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ saving ? 'Menyimpan...' : 'Simpan PO' }}
          </button>
        </div>
      </div>
    </form>

    <ProductPickerModal
      v-model="showProductPicker"
      :products="productsStore.products"
      price-field="price_buy"
      ignore-stock
      subtitle="Cari produk untuk ditambahkan ke pesanan"
      @add="handleAddProduct"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import DateField from '@/components/common/DateField.vue'
import SelectField from '@/components/common/SelectField.vue'
import ProductPickerModal from '@/components/common/ProductPickerModal.vue'
import { usePurchasingStore } from '@/stores/purchasing'
import { useProductsStore } from '@/stores/products'
import { useToast } from '@/composables/useToast'
import { localTodayStr } from '@/utils/date'
import type { PurchaseOrderInput } from '@/types/database'

interface CartLine {
  product_id: string
  name: string
  price: number
  quantity: number
  discount: number
  stock: number
}

const router = useRouter()
const store = usePurchasingStore()
const productsStore = useProductsStore()
const toast = useToast()

const saving = ref(false)
const formError = ref<string | null>(null)
const showProductPicker = ref(false)

const form = reactive({
  supplier_id: null as string | null,
  po_date: localTodayStr(),
  expected_date: '',
  notes: '',
})

const suppliers = computed(() => store.suppliers)
const cartItems = reactive<CartLine[]>([])

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatNumber = (value: number) =>
  (value || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')

const parseNumber = (value: string) => parseInt(value.replace(/\D/g, '')) || 0

const lineSubtotal = (item: CartLine) =>
  Math.max(0, item.price * item.quantity - (item.discount || 0))

const subtotal = computed(() =>
  cartItems.reduce((sum, item) => sum + lineSubtotal(item), 0)
)

const totalQty = computed(() =>
  cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
)

// ============================================================
// Quantity handlers — pakai draft non-reaktif agar input tidak
// ter-override Vue re-render saat user mengetik multi-digit
// (pola sama dengan keranjang transaksi mobile).
// ============================================================
const quantityDrafts = new Map<CartLine, string>()

const getQtyDisplay = (item: CartLine) => quantityDrafts.get(item) ?? item.quantity

const decrementQuantity = (item: CartLine) => {
  quantityDrafts.delete(item)
  item.quantity = Math.max(1, item.quantity - 1)
}

const incrementQuantity = (item: CartLine) => {
  quantityDrafts.delete(item)
  item.quantity = item.quantity + 1
}

const updateQuantity = (item: CartLine, value: string) => {
  if (value === '') {
    quantityDrafts.set(item, '')
    return
  }
  const filtered = value.replace(/\D/g, '')
  if (filtered === '') return
  quantityDrafts.set(item, filtered)
}

const validateQuantity = (item: CartLine) => {
  const draft = quantityDrafts.get(item)
  if (draft !== undefined) {
    quantityDrafts.delete(item)
    const parsed = parseInt(draft)
    item.quantity = !isNaN(parsed) && parsed > 0 ? parsed : 1
  }
  if (!item.quantity || item.quantity < 1) item.quantity = 1
}

const updatePrice = (item: CartLine, rawValue: string) => {
  item.price = parseNumber(rawValue)
}

const updateDiscount = (item: CartLine, rawValue: string) => {
  item.discount = parseNumber(rawValue)
}

const handleAddProduct = ({
  products,
  quantity,
}: {
  products: Array<{ id: string; name: string; price_buy?: number | null; stock: number }>
  quantity: number
}) => {
  let addedCount = 0
  products.forEach((product) => {
    const existing = cartItems.find((item) => item.product_id === product.id)
    if (existing) {
      existing.quantity += quantity
    } else {
      cartItems.push({
        product_id: product.id,
        name: product.name,
        price: product.price_buy ?? 0,
        quantity: Math.max(1, quantity),
        discount: 0,
        stock: product.stock,
      })
    }
    addedCount += 1
  })
  if (addedCount > 0) {
    toast.success('Ditambahkan', `${addedCount} produk masuk keranjang`)
  }
}

const removeFromCart = (productId: string) => {
  const index = cartItems.findIndex((item) => item.product_id === productId)
  if (index !== -1) cartItems.splice(index, 1)
}

const handleSave = async () => {
  if (saving.value) return
  formError.value = null

  if (!form.po_date) {
    formError.value = 'Tanggal PO wajib diisi'
    return
  }

  const validItems = cartItems.filter((item) => item.product_id && item.quantity > 0)
  if (validItems.length === 0) {
    formError.value = 'Minimal 1 barang wajib diisi'
    return
  }

  const selectedSupplier = suppliers.value.find((s) => s.id === form.supplier_id)

  const input: PurchaseOrderInput = {
    supplier_id: form.supplier_id || undefined,
    supplier_name: selectedSupplier?.name,
    po_date: form.po_date,
    expected_date: form.expected_date || undefined,
    notes: form.notes || undefined,
    items: validItems.map((item) => ({
      product_id: item.product_id,
      product_name: item.name,
      quantity: item.quantity,
      price: item.price,
      discount: item.discount,
    })),
  }

  saving.value = true
  try {
    const created = await store.createPurchaseOrder(input)
    router.push(`/purchasing/pos/${created.id}`)
  } catch (e: any) {
    formError.value = e.message
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (store.suppliers.length === 0) await store.fetchSuppliers()
  if (productsStore.products.length === 0) await productsStore.fetchProducts()
})
</script>
