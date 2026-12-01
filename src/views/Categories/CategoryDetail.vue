<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Detail Kategori" class="hidden md:block" />

    <MobileScreenHeader title="Detail Kategori" />

    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="text-center">
        <svg class="mx-auto h-12 w-12 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="mt-4 text-sm text-gray-600 dark:text-gray-400">Memuat data kategori...</p>
      </div>
    </div>

    <div v-else-if="category" class="space-y-3 md:space-y-6">
      <!-- Mobile Detail -->
      <div class="space-y-3 md:hidden">
        <!-- Identitas Kategori -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <h2 class="break-words text-sm font-extrabold text-slate-900 dark:text-white">{{ category.name }}</h2>
              <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {{ category.description || 'Tidak ada deskripsi' }}
              </p>
            </div>
            <span class="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              {{ productCount }} produk
            </span>
          </div>
        </div>

        <!-- Informasi Kategori -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Informasi Kategori</h2>
          <div class="mt-1 divide-y divide-slate-100 text-xs dark:divide-slate-700/60">
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Nama Kategori</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ category.name }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Jumlah Produk</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ productCount }} produk</span>
            </div>
            <div v-if="category.description" class="flex items-start justify-between gap-3 py-2.5">
              <span class="shrink-0 text-slate-500 dark:text-slate-400">Deskripsi</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ category.description }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Dibuat</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDate(category.created_at) }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Diupdate</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDate(category.updated_at) }}</span>
            </div>
          </div>
        </div>

        <!-- Actions Mobile -->
        <div class="flex flex-col gap-2.5 pb-4 pt-1">
          <button
            @click="router.push(`/categories/edit/${categoryId}`)"
            class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          >
            Edit Kategori
          </button>
          <button
            @click="showDeleteDialog = true"
            class="w-full rounded-2xl border border-rose-200 py-3 text-xs font-bold text-rose-600 active:scale-95 dark:border-rose-500/30 dark:text-rose-400"
          >
            Hapus Kategori
          </button>
        </div>
      </div>

      <!-- Info Card (Desktop) -->
      <ComponentCard class="hidden md:block" title="Informasi Kategori" desc="Detail lengkap kategori">
        <div class="space-y-6">
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Nama Kategori</label>
              <p class="mt-1 text-base font-semibold text-gray-900 dark:text-white">{{ category.name }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Jumlah Produk</label>
              <p class="mt-1 text-base font-semibold text-brand-600 dark:text-brand-500">
                {{ productCount }} produk
              </p>
            </div>
          </div>

          <div v-if="category.description">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Deskripsi</label>
            <p class="mt-1 text-base text-gray-900 dark:text-white">{{ category.description }}</p>
          </div>

          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Dibuat Pada</label>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {{ formatDate(category.created_at) }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Terakhir Diupdate</label>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {{ formatDate(category.updated_at) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-6 flex gap-3 border-t border-gray-100 pt-6 dark:border-gray-800">
          <button
            @click="router.push(`/categories/edit/${categoryId}`)"
            class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30"
          >
            Edit Kategori
          </button>
          <button
            @click="showDeleteDialog = true"
            class="rounded-lg border border-error-500 bg-transparent px-5 py-2.5 text-sm font-medium text-error-600 hover:bg-error-50 focus:outline-hidden focus:ring-3 focus:ring-error-500/30 dark:text-error-500 dark:hover:bg-error-500/15"
          >
            Hapus Kategori
          </button>
          <button
            @click="navigateBackTo(router, '/categories')"
            class="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
          >
            Kembali
          </button>
        </div>
      </ComponentCard>
    </div>

    <div v-else class="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
      <p class="text-gray-600 dark:text-gray-400">Kategori tidak ditemukan</p>
      <button
        @click="navigateBackTo(router, '/categories')"
        class="mt-4 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        Kembali ke Daftar Kategori
      </button>
    </div>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showDeleteDialog"
      title="Hapus Kategori?"
      :message="`Apakah Anda yakin ingin menghapus kategori '${category?.name}'? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmDelete"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { navigateBackTo } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { useCategoriesStore } from '@/stores/categories'
import { useProductsStore } from '@/stores/products'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'

const router = useRouter()
const route = useRoute()
const categoriesStore = useCategoriesStore()
const productsStore = useProductsStore()
const toast = useToast()

const categoryId = route.params.id as string
const category = ref<any>(null)
const loading = ref(true)
const showDeleteDialog = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showDeleteDialog, 'category-detail-delete-dialog')

const productCount = computed(() => {
  return productsStore.products.filter(p => p.category_id === categoryId).length
})

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const confirmDelete = async () => {
  try {
    await categoriesStore.deleteCategory(categoryId)
    toast.success('Berhasil!', 'Kategori berhasil dihapus')
    navigateBackTo(router, '/categories')
  } catch (error) {
    console.error('Error deleting category:', error)
    toast.error('Gagal!', 'Gagal menghapus kategori')
  }
}

onMounted(async () => {
  try {
    await productsStore.fetchProducts()
    category.value = await categoriesStore.getCategory(categoryId)
  } catch (error) {
    console.error('Error loading category:', error)
    toast.error('Gagal!', 'Gagal memuat data kategori')
  } finally {
    loading.value = false
  }
})
</script>
