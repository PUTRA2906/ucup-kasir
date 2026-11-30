<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Pengaturan Produk" class="hidden md:block" />

    <!-- ===== MOBILE HEADER ===== -->
    <MobileScreenHeader title="Pengaturan Produk" back-to="/products" />

    <!-- ===== MOBILE VIEW ===== -->
    <div class="mt-4 space-y-3 pb-28 md:hidden">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Kategori</h2>
        <button
          v-can="'product.write'"
          type="button"
          @click="openAdd"
          class="flex shrink-0 items-center rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
        >
          + Tambah
        </button>
      </div>

      <!-- Loading -->
      <div
        v-if="loading"
        class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700 dark:bg-slate-800 dark:shadow-none"
      >
        <div v-for="i in 4" :key="i" class="animate-pulse p-3.5">
          <div class="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-700"></div>
          <div class="mt-1.5 h-2.5 w-1/3 rounded bg-slate-100 dark:bg-slate-700/60"></div>
        </div>
      </div>

      <!-- Category list -->
      <section
        v-else
        class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700 dark:bg-slate-800 dark:shadow-none"
      >
        <div
          v-for="category in categoriesWithCount"
          :key="category.id"
          class="flex items-center gap-2 p-3.5"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-bold text-slate-900 dark:text-white">
              {{ category.name }}
            </span>
            <span class="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
              {{ category.productCount }} produk
            </span>
          </span>
          <button
            v-can="'product.write'"
            type="button"
            @click="openEdit(category)"
            class="shrink-0 rounded-xl bg-blue-50 px-3 py-1.5 font-bold text-blue-600 transition active:scale-95 dark:bg-blue-500/15 dark:text-blue-400"
          >
            Edit
          </button>
          <button
            v-if="category.productCount === 0"
            v-can="'product.write'"
            type="button"
            @click="removeCategory(category)"
            class="shrink-0 rounded-xl bg-rose-50 px-3 py-1.5 font-bold text-rose-600 transition active:scale-95 dark:bg-rose-500/15 dark:text-rose-400"
          >
            Hapus
          </button>
        </div>

        <p
          v-if="categoriesWithCount.length === 0"
          class="p-4 text-center text-slate-500 dark:text-slate-400"
        >
          Belum ada kategori.
        </p>
      </section>
    </div>

    <!-- ===== DESKTOP VIEW ===== -->
    <div class="hidden md:block">
      <ComponentCard title="Pengaturan Produk" desc="Kelola kategori produk toko Anda">
        <div class="flex items-center justify-between">
          <p class="text-sm font-semibold text-gray-700 dark:text-gray-300">Kategori</p>
          <button
            v-can="'product.write'"
            type="button"
            @click="openAdd"
            class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            + Tambah Kategori
          </button>
        </div>

        <div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-white/[0.03]">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Nama Kategori
                </th>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Deskripsi
                </th>
                <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Jumlah Produk
                </th>
                <th class="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 bg-white dark:divide-gray-800 dark:bg-transparent">
              <tr v-for="category in categoriesWithCount" :key="category.id">
                <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                  {{ category.name }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                  {{ category.description || '-' }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                  {{ category.productCount }} produk
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      v-can="'product.write'"
                      type="button"
                      @click="openEdit(category)"
                      class="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:hover:bg-blue-500/25"
                    >
                      Edit
                    </button>
                    <button
                      v-if="category.productCount === 0"
                      v-can="'product.write'"
                      type="button"
                      @click="removeCategory(category)"
                      class="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:hover:bg-rose-500/25"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!loading && categoriesWithCount.length === 0">
                <td colspan="4" class="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  Belum ada kategori.
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="4" class="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  Memuat kategori...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </ComponentCard>
    </div>

    <!-- ===== ADD / EDIT CATEGORY SHEET ===== -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showSheet"
          class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
          @click.self="closeSheet"
        >
          <div class="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 md:rounded-3xl dark:bg-slate-800">
            <div class="mb-4 flex items-center justify-between">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white">
                {{ editingCategory ? 'Edit Kategori' : 'Tambah Kategori' }}
              </h3>
              <button
                type="button"
                @click="closeSheet"
                aria-label="Tutup"
                class="rounded-xl bg-slate-100 px-2.5 py-1 text-slate-500 transition hover:text-slate-900 active:scale-95 dark:bg-slate-700 dark:text-slate-300 dark:hover:text-white"
              >
                &times;
              </button>
            </div>

            <form @submit.prevent="submitCategory" class="space-y-3 text-xs">
              <label class="block">
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Nama kategori
                </span>
                <input
                  ref="nameInput"
                  v-model="categoryName"
                  type="text"
                  required
                  maxlength="30"
                  placeholder="Contoh: Pupuk"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                />
              </label>

              <label class="hidden md:block">
                <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Deskripsi (opsional)
                </span>
                <textarea
                  v-model="categoryDescription"
                  rows="3"
                  maxlength="200"
                  placeholder="Keterangan singkat kategori"
                  class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                ></textarea>
              </label>

              <button
                type="submit"
                :disabled="isSaving || !categoryName.trim()"
                class="w-full rounded-xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import { useCategoriesStore } from '@/stores/categories'
import { useProductsStore } from '@/stores/products'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import type { Category } from '@/types/database'

const categoriesStore = useCategoriesStore()
const productsStore = useProductsStore()
const toast = useToast()
const { confirm } = useConfirm()

const loading = ref(true)
const showSheet = ref(false)
const isSaving = ref(false)
const categoryName = ref('')
const categoryDescription = ref('')
const editingCategory = ref<Category | null>(null)
const nameInput = ref<HTMLInputElement | null>(null)

useAutoNavigationStack(showSheet, 'product-settings-category-sheet', { type: 'sheet' })

const categoriesWithCount = computed(() =>
  categoriesStore.categories.map((category) => ({
    ...category,
    productCount: productsStore.products.filter((p) => p.category_id === category.id).length,
  })),
)

onMounted(async () => {
  try {
    await Promise.all([categoriesStore.fetchCategories(), productsStore.fetchProducts()])
  } catch (error) {
    console.error('Error loading categories:', error)
    toast.error('Gagal!', 'Gagal memuat data kategori. Silakan refresh halaman.')
  } finally {
    loading.value = false
  }
})

const openAdd = async () => {
  editingCategory.value = null
  categoryName.value = ''
  categoryDescription.value = ''
  showSheet.value = true
  await nextTick()
  nameInput.value?.focus()
}

const openEdit = async (category: Category) => {
  editingCategory.value = category
  categoryName.value = category.name
  categoryDescription.value = category.description || ''
  showSheet.value = true
  await nextTick()
  nameInput.value?.focus()
}

const closeSheet = () => {
  showSheet.value = false
  editingCategory.value = null
  categoryName.value = ''
  categoryDescription.value = ''
}

const submitCategory = async () => {
  if (isSaving.value) return
  const name = categoryName.value.trim()
  if (!name) return

  const duplicate = categoriesStore.categories.some(
    (c) => c.id !== editingCategory.value?.id && c.name.toLowerCase() === name.toLowerCase(),
  )
  if (duplicate) {
    toast.warning('Perhatian', 'Kategori sudah ada')
    return
  }

  isSaving.value = true
  try {
    const description = categoryDescription.value.trim() || undefined
    if (editingCategory.value) {
      await categoriesStore.updateCategory(editingCategory.value.id, { name, description })
      toast.success('Berhasil!', 'Kategori diubah')
    } else {
      await categoriesStore.createCategory({ name, description })
      toast.success('Berhasil!', `Kategori ${name} ditambahkan`)
    }
    closeSheet()
  } catch (error) {
    console.error('Error saving category:', error)
    toast.error('Gagal!', error instanceof Error ? error.message : 'Gagal menyimpan kategori')
  } finally {
    isSaving.value = false
  }
}

const removeCategory = async (category: Category & { productCount?: number }) => {
  if ((category.productCount ?? 0) > 0) {
    toast.warning('Tidak bisa dihapus', 'Kategori masih dipakai oleh produk')
    return
  }

  const ok = await confirm({
    title: 'Hapus Kategori?',
    message: `Apakah Anda yakin ingin menghapus kategori '${category.name}'? Tindakan ini tidak dapat dibatalkan.`,
    confirmText: 'Ya, Hapus',
    cancelText: 'Batal',
    variant: 'danger',
  })
  if (!ok) return

  try {
    await categoriesStore.deleteCategory(category.id)
    toast.success('Berhasil!', 'Kategori dihapus')
  } catch (error) {
    console.error('Error deleting category:', error)
    toast.error('Gagal!', error instanceof Error ? error.message : 'Gagal menghapus kategori')
  }
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active > div,
.modal-leave-active > div {
  transition: transform 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div,
.modal-leave-to > div {
  transform: translateY(100%);
}
</style>
