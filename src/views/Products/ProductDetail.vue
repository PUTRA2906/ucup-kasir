<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Detail Produk" class="hidden md:block" />

    <MobileScreenHeader title="Detail Produk" subtitle="Informasi lengkap produk" />

    <div v-if="loading" class="space-y-6">
      <LoadingSkeleton type="card" />
      <LoadingSkeleton type="card" />
    </div>

    <div v-else-if="product" class="space-y-4 md:space-y-6">
      <!-- Mobile Layout -->
      <div class="space-y-3 md:hidden">
        <!-- Identitas Produk -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <h2 class="break-words text-sm font-extrabold text-slate-900 dark:text-white">{{ product.name }}</h2>
              <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {{ product.sku || 'Tanpa kode' }} · {{ product.category?.name || 'Tanpa Kategori' }}
              </p>
            </div>
            <span
              class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold"
              :class="product.is_active
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'"
            >
              {{ product.is_active ? 'Aktif' : 'Nonaktif' }}
            </span>
          </div>
        </div>

        <!-- Harga -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Harga</h2>
          <div class="mt-1 divide-y divide-slate-100 text-xs dark:divide-slate-700/60">
            <!-- Harga Beli (hanya untuk hpp.read) -->
            <div v-if="can('hpp.read')" class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Harga Beli</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">
                Rp {{ formatNumber(product.price_buy) }}
              </span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Harga Jual</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">
                Rp {{ formatNumber(product.price_sell) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Stok -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Stok</h2>
          <div class="mt-1 divide-y divide-slate-100 text-xs dark:divide-slate-700/60">
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Stok Tersedia</span>
              <span class="flex items-center gap-1.5 text-right font-bold text-slate-900 dark:text-white">
                {{ product.stock }}
                <span
                  class="rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                  :class="product.stock > 10
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : product.stock > 0
                      ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'"
                >
                  {{ product.stock > 10 ? 'Aman' : product.stock > 0 ? 'Menipis' : 'Habis' }}
                </span>
              </span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Kategori</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ product.category?.name || '-' }}</span>
            </div>
          </div>
        </div>

        <!-- Informasi Tambahan -->
        <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Informasi Tambahan</h2>
          <div class="mt-1 divide-y divide-slate-100 text-xs dark:divide-slate-700/60">
            <div v-if="product.barcode" class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Barcode</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ product.barcode }}</span>
            </div>
            <div v-if="product.description" class="flex items-start justify-between gap-3 py-2.5">
              <span class="shrink-0 text-slate-500 dark:text-slate-400">Deskripsi</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ product.description }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Dibuat</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDateShort(product.created_at) }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 py-2.5">
              <span class="text-slate-500 dark:text-slate-400">Diupdate</span>
              <span class="text-right font-bold text-slate-900 dark:text-white">{{ formatDateShort(product.updated_at) }}</span>
            </div>
          </div>
        </div>

        <!-- Actions Mobile -->
        <div class="flex flex-col gap-2.5 pb-4 pt-1">
          <button
            @click="router.push(`/products/edit/${productId}`)"
            class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          >
            Edit Produk
          </button>
          <button
            @click="showDeleteDialog = true"
            class="w-full rounded-2xl border border-rose-200 py-3 text-xs font-bold text-rose-600 active:scale-95 dark:border-rose-500/30 dark:text-rose-400"
          >
            Hapus Produk
          </button>
        </div>
      </div>

      <!-- Desktop Layout -->
      <ComponentCard title="Informasi Produk" desc="Detail lengkap produk" class="hidden md:block">
        <div class="space-y-6">
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Nama Produk</label>
              <p class="mt-1 text-base font-semibold text-gray-900 dark:text-white">{{ product.name }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">SKU</label>
              <p class="mt-1 text-base text-gray-900 dark:text-white">{{ product.sku || '-' }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Kategori</label>
              <p class="mt-1 text-base text-gray-900 dark:text-white">{{ product.category?.name || '-' }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Barcode</label>
              <p class="mt-1 text-base text-gray-900 dark:text-white">{{ product.barcode || '-' }}</p>
            </div>

            <div v-if="can('hpp.read')">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Harga Beli</label>
              <p class="mt-1 text-base font-semibold text-gray-900 dark:text-white">
                Rp {{ formatNumber(product.price_buy) }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Harga Jual</label>
              <p class="mt-1 text-base font-semibold text-success-600 dark:text-success-500">
                Rp {{ formatNumber(product.price_sell) }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Stok</label>
              <p
                :class="[
                  'mt-1 text-base font-semibold',
                  product.stock > 10
                    ? 'text-success-600 dark:text-success-500'
                    : product.stock > 0
                      ? 'text-warning-600 dark:text-warning-500'
                      : 'text-error-600 dark:text-error-500',
                ]"
              >
                {{ product.stock }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Status</label>
              <span
                :class="[
                  'mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium',
                  product.is_active
                    ? 'bg-success-100 text-success-700 dark:bg-success-900 dark:text-success-400'
                    : 'bg-error-100 text-error-700 dark:bg-error-900 dark:text-error-400',
                ]"
              >
                {{ product.is_active ? 'Aktif' : 'Tidak Aktif' }}
              </span>
            </div>
          </div>

          <div v-if="product.description">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Deskripsi</label>
            <p class="mt-1 text-base text-gray-900 dark:text-white">{{ product.description }}</p>
          </div>

          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Dibuat Pada</label>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {{ formatDate(product.created_at) }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-400">Terakhir Diupdate</label>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {{ formatDate(product.updated_at) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Actions Desktop -->
        <div class="mt-6 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end dark:border-gray-800">
          <button
            @click="showDeleteDialog = true"
            class="inline-flex w-full items-center justify-center rounded-lg border border-error-500 bg-transparent px-5 py-3 text-sm font-medium text-error-600 hover:bg-error-50 focus:outline-hidden focus:ring-3 focus:ring-error-500/30 sm:w-auto sm:py-2.5 dark:text-error-500 dark:hover:bg-error-500/15"
          >
            Hapus Produk
          </button>
          <button
            @click="router.push(`/products/edit/${productId}`)"
            class="inline-flex w-full items-center justify-center rounded-lg bg-brand-500 px-5 py-3 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 sm:w-auto sm:py-2.5"
          >
            Edit Produk
          </button>
          <button
            @click="navigateBackTo(router, '/products')"
            class="hidden rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 sm:inline-flex dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
          >
            Kembali
          </button>
        </div>
      </ComponentCard>
    </div>

    <div v-else class="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
      <p class="text-gray-600 dark:text-gray-400">Produk tidak ditemukan</p>
      <button
        @click="navigateBackTo(router, '/products')"
        class="mt-4 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
      >
        Kembali ke Daftar Produk
      </button>
    </div>

    <!-- Delete Confirmation Dialog -->
    <ConfirmDialog
      v-model="showDeleteDialog"
      title="Hapus Produk?"
      :message="`Apakah Anda yakin ingin menghapus produk '${product?.name}'? Tindakan ini tidak dapat dibatalkan.`"
      confirm-text="Ya, Hapus"
      cancel-text="Batal"
      variant="danger"
      @confirm="confirmDelete"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { navigateBackTo } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import LoadingSkeleton from '@/components/common/LoadingSkeleton.vue'
import { useProductsStore } from '@/stores/products'
import { useToast } from '@/composables/useToast'
import { usePermission } from '@/composables/usePermission'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'

const router = useRouter()
const route = useRoute()
const productsStore = useProductsStore()
const toast = useToast()
const { can } = usePermission()

const productId = route.params.id as string
const product = ref<any>(null)
const loading = ref(true)
const showDeleteDialog = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showDeleteDialog, 'product-detail-delete-dialog')

const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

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

const formatDateShort = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const confirmDelete = async () => {
  try {
    await productsStore.deleteProduct(productId)
    toast.success('Berhasil!', 'Produk berhasil dihapus')
    navigateBackTo(router, '/products')
  } catch (error) {
    console.error('Error deleting product:', error)
    toast.error('Gagal!', 'Gagal menghapus produk')
  }
}

onMounted(async () => {
  try {
    product.value = await productsStore.getProduct(productId)
  } catch (error) {
    console.error('Error loading product:', error)
    toast.error('Gagal!', 'Gagal memuat data produk')
  } finally {
    loading.value = false
  }
})
</script>
