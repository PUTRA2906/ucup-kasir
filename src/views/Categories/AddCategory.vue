<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Tambah Kategori" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Tambah Kategori" icon-type="close" @back="showConfirmDialog = true" />

    <div class="space-y-4">
      <!-- Mobile Form -->
      <form @submit.prevent="handleSubmit" class="space-y-3 md:hidden">
        <div class="space-y-3 rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <!-- Nama Kategori -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Nama Kategori <span class="text-rose-500">*</span>
            </label>
            <input
              type="text"
              v-model="formData.name"
              placeholder="Masukkan nama kategori"
              required
              class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Deskripsi Kategori
            </label>
            <textarea
              v-model="formData.description"
              rows="3"
              placeholder="Masukkan deskripsi kategori (opsional)"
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
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Kategori' }}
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
      <ComponentCard class="hidden md:block" title="Informasi Kategori" desc="Masukkan detail kategori baru">
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Nama Kategori -->
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Nama Kategori <span class="text-error-500">*</span>
            </label>
            <input
              type="text"
              v-model="formData.name"
              placeholder="Masukkan nama kategori"
              required
              class="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
            />
          </div>

          <!-- Deskripsi -->
          <div>
            <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Deskripsi Kategori
            </label>
            <textarea
              v-model="formData.description"
              rows="4"
              placeholder="Masukkan deskripsi kategori (opsional)"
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
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Kategori' }}
            </button>
          </div>
        </form>
      </ComponentCard>
    </div>

    <!-- Confirm Dialog -->
    <ConfirmDialog
      v-model="showConfirmDialog"
      title="Batalkan Penambahan Kategori?"
      message="Data yang sudah diisi akan hilang dan tidak dapat dikembalikan."
      confirm-text="Ya, Batalkan"
      cancel-text="Tidak"
      @confirm="handleConfirmCancel"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { useCategoriesStore } from '@/stores/categories'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'

const router = useRouter()
const categoriesStore = useCategoriesStore()
const toast = useToast()
const showConfirmDialog = ref(false)

// Auto register/unregister layer di navigation stack
useAutoNavigationStack(showConfirmDialog, 'add-category-confirm-dialog')
const isSubmitting = ref(false)

const formData = reactive({
  name: '',
  description: '',
})

const handleSubmit = async () => {
  if (isSubmitting.value) return

  isSubmitting.value = true
  try {
    await categoriesStore.createCategory({
      name: formData.name,
      description: formData.description || undefined
    })
    toast.success('Berhasil!', 'Kategori berhasil ditambahkan')
    setTimeout(() => {
      router.replace('/categories')
    }, 1000)
  } catch (error) {
    console.error('Error creating category:', error)
    toast.error('Gagal!', 'Gagal menambahkan kategori. Silakan coba lagi.')
  } finally {
    isSubmitting.value = false
  }
}

const handleConfirmCancel = () => {
  router.replace('/categories')
}
</script>
