<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Daftar Produk" class="hidden md:block" />
    <div class="space-y-4">

      <!-- Mobile Header -->
      <MobileScreenHeader
        title="Produk"
        :subtitle="`${productsStore.products.length} produk · ${lowStockCount} perlu restok`"
      >
        <template #actions>
          <button
            v-can="'product.read'"
            type="button"
            aria-label="Pengaturan produk"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 shadow-[0_2px_10px_rgba(112,125,170,0.22)] transition active:scale-95 dark:bg-slate-800 dark:text-slate-300 dark:shadow-none"
            @click="router.push('/products/settings')"
          >
            <svg
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </button>
          <button
            v-can="'product.write'"
            @click="addProduct"
            class="shrink-0 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          >
            + Tambah
          </button>
        </template>
      </MobileScreenHeader>

      <!-- ===== MOBILE VIEW ===== -->
      <div class="mt-4 space-y-2.5 pb-28 md:hidden">

        <!-- Search Bar -->
        <div class="relative">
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
            v-model="mobileSearch"
            type="search"
            placeholder="Cari nama, kode, atau kategori"
            class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <!-- Filter Chips -->
        <div class="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <button
            v-for="chip in mobileFilterChips"
            :key="chip.value"
            @click="mobileStockFilter = chip.value"
            class="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition"
            :class="mobileStockFilter === chip.value
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'"
          >
            {{ chip.label }} ({{ chip.count }})
          </button>
        </div>

        <!-- Loading skeleton -->
        <div v-if="mobileLoading" class="animate-pulse space-y-2.5">
          <div
            v-for="i in 6"
            :key="i"
            class="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="min-w-0 flex-1 space-y-2">
              <div class="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-slate-700"></div>
              <div class="h-2.5 w-1/2 rounded bg-slate-200 dark:bg-slate-700"></div>
            </div>
            <div class="h-8 w-16 shrink-0 rounded bg-slate-200 dark:bg-slate-700"></div>
          </div>
        </div>

        <!-- Empty state -->
        <div
          v-else-if="mobileFilteredProducts.length === 0"
          class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800"
        >
          Produk tidak ditemukan.
        </div>

        <!-- Product cards -->
        <div v-else class="space-y-2.5">
          <div
            v-for="product in mobilePaginatedProducts"
            :key="product.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none"
          >
            <!-- Baris ringkas -->
            <div class="flex items-center justify-between gap-3">
              <button
                v-can="'product.read'"
                type="button"
                class="min-w-0 flex-1 text-left"
                @click="viewProduct(product)"
              >
                <span class="block truncate text-sm font-bold text-slate-900 dark:text-white">{{ product.name }}</span>
                <span class="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {{ product.sku || 'Tanpa kode' }} · {{ product.category?.name || 'Tanpa Kategori' }} · Stok {{ product.stock }}
                </span>
              </button>

              <div class="flex shrink-0 items-center gap-2">
                <div class="text-right">
                  <span class="block text-xs font-extrabold text-slate-900 dark:text-white">{{ formatCurrencyShort(product.price_sell) }}</span>
                  <span
                    class="mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                    :class="stockBadgeClass(product)"
                  >
                    {{ stockBadgeLabel(product) }}
                  </span>
                </div>
                <button
                  type="button"
                  class="-mr-1 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 active:scale-95 dark:hover:bg-slate-700"
                  :aria-expanded="mobileExpanded.includes(product.id)"
                  aria-label="Aksi produk"
                  @click="toggleMobileExpand(product.id)"
                >
                  <svg
                    class="h-4 w-4 transition-transform"
                    :class="{ 'rotate-180': mobileExpanded.includes(product.id) }"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Detail (expand) -->
            <div v-if="mobileExpanded.includes(product.id)" class="mt-3 space-y-2.5 border-t border-slate-100 pt-3 dark:border-slate-700">
              <div class="grid grid-cols-3 gap-2">
                <div class="rounded-xl bg-slate-50 px-2 py-2 text-center dark:bg-slate-900/60">
                  <div class="text-[10px] font-medium text-slate-500 dark:text-slate-400">Stok</div>
                  <div class="text-sm font-extrabold" :class="stockTextClass(product)">{{ product.stock }}</div>
                  <div class="text-[9px] text-slate-400 dark:text-slate-500">pcs</div>
                </div>
                <div v-if="can('hpp.read')" class="rounded-xl bg-slate-50 px-2 py-2 text-center dark:bg-slate-900/60">
                  <div class="text-[10px] font-medium text-slate-500 dark:text-slate-400">Beli</div>
                  <div class="text-xs font-bold text-slate-900 dark:text-white">{{ formatCurrencyShort(product.price_buy) }}</div>
                </div>
                <div class="rounded-xl bg-blue-50 px-2 py-2 text-center dark:bg-blue-500/10">
                  <div class="text-[10px] font-medium text-blue-600 dark:text-blue-400">Jual</div>
                  <div class="text-xs font-bold text-blue-700 dark:text-blue-300">{{ formatCurrencyShort(product.price_sell) }}</div>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  v-can="'product.read'"
                  @click="viewProduct(product)"
                  class="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 transition active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  Detail
                </button>
                <button
                  v-can="'product.write'"
                  @click="editProduct(product)"
                  class="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white transition active:scale-95"
                >
                  Edit
                </button>
                <button
                  v-can="'product.write'"
                  @click="deleteProduct(product)"
                  class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition active:scale-95 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                  aria-label="Hapus produk"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Paginasi Mobile -->
        <div
          v-if="mobileFilteredProducts.length > mobilePerPage"
          class="flex items-center justify-between rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
        >
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            Hal. <span class="font-bold text-slate-900 dark:text-white">{{ mobilePage }}</span> dari {{ mobileTotalPages }}
            <span class="block text-[10px] text-slate-400 dark:text-slate-500">{{ mobileFilteredProducts.length }} produk</span>
          </div>
          <div class="flex gap-2">
            <button
              :disabled="mobilePage <= 1"
              @click="mobilePage--"
              class="rounded-xl border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="mobilePage <= 1
                ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-600'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'"
            >
              Prev
            </button>
            <button
              :disabled="mobilePage >= mobileTotalPages"
              @click="mobilePage++"
              class="rounded-xl border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="mobilePage >= mobileTotalPages
                ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-600'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- ===== DESKTOP VIEW ===== -->
      <div class="hidden md:block">
        <DataTable
          :columns="columns"
          :data="formattedProducts"
          :per-page="10"
          :searchable="true"
          :show-filter="true"
          :show-add-button="can('product.write')"
          add-button-text="Tambah Produk"
          title="Produk Barang"
          :subtitle="`${settingsStore.storeSubtitle} - ${productsStore.products.length} Produk barang`"
          :show-import-button="true"
          :show-export-button="true"
          :category-options="categoryOptions"
          @add-click="addProduct"
          @menu-action="handleMenuAction"
          @import-click="handleImport"
          @export-click="handleExport"
          @category-change="handleCategoryChange"
          @apply-filter="applyFilters"
        >
            <template #header-checkbox>
              <div class="flex items-center gap-2">
                <input
                  ref="selectAllCheckbox"
                  type="checkbox"
                  :checked="allSelected"
                  @change="toggleSelectAll"
                  class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
              </div>
            </template>

            <template #mobile-header>
              <div class="flex items-center gap-3">
                <input
                  type="checkbox"
                  :checked="allSelected"
                  @change="toggleSelectAll"
                  class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                <span class="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Nama Produk
                </span>
              </div>
            </template>

            <template #mobile-summary="{ row }">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <input
                  type="checkbox"
                  v-model="selectedProducts"
                  :value="row.id"
                  class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 flex-shrink-0"
                  @click.stop
                />
                <div class="min-w-0 flex-1">
                  <p class="font-medium text-gray-900 truncate dark:text-white">{{ row.name }}</p>
                </div>
              </div>
            </template>

            <template #cell-checkbox="{ row }">
              <input
                type="checkbox"
                v-model="selectedProducts"
                :value="row.id"
                class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
              />
            </template>

            <template #cell-image="{ row }">
              <img
                :src="row.image"
                :alt="row.name"
                class="h-12 w-12 rounded-lg object-cover"
              />
            </template>

            <template #cell-stock="{ value }">
              <span
                :class="[
                  'font-medium',
                  value > 10
                    ? 'text-success-600 dark:text-success-500'
                    : value > 0
                      ? 'text-warning-600 dark:text-warning-500'
                      : 'text-error-600 dark:text-error-500',
                ]"
              >
                {{ value }}
              </span>
            </template>

            <template #actions>
              <button
                v-can="'product.read'"
                type="button"
                class="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
                @click="router.push('/products/settings')"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="3" stroke-width="2" />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
                  />
                </svg>
                Pengaturan
              </button>
              <div v-if="selectedProducts.length > 0" class="flex items-center gap-2">
                <span class="text-sm text-gray-600 dark:text-gray-400">
                  {{ selectedProducts.length }} dipilih
                </span>
                <button
                  v-can="'product.write'"
                  @click="bulkDelete"
                  class="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white hover:bg-error-600"
                >
                  Hapus
                </button>
              </div>
            </template>

            <template #rowActions="{ row }">
              <div class="flex items-center gap-2">
                <button
                  v-can="'product.read'"
                  @click="viewProduct(row)"
                  class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                  title="Detail"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
                <button
                  v-can="'product.write'"
                  @click="editProduct(row)"
                  class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                  title="Edit"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  v-can="'product.write'"
                  @click="deleteProduct(row)"
                  class="rounded-lg p-2 text-error-600 hover:bg-error-50 dark:text-error-500 dark:hover:bg-error-500/15"
                  title="Hapus"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </template>
          </DataTable>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showDeleteDialog"
      title="Hapus Produk?"
      :message="`Apakah Anda yakin ingin menghapus produk '${productToDelete?.name}'? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmDelete"
    />

    <!-- Bulk Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showBulkDeleteDialog"
      title="Hapus Produk Terpilih?"
      :message="`Apakah Anda yakin ingin menghapus ${selectedProducts.length} produk terpilih? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus Semua"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmBulkDelete"
    />

    <!-- Import CSV Modal -->
    <ImportCsvModal
      v-model="showImportModal"
      @import="handleImportFile"
      @download-template="downloadImportTemplate"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from '@/components/tables/DataTable.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import FilterModal from '@/components/common/FilterModal.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ImportCsvModal from '@/components/common/ImportCsvModal.vue'
import { useProductsStore } from '@/stores/products'
import { useCategoriesStore } from '@/stores/categories'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useToast } from '@/composables/useToast'
import { usePermission } from '@/composables/usePermission'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import {
  downloadCsv,
  parseCsv,
  parseNumeric,
  readFileAsText,
} from '@/composables/useCsv'
import type { ProductInsert, ProductWithCategory } from '@/types/database'

const router = useRouter()
const productsStore = useProductsStore()
const categoriesStore = useCategoriesStore()
const settingsStore = useStoreSettingsStore()
const toast = useToast()
const { can } = usePermission()

const selectedProducts = ref<string[]>([])
const searchQuery = ref('')
const selectAllCheckbox = ref<HTMLInputElement | null>(null)
const showFilterModal = ref(false)
const showDeleteDialog = ref(false)
const showBulkDeleteDialog = ref(false)
const showImportModal = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showFilterModal, 'product-list-filter-modal')
useAutoNavigationStack(showDeleteDialog, 'product-delete-dialog')
useAutoNavigationStack(showBulkDeleteDialog, 'product-bulk-delete-dialog')
useAutoNavigationStack(showImportModal, 'product-import-modal')
const productToDelete = ref<any>(null)
const filters = ref({ category: '', status: '', stock: '' })
const statusFilter = ref('')

// Mobile state
const mobileSearch = ref('')
const mobileStockFilter = ref('all')
const mobilePage = ref(1)
const mobileLoading = ref(true)
const mobileExpanded = ref<string[]>([])
const mobilePerPage = 10

const mobileFilterChips = computed(() => {
  const products = productsStore.products
  return [
    { value: 'all', label: 'Semua', count: products.length },
    { value: 'low', label: 'Menipis', count: products.filter(p => p.stock > 0 && p.stock <= (p.minimum_stock || 10)).length },
    { value: 'out', label: 'Habis', count: products.filter(p => p.stock === 0).length },
  ]
})

const lowStockCount = computed(
  () => productsStore.products.filter(p => p.stock <= (p.minimum_stock || 10)).length
)

const mobileFilteredProducts = computed(() => {
  let result = productsStore.products

  if (mobileStockFilter.value === 'low') {
    result = result.filter(p => p.stock > 0 && p.stock <= (p.minimum_stock || 10))
  } else if (mobileStockFilter.value === 'out') {
    result = result.filter(p => p.stock === 0)
  }

  const q = mobileSearch.value.trim().toLowerCase()
  if (q) {
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q) ||
      (p.barcode || '').toLowerCase().includes(q)
    )
  }

  return [...result].sort((a, b) => a.name.localeCompare(b.name))
})

const mobileTotalPages = computed(() =>
  Math.max(1, Math.ceil(mobileFilteredProducts.value.length / mobilePerPage))
)

const mobilePaginatedProducts = computed(() =>
  mobileFilteredProducts.value.slice((mobilePage.value - 1) * mobilePerPage, mobilePage.value * mobilePerPage)
)

const toggleMobileExpand = (id: string) => {
  const idx = mobileExpanded.value.indexOf(id)
  if (idx === -1) mobileExpanded.value.push(id)
  else mobileExpanded.value.splice(idx, 1)
}

const stockTextClass = (product: any) => {
  const min = product.minimum_stock || 10
  if (product.stock === 0) return 'text-error-500'
  if (product.stock <= min) return 'text-warning-500'
  return 'text-gray-900 dark:text-white'
}

const stockBadgeClass = (product: any) => {
  const min = product.minimum_stock || 10
  if (product.stock === 0) return 'bg-error-500/10 text-error-600 border-error-500/20 dark:text-error-400'
  if (product.stock <= min) return 'bg-warning-500/10 text-warning-600 border-warning-500/20 dark:text-warning-400'
  return 'bg-success-500/10 text-success-600 border-success-500/20 dark:text-success-400'
}

const stockBadgeLabel = (product: any) => {
  const min = product.minimum_stock || 10
  if (product.stock === 0) return 'Habis'
  if (product.stock <= min) return 'Menipis'
  return 'Aman'
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0)

const formatCurrencyShort = (value: number) => {
  if (!value) return 'Rp 0'
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}jt`.replace('.0', '')
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}rb`
  }
  return `Rp ${value}`
}

// Category options for desktop dropdown
const categoryOptions = computed(() => [
  { value: '', label: 'Semua Kategori' },
  ...categoriesStore.categories.map(cat => ({
    value: cat.id,
    label: cat.name
  }))
])

// Computed untuk mengecek apakah semua produk dipilih
const allSelected = computed(() => {
  return productsStore.products.length > 0 && selectedProducts.value.length === productsStore.products.length
})

// Computed untuk mengecek apakah ada sebagian produk dipilih
const someSelected = computed(() => {
  return selectedProducts.value.length > 0 && selectedProducts.value.length < productsStore.products.length
})

// Watch untuk set indeterminate state
watchEffect(() => {
  if (selectAllCheckbox.value) {
    selectAllCheckbox.value.indeterminate = someSelected.value
  }
})

// Fungsi toggle select all
const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedProducts.value = []
  } else {
    selectedProducts.value = productsStore.products.map(p => p.id)
  }
}

// Terapkan filter kategori, status, dan stok
const applyFilters = (filterValues: any) => {
  filters.value = filterValues
}

// Format products untuk datatable (dengan filter diterapkan)
const formattedProducts = computed(() => {
  let result = productsStore.products

  // Filter kategori
  if (filters.value.category) {
    result = result.filter((p) => p.category_id === filters.value.category)
  }

  // Filter status
  if (filters.value.status) {
    result = result.filter((p) =>
      filters.value.status === 'Aktif' ? p.is_active : !p.is_active
    )
  }

  // Filter stok
  if (filters.value.stock) {
    result = result.filter((p) => {
      if (filters.value.stock === 'high') return p.stock > 10
      if (filters.value.stock === 'medium') return p.stock >= 1 && p.stock <= 10
      if (filters.value.stock === 'low') return p.stock === 0
      return true
    })
  }

  return result.map(product => ({
    ...product,
    category: product.category?.name || '-'
  }))
})

type ProductColumn = {
  key: string
  label: string
  sortable?: boolean
  width: string
  format?: 'date' | 'currency' | 'number' | ((value: any) => string)
}

const columns = computed<ProductColumn[]>(() => {
  const cols: ProductColumn[] = [
    { key: 'checkbox', label: 'Pilih', width: 'w-1/12' },
    { key: 'name', label: 'NAMA PRODUK', sortable: true, width: 'w-2/12' },
    { key: 'sku', label: 'SKU', sortable: true, width: 'w-1/12' },
    { key: 'category', label: 'KATEGORI', sortable: true, width: 'w-1/12' },
  ]
  // Kolom HPP hanya untuk role dengan hpp.read — tanpa permission nilainya NULL.
  if (can('hpp.read')) {
    cols.push({ key: 'price_buy', label: 'HARGA BELI', sortable: true, format: 'currency' as const, width: 'w-2/12' })
  }
  cols.push(
    { key: 'price_sell', label: 'HARGA JUAL', sortable: true, format: 'currency' as const, width: 'w-2/12' },
    { key: 'stock', label: 'STOK', sortable: true, width: 'w-1/12' },
  )
  return cols
})

onMounted(async () => {
  try {
    await Promise.all([
      productsStore.fetchProducts(),
      categoriesStore.fetchCategories()
    ])
  } catch (error) {
    console.error('Error loading data:', error)
    toast.error('Gagal!', 'Gagal memuat data. Silakan refresh halaman.')
  } finally {
    mobileLoading.value = false
  }
})

const addProduct = () => {
  router.push('/products/add')
}

const refreshData = () => {
  searchQuery.value = ''
  selectedProducts.value = []
  toast.success('Berhasil!', 'Data telah di-refresh')
}

const editProduct = (product: any) => {
  router.push(`/products/edit/${product.id}`)
}

const viewProduct = (product: any) => {
  router.push(`/products/${product.id}`)
}

const deleteProduct = async (product: any) => {
  productToDelete.value = product
  showDeleteDialog.value = true
}

const confirmDelete = async () => {
  if (!productToDelete.value) return

  try {
    await productsStore.deleteProduct(productToDelete.value.id)
    toast.success('Berhasil!', 'Produk berhasil dihapus')
  } catch (error) {
    console.error('Error deleting product:', error)
    toast.error('Gagal!', 'Gagal menghapus produk')
  } finally {
    productToDelete.value = null
  }
}

const bulkDelete = () => {
  showBulkDeleteDialog.value = true
}

const confirmBulkDelete = async () => {
  const count = selectedProducts.value.length
  try {
    await Promise.all(
      selectedProducts.value.map(id => productsStore.deleteProduct(id))
    )
    selectedProducts.value = []
    toast.success('Berhasil!', `${count} produk berhasil dihapus`)
  } catch (error) {
    console.error('Error deleting products:', error)
    toast.error('Gagal!', 'Gagal menghapus beberapa produk')
  }
}


const handleMenuAction = ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'detail':
      router.push(`/products/${row.id}`)
      break
    case 'edit':
      editProduct(row)
      break
    case 'outlet':
      toast.info('Info', `Atur per outlet: ${row.name}`)
      break
    case 'delete':
      deleteProduct(row)
      break
  }
}



const handleImport = () => {
  showImportModal.value = true
}

const handleExport = () => {
  exportCsv()
}

const handleCategoryChange = (category: string) => {
  filters.value.category = category
}

/* ============================================================
 * EXPORT CSV
 * ============================================================ */
const exportCsv = () => {
  const canReadHpp = can('hpp.read')
  const headers = [
    'Nama Produk',
    'SKU',
    'Barcode',
    'Kategori',
    ...(canReadHpp ? ['Harga Beli'] : []),
    'Harga Jual',
    'Stok',
    'Stok Minimum',
    'Status',
  ]
  const rows = formattedProducts.value.map((p) => [
    p.name,
    p.sku || '',
    p.barcode || '',
    p.category || '',
    ...(canReadHpp ? [p.price_buy] : []),
    p.price_sell,
    p.stock,
    p.minimum_stock ?? '',
    p.is_active ? 'Aktif' : 'Nonaktif',
  ])
  downloadCsv(`produk-${new Date().toISOString().slice(0, 10)}.csv`, [
    headers,
    ...rows,
  ])
  toast.success(
    'Berhasil!',
    `${rows.length} produk diekspor ke file CSV`,
  )
}

/* ============================================================
 * TEMPLATE IMPORT CSV
 * ============================================================ */
const downloadImportTemplate = () => {
  // Template import memuat kolom Harga Beli (gudang boleh menulis HPP),
  // jadi header template selalu lengkap — terpisah dari export daftar produk.
  const TEMPLATE_HEADERS = [
    'Nama Produk',
    'SKU',
    'Barcode',
    'Kategori',
    'Harga Beli',
    'Harga Jual',
    'Stok',
    'Stok Minimum',
    'Status',
  ]
  downloadCsv('template-import-produk.csv', [
    TEMPLATE_HEADERS,
    [
      'Contoh Produk',
      'SKU001',
      '8990000000001',
      'Kategori A',
      5000,
      7500,
      100,
      10,
      'Aktif',
    ],
  ])
  toast.success('Berhasil!', 'Template CSV berhasil diunduh')
}

/* ============================================================
 * IMPORT CSV
 * ============================================================ */
// Normalisasi nama kolom: hilangkan spasi, aksen opsional, lowercase.
const normalizeHeader = (h: string) =>
  h
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/\s+/g, '')

const findValue = (record: Record<string, string>, aliases: string[]) => {
  for (const alias of aliases) {
    if (record[alias] !== undefined) return record[alias]
  }
  return undefined
}

const handleImportFile = async (file: File, updateExisting: boolean) => {
  try {
    const text = await readFileAsText(file)
    const parsed = parseCsv(text)

    if (!parsed.headers || parsed.headers.length === 0) {
      throw new Error('File CSV kosong atau format tidak valid')
    }

    if (parsed.rows.length === 0) {
      throw new Error('Tidak ada data untuk diimpor')
    }

    // Petakan header asli -> normalized, supaya lookup via findValue
    // dengan kunci normalized bekerja pada record normalized.
    const normalizedRecords = parsed.rows.map((row) => {
      const out: Record<string, string> = {}
      parsed.headers.forEach((header, index) => {
        const key = normalizeHeader(header)
        if (key) out[key] = row[header] ?? ''
      })
      return out
    })

    const nameKey = ['namaproduk', 'nama', 'productname', 'name']
    const skuKey = ['sku', 'kode']
    const barcodeKey = ['barcode', 'kodebarcode']
    const categoryKey = ['kategori', 'category', 'kategorinama']
    const buyKey = ['hargabeli', 'purchaseprice', 'pricebuy', 'beli']
    const sellKey = ['hargajual', 'sellingprice', 'pricesell', 'jual']
    const stockKey = ['stok', 'stock', 'qty', 'jumlah']
    const minStockKey = ['stokminimum', 'minimumstock', 'minstock', 'min']
    const activeKey = ['status', 'aktif', 'isactive']

    // Map nama kategori -> id dari kategori yang sudah ada
    const categoryMap = new Map<string, string>()
    categoriesStore.categories.forEach((cat) => {
      categoryMap.set(cat.name.toLowerCase(), cat.id)
    })

    let created = 0
    let updated = 0
    let skipped = 0
    const errors: string[] = []

    // Untuk update: map SKU yang sudah ada -> produk
    const existingBySku = new Map<string, ProductWithCategory>()
    productsStore.products.forEach((p) => {
      if (p.sku) existingBySku.set(p.sku.toLowerCase(), p)
    })

    const importable: ProductInsert[] = []
    const updates: { id: string; data: ProductInsert }[] = []

    // Sinkronisasi stock_alerts: pasangan id produk -> minimum_stock.
    // Untuk produk baru, id baru diketahui setelah insert batch.
    const stockAlertsToSync: { product_id: string; minimum_stock: number }[] = []
    // Kunci pencocokan (SKU atau nama) -> minimum_stock untuk produk baru yang
    // akan diinsert, dipakai setelah insert untuk memetakan id hasil batch.
    const pendingMinStock = new Map<
      string,
      number
    >()

    for (let idx = 0; idx < normalizedRecords.length; idx++) {
      const row = normalizedRecords[idx]
      const rowNumber = idx + 2 // +2 karena header = baris 1

      const name = findValue(row, nameKey) ?? ''
      const sku = findValue(row, skuKey) ?? ''
      const barcode = findValue(row, barcodeKey) ?? ''
      const categoryName = findValue(row, categoryKey) ?? ''
      const buy = parseNumeric(findValue(row, buyKey) ?? '0')
      const sell = parseNumeric(findValue(row, sellKey) ?? '0')
      const stock = parseNumeric(findValue(row, stockKey) ?? '0')
      // Kolom stok minimum bersifat opsional: hanya dipakai bila CSV benar-benar
      // menyertakan nilai, agar tidak menimpa default 10 (atau stock_alerts yang
      // sudah ada) dengan 0 ketika kolomnya kosong/tidak ada.
      const minStockRaw = findValue(row, minStockKey)
      const hasMinStockValue =
        minStockRaw !== undefined && minStockRaw.trim() !== ''
      const minStock = hasMinStockValue
        ? parseNumeric(minStockRaw)
        : undefined
      const statusRaw = (findValue(row, activeKey) ?? 'aktif').toLowerCase()

      if (!name && !sku) {
        skipped++
        errors.push(
          `Baris ${rowNumber}: nama dan SKU kosong. Header file Anda mungkin tidak cocok dengan format yang diharapkan.`,
        )
        continue
      }

      // Status: aktif kecuali tertulis "nonaktif"/"tidak"/"0"/"false"
      const isActive = !['nonaktif', 'tidak', 'inactive', '0', 'false'].includes(
        statusRaw,
      )

      // Resolve kategori (buat jika belum ada)
      let categoryId: string | undefined
      if (categoryName) {
        const existing = categoryMap.get(categoryName.toLowerCase())
        if (existing) {
          categoryId = existing
        } else {
          try {
            const newCat = await categoriesStore.createCategory({
              name: categoryName.trim(),
            })
            categoryId = newCat.id
            categoryMap.set(categoryName.toLowerCase(), newCat.id)
          } catch (e: any) {
            errors.push(`Baris ${rowNumber}: gagal membuat kategori "${categoryName}" — ${e.message}`)
            skipped++
            continue
          }
        }
      }

      const payload: ProductInsert = {
        name: name.trim(),
        sku: sku || undefined,
        barcode: barcode || undefined,
        category_id: categoryId,
        price_buy: buy,
        price_sell: sell,
        stock: stock,
        // Hanya kirim bila CSV menyertakan nilai; jika undefined, DB memakai default 10.
        minimum_stock: minStock,
        is_active: isActive,
      }

      // Cek duplikat di file itu sendiri (by SKU atau nama)
      const existing = sku
        ? existingBySku.get(sku.toLowerCase())
        : productsStore.products.find((p) => p.name.toLowerCase() === name.trim().toLowerCase())

      if (existing && updateExisting) {
        updates.push({ id: existing.id, data: payload })
        // Sinkronkan stock_alerts hanya bila CSV menyertakan nilai minimum stok.
        if (minStock !== undefined) {
          stockAlertsToSync.push({ product_id: existing.id, minimum_stock: minStock })
        }
        existingBySku.set(sku.toLowerCase(), existing)
      } else if (existing && !updateExisting) {
        skipped++
        errors.push(`Baris ${rowNumber}: SKU "${sku}" sudah ada, dilewati (update nonaktif)`)
      } else {
        importable.push(payload)
        // Tandai SKU sebagai sudah diproses di file ini agar baris berikutnya
        // dengan SKU sama dianggap duplikat (bukan dibuat dua kali).
        if (sku) {
          existingBySku.set(sku.toLowerCase(), {
            id: '__pending__',
            name: name.trim(),
            sku,
          } as unknown as ProductWithCategory)
        }
        // Catat min stock untuk sinkronisasi setelah id produk diketahui.
        if (minStock !== undefined) {
          const key = sku
            ? `sku:${sku.toLowerCase()}`
            : `name:${name.trim().toLowerCase()}`
          pendingMinStock.set(key, minStock)
        }
      }
    }

    // Proses update
    for (const { id, data } of updates) {
      try {
        await productsStore.updateProduct(id, data)
        updated++
      } catch (e: any) {
        errors.push(`Gagal update produk ${data.name}: ${e.message}`)
      }
    }

    // Proses insert
    if (importable.length > 0) {
      try {
        const createdBatch = await productsStore.createProducts(importable)
        created += createdBatch.length
        // Petakan produk baru hasil batch ke nilai min stock dari CSV.
        for (const prod of createdBatch) {
          const key = prod.sku
            ? `sku:${prod.sku.toLowerCase()}`
            : `name:${prod.name.toLowerCase()}`
          const minStockValue = pendingMinStock.get(key)
          if (minStockValue !== undefined) {
            stockAlertsToSync.push({
              product_id: prod.id,
              minimum_stock: minStockValue,
            })
          }
        }
      } catch (e: any) {
        errors.push(`Gagal impor ${importable.length} produk baru: ${e.message}`)
      }
    }

    // Sinkronkan stock_alerts agar notifikasi stok menipis mengikuti nilai CSV.
    if (stockAlertsToSync.length > 0) {
      try {
        await productsStore.syncMinimumStocks(stockAlertsToSync)
      } catch (e: any) {
        errors.push(`Gagal menyinkronkan stok minimum: ${e.message}`)
      }
    }

    // Refresh data
    await Promise.all([
      productsStore.fetchProducts(),
      categoriesStore.fetchCategories(),
    ])

    const summaryParts = [
      `${created} produk baru`,
      `${updated} diperbarui`,
      `${skipped} dilewati`,
    ]

    if (errors.length === 0) {
      toast.success('Berhasil!', `Import selesai: ${summaryParts.join(', ')}`)
    } else {
      // Tampilkan hingga 3 error pertama agar user tahu penyebabnya
      const errorPreview = errors.slice(0, 3).join(' | ')
      const extra = errors.length > 3 ? ` (+${errors.length - 3} lainnya)` : ''
      toast.warning(
        'Selesai dengan catatan',
        `${summaryParts.join(', ')}. ${errors.length} masalah: ${errorPreview}${extra}`,
      )
    }

    showImportModal.value = false
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal mengimpor file CSV')
    showImportModal.value = false
  }
}
</script>
