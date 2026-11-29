<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Daftar Kategori" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Daftar Kategori" :subtitle="categoriesStore.categories.length + ' Kategori'">
      <template #actions>
        <button
          v-can="'product.write'"
          @click="addCategory"
          class="shrink-0 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
        >
          + Tambah
        </button>
      </template>
    </MobileScreenHeader>

    <!-- Mobile View: Search & Cards -->
      <div class="mt-4 space-y-2.5 pb-28 md:hidden">

        <!-- Search Bar -->
        <div class="relative">
          <svg class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Cari nama kategori..."
            class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <!-- Summary Stats -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Total Kategori</p>
            <p class="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{{ filteredCategories.length }}</p>
          </div>
          <div class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Total Produk</p>
            <p class="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">{{ totalProducts }}</p>
          </div>
        </div>

        <!-- Empty state -->
        <div
          v-if="paginatedCategories.length === 0"
          class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800"
        >
          <p>{{ searchQuery ? 'Kategori tidak ditemukan.' : 'Belum ada kategori.' }}</p>
          <p class="mt-1">
            {{ searchQuery ? 'Coba kata kunci lain.' : 'Tambahkan kategori pertama Anda.' }}
          </p>
        </div>

        <!-- Category cards -->
        <div v-else class="space-y-2.5">
          <div
            v-for="category in paginatedCategories"
            :key="category.id"
            class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] transition active:scale-[0.99] dark:bg-slate-800 dark:shadow-none"
          >
            <div class="flex items-center justify-between gap-3">
              <button type="button" class="min-w-0 flex-1 text-left" @click="viewCategory(category)">
                <span class="block truncate text-sm font-extrabold text-slate-900 dark:text-white">{{ category.name }}</span>
                <span class="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {{ category.productCount }} produk
                  <template v-if="category.description"> · {{ category.description }}</template>
                </span>
              </button>

              <div class="flex shrink-0 items-center gap-1.5">
                <button
                  v-can="'product.write'"
                  type="button"
                  @click="editCategory(category)"
                  class="rounded-xl bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-600 active:scale-95 dark:bg-blue-500/15 dark:text-blue-400"
                >
                  Edit
                </button>
                <button
                  v-can="'product.write'"
                  type="button"
                  @click="deleteCategory(category)"
                  class="rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 active:scale-95 dark:bg-rose-500/15 dark:text-rose-400"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="filteredCategories.length > 0" class="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            {{ paginationInfo }}
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="previousPage"
              :disabled="currentPage === 1"
              :class="[
                'flex h-8 w-8 items-center justify-center rounded-xl border transition active:scale-95',
                currentPage === 1
                  ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              ]"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span class="text-xs font-bold text-slate-900 dark:text-white">
              {{ currentPage }} / {{ totalPages }}
            </span>
            <button
              @click="nextPage"
              :disabled="currentPage === totalPages"
              :class="[
                'flex h-8 w-8 items-center justify-center rounded-xl border transition active:scale-95',
                currentPage === totalPages
                  ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              ]"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Desktop DataTable -->
      <DataTable
        class="hidden md:block"
        :columns="columns"
        :data="categoriesWithProductCount"
        :per-page="10"
        :searchable="true"

        :show-filter="false"
        :show-add-button="can('product.write')"
        add-button-text="Tambah Kategori"
        title="Kategori Produk"
        :subtitle="`${settingsStore.storeSubtitle} - ${categoriesStore.categories.length} Kategori`"
        :show-import-button="true"
        :show-export-button="true"
        @add-click="addCategory"
        @menu-action="handleMenuAction"
        @import-click="handleImport"
        @export-click="handleExport"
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
              Nama Kategori
            </span>
          </div>
        </template>

        <template #mobile-summary="{ row }">
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <input
              type="checkbox"
              v-model="selectedCategories"
              :value="row.id"
              class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500 flex-shrink-0"
              @click.stop
            />
            <div class="min-w-0 flex-1">
              <p class="font-medium text-gray-900 truncate dark:text-white">{{ row.name }}</p>
              <p class="text-xs text-gray-500 truncate dark:text-gray-400">{{ row.productCount }} produk</p>
            </div>
          </div>
        </template>

        <template #cell-checkbox="{ row }">
          <input
            type="checkbox"
            v-model="selectedCategories"
            :value="row.id"
            class="h-4 w-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
          />
        </template>

        <template #cell-description="{ value }">
          <span v-if="value" class="text-gray-800 dark:text-white/90">{{ value }}</span>
          <span v-else class="text-gray-400 dark:text-gray-600">-</span>
        </template>

        <template #cell-productCount="{ value }">
          <span class="text-gray-800 dark:text-white/90">{{ value }} produk</span>
        </template>

        <template #actions>
          <div v-if="selectedCategories.length > 0" class="flex items-center gap-2">
            <span class="text-sm text-gray-600 dark:text-gray-400">
              {{ selectedCategories.length }} dipilih
            </span>
            <button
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
                @click="viewCategory(row)"
                class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                title="Detail"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </button>
              <button
                v-can="'product.write'"
                @click="editCategory(row)"
                class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                title="Edit"
              >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              v-can="'product.write'"
              @click="deleteCategory(row)"
              class="rounded-lg p-2 text-error-600 hover:bg-error-50 dark:text-error-500 dark:hover:bg-error-500/15"
              title="Hapus"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </template>
      </DataTable>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showDeleteDialog"
      title="Hapus Kategori?"
      :message="`Apakah Anda yakin ingin menghapus kategori '${categoryToDelete?.name}'? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmDelete"
    />

    <!-- Bulk Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showBulkDeleteDialog"
      title="Hapus Kategori Terpilih?"
      :message="`Apakah Anda yakin ingin menghapus ${selectedCategories.length} kategori terpilih? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus Semua"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmBulkDelete"
    />

    <!-- Import CSV Modal -->
    <ImportCsvModal
      v-model="showImportModal"
      :accepted-hint="'.csv — kolom: Nama Kategori, Deskripsi'"
      @import="handleImportFile"
      @download-template="downloadImportTemplate"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from '@/components/tables/DataTable.vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ImportCsvModal from '@/components/common/ImportCsvModal.vue'
import { useCategoriesStore } from '@/stores/categories'
import { useProductsStore } from '@/stores/products'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useToast } from '@/composables/useToast'
import { usePermission } from '@/composables/usePermission'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import {
  downloadCsv,
  parseCsv,
  readFileAsText,
} from '@/composables/useCsv'
import type { CategoryInsert } from '@/types/database'

const router = useRouter()
const categoriesStore = useCategoriesStore()
const productsStore = useProductsStore()
const settingsStore = useStoreSettingsStore()
const toast = useToast()
const { can } = usePermission()

const selectedCategories = ref<string[]>([])
const selectAllCheckbox = ref<HTMLInputElement | null>(null)
const showDeleteDialog = ref(false)
const showBulkDeleteDialog = ref(false)
const showImportModal = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showDeleteDialog, 'category-delete-dialog')
useAutoNavigationStack(showBulkDeleteDialog, 'category-bulk-delete-dialog')
useAutoNavigationStack(showImportModal, 'category-import-modal')
const categoryToDelete = ref<any>(null)

// Mobile states
const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)

const allSelected = computed(() => {
  return categoriesStore.categories.length > 0 && selectedCategories.value.length === categoriesStore.categories.length
})

const someSelected = computed(() => {
  return selectedCategories.value.length > 0 && selectedCategories.value.length < categoriesStore.categories.length
})

watchEffect(() => {
  if (selectAllCheckbox.value) {
    selectAllCheckbox.value.indeterminate = someSelected.value
  }
})

const toggleSelectAll = () => {
  if (allSelected.value) {
    selectedCategories.value = []
  } else {
    selectedCategories.value = categoriesStore.categories.map(c => c.id)
  }
}

const columns = [
  { key: 'checkbox', label: 'Pilih', width: 'w-1/12' },
  { key: 'name', label: 'NAMA KATEGORI', sortable: true, width: 'w-4/12' },
  { key: 'description', label: 'DESKRIPSI', sortable: true, width: 'w-5/12' },
  { key: 'productCount', label: 'JUMLAH PRODUK', sortable: true, width: 'w-2/12' },
]

const categoriesWithProductCount = computed(() => {
  return categoriesStore.categories.map(category => ({
    ...category,
    productCount: productsStore.products.filter(p => p.category_id === category.id).length
  }))
})

const totalProducts = computed(() => {
  return productsStore.products.length
})

// Mobile computed properties
const filteredCategories = computed(() => {
  if (!searchQuery.value) return categoriesWithProductCount.value
  
  const query = searchQuery.value.toLowerCase()
  return categoriesWithProductCount.value.filter(category =>
    category.name.toLowerCase().includes(query) ||
    (category.description && category.description.toLowerCase().includes(query))
  )
})

const totalPages = computed(() => Math.ceil(filteredCategories.value.length / itemsPerPage.value))

const paginatedCategories = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredCategories.value.slice(start, end)
})

const paginationInfo = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value + 1
  const end = Math.min(currentPage.value * itemsPerPage.value, filteredCategories.value.length)
  return `${start}-${end} dari ${filteredCategories.value.length}`
})

onMounted(async () => {
  try {
    await Promise.all([
      categoriesStore.fetchCategories(),
      productsStore.fetchProducts()
    ])
  } catch (error) {
    console.error('Error loading data:', error)
    toast.info('Info', 'Gagal memuat data. Silakan refresh halaman.')
  }
})

// Mobile functions
const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const addCategory = () => {
  router.push('/categories/add')
}

const editCategory = (category: any) => {
  router.push(`/categories/edit/${category.id}`)
}

const viewCategory = (category: any) => {
  router.push(`/categories/${category.id}`)
}

const deleteCategory = async (category: any) => {
  categoryToDelete.value = category
  showDeleteDialog.value = true
}

const confirmDelete = async () => {
  if (!categoryToDelete.value) return

  try {
    await categoriesStore.deleteCategory(categoryToDelete.value.id)
    toast.success('Berhasil!', 'Kategori berhasil dihapus')
  } catch (error) {
    console.error('Error deleting category:', error)
    toast.error('Gagal!', 'Gagal menghapus kategori')
  } finally {
    categoryToDelete.value = null
  }
}

const bulkDelete = () => {
  showBulkDeleteDialog.value = true
}

const confirmBulkDelete = async () => {
  const count = selectedCategories.value.length
  try {
    await Promise.all(
      selectedCategories.value.map(id => categoriesStore.deleteCategory(id))
    )
    selectedCategories.value = []
    toast.success('Berhasil!', `${count} kategori berhasil dihapus`)
  } catch (error) {
    console.error('Error deleting categories:', error)
    toast.error('Gagal!', 'Gagal menghapus beberapa kategori')
  }
}

const handleMenuAction = ({ action, row }: { action: string; row: any }) => {
  switch (action) {
    case 'detail':
      viewCategory(row)
      break
    case 'edit':
      editCategory(row)
      break
    case 'delete':
      deleteCategory(row)
      break
  }
}

const handleImport = () => {
  showImportModal.value = true
}

const handleExport = () => {
  exportCsv()
}

/* ============================================================
 * EXPORT CSV
 * ============================================================ */
const EXPORT_HEADERS = ['Nama Kategori', 'Deskripsi']

const exportCsv = () => {
  const rows = categoriesStore.categories.map((c) => [c.name, c.description || ''])
  downloadCsv(`kategori-${new Date().toISOString().slice(0, 10)}.csv`, [
    EXPORT_HEADERS,
    ...rows,
  ])
  toast.success('Berhasil!', `${rows.length} kategori diekspor ke file CSV`)
}

/* ============================================================
 * TEMPLATE IMPORT CSV
 * ============================================================ */
const downloadImportTemplate = () => {
  downloadCsv('template-import-kategori.csv', [
    EXPORT_HEADERS,
    ['Contoh Kategori', 'Deskripsi contoh'],
  ])
  toast.success('Berhasil!', 'Template CSV berhasil diunduh')
}

/* ============================================================
 * IMPORT CSV
 * ============================================================ */
const normalizeHeader = (h: string) =>
  h
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/\s+/g, '')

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

    // Normalisasi header baris pertama
    const normalizedRecords = parsed.rows.map((row) => {
      const out: Record<string, string> = {}
      parsed.headers.forEach((header, index) => {
        const key = normalizeHeader(header)
        if (key) out[key] = row[header] ?? ''
      })
      return out
    })

    const nameKeys = ['namakategori', 'nama', 'categoryname', 'name', 'kategori']
    const descKeys = ['deskripsi', 'description', 'desc', 'keterangan']

    const findValue = (record: Record<string, string>, keys: string[]) => {
      for (const key of keys) {
        if (record[key] !== undefined) return record[key]
      }
      return undefined
    }

    const existingNames = new Set(
      categoriesStore.categories.map((c) => c.name.toLowerCase()),
    )

    const importable: CategoryInsert[] = []
    let created = 0
    let skipped = 0
    const errors: string[] = []

    for (let idx = 0; idx < normalizedRecords.length; idx++) {
      const row = normalizedRecords[idx]
      const rowNumber = idx + 2

      const name = (findValue(row, nameKeys) ?? '').trim()
      const description = (findValue(row, descKeys) ?? '').trim()

      if (!name) {
        skipped++
        errors.push(
          `Baris ${rowNumber}: nama kategori kosong. Header file Anda mungkin tidak cocok dengan format yang diharapkan.`,
        )
        continue
      }

      const nameLower = name.toLowerCase()

      if (existingNames.has(nameLower)) {
        skipped++
        errors.push(`Baris ${rowNumber}: kategori "${name}" sudah ada, dilewati`)
        continue
      }

      importable.push({ name, description: description || undefined })
      existingNames.add(nameLower)
    }

    for (const cat of importable) {
      try {
        await categoriesStore.createCategory(cat)
        created++
      } catch (e: any) {
        errors.push(`Gagal membuat kategori "${cat.name}": ${e.message}`)
      }
    }

    // Refresh kategori
    await categoriesStore.fetchCategories()

    if (errors.length === 0) {
      toast.success('Berhasil!', `Import selesai: ${created} kategori baru, ${skipped} dilewati`)
    } else {
      toast.warning(
        'Selesai dengan catatan',
        `${created} kategori baru, ${skipped} dilewati. ${errors.length} masalah: ${errors[0]}`,
      )
    }

    showImportModal.value = false
  } catch (error: any) {
    toast.error('Gagal!', error.message || 'Gagal mengimpor file CSV')
    showImportModal.value = false
  }
}
</script>
