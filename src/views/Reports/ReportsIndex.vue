<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Laporan" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="md:hidden">
      <header class="mb-4">
        <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Rekap &amp; analisis usaha</p>
        <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Laporan</h1>
      </header>

      <div class="space-y-5 pb-28">
        <MobileListSection v-for="section in visibleSections" :key="section.title" :title="section.title">
          <MobileListRow
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            :label="item.label"
            :description="item.description"
            :icon-path="item.iconPath"
            :tone="item.tone"
          />
        </MobileListSection>

        <p v-if="visibleSections.length === 0" class="rounded-3xl bg-white p-6 text-center text-xs text-slate-500 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:text-slate-400">
          Belum ada laporan yang dapat diakses untuk role Anda.
        </p>
      </div>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden space-y-6 pb-0 md:block">
      <div class="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Laporan</h1>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Pilih jenis laporan yang ingin Anda lihat
        </p>
      </div>

      <div v-for="section in visibleSections" :key="section.title" class="space-y-3">
        <h2 class="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {{ section.title }}
        </h2>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
          <router-link
            v-for="item in section.items"
            :key="item.to"
            :to="item.to"
            class="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 transition hover:shadow-lg active:scale-95 md:p-6 dark:border-gray-800 dark:bg-white/[0.03]"
          >
            <div class="absolute inset-x-0 top-0 h-1" :class="item.barClass"></div>
            <div class="flex flex-col items-start gap-3">
              <div class="flex h-12 w-12 items-center justify-center rounded-xl transition group-hover:scale-110" :class="item.tileClass">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.iconPath" />
                </svg>
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-900 md:text-base dark:text-white">{{ item.label }}</h3>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ item.description }}</p>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileListSection from '@/components/mobile/MobileListSection.vue'
import MobileListRow from '@/components/mobile/MobileListRow.vue'
import { usePermission } from '@/composables/usePermission'
import type { Permission } from '@/constants/permissions'

interface ReportItem {
  label: string
  description: string
  to: string
  iconPath: string
  tone: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose'
  tileClass: string
  barClass: string
  permission?: Permission
}

interface ReportSection {
  title: string
  items: ReportItem[]
}

const { can } = usePermission()

const TONES: Record<ReportItem['tone'], { tileClass: string; barClass: string }> = {
  blue: { tileClass: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10', barClass: 'bg-gradient-to-r from-blue-500 to-blue-600' },
  emerald: { tileClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10', barClass: 'bg-gradient-to-r from-emerald-500 to-emerald-600' },
  amber: { tileClass: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10', barClass: 'bg-gradient-to-r from-amber-500 to-amber-600' },
  violet: { tileClass: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10', barClass: 'bg-gradient-to-r from-violet-500 to-violet-600' },
  rose: { tileClass: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10', barClass: 'bg-gradient-to-r from-rose-500 to-rose-600' },
}

const build = (item: Omit<ReportItem, 'tileClass' | 'barClass'>): ReportItem => ({
  ...item,
  ...TONES[item.tone],
})

const SECTIONS: ReportSection[] = [
  {
    title: 'Penjualan',
    items: [
      build({
        label: 'Laporan Penjualan',
        description: 'Rekap omzet & daftar transaksi penjualan',
        to: '/reports/sales',
        iconPath: 'M14 3H7a2 2 0 0 0-2 2v14l2.5-1.5L10 19l2.5-1.5L15 19l2.5-1.5L19 19V8zM14 3v5h5M9 12h6M9 15h4',
        tone: 'blue',
      }),
      build({
        label: 'Keuntungan Harian',
        description: 'Laba bersih per hari yang bisa diambil',
        to: '/reports/daily-profit',
        iconPath: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
        tone: 'amber',
      }),
      build({
        label: 'Laba Rugi',
        description: 'Laba kotor, biaya & laba bersih',
        to: '/reports/profit-loss',
        iconPath: 'M3 3h18v18H3zM8 17v-5M12 17V8M16 17v-3',
        tone: 'emerald',
      }),
      build({
        label: 'Laporan Keuangan',
        description: 'Laba rugi, perubahan ekuitas & posisi keuangan',
        to: '/finance/statements',
        iconPath: 'M9 17v-6m4 6V7m4 10v-3M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z',
        tone: 'violet',
        permission: 'finance.read',
      }),
    ],
  },
  {
    title: 'Pembelian & Stok',
    items: [
      build({
        label: 'Laporan Pembelian',
        description: 'Rekap pembelian dari supplier',
        to: '/purchasing',
        iconPath: 'M9 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM2 3h3l2.7 12.4a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6',
        tone: 'blue',
        permission: 'purchasing.read',
      }),
      build({
        label: 'Stok Barang',
        description: 'Posisi stok per gudang & barang menipis',
        to: '/stock',
        iconPath: 'M3 9l9-6 9 6v11H3zM8 20v-7h8v7M8 16h8',
        tone: 'blue',
        permission: 'stock.read',
      }),
      build({
        label: 'Mutasi Stok',
        description: 'Riwayat perpindahan stok barang',
        to: '/stock/movements',
        iconPath: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4',
        tone: 'amber',
        permission: 'stock.read',
      }),
    ],
  },
  {
    title: 'Kas & Piutang',
    items: [
      build({
        label: 'Arus Kas',
        description: 'Laporan pemasukan & pengeluaran kas',
        to: '/finance/cash-flow',
        iconPath: 'M2 6h20v12H2zM12 12a2.5 2.5 0 100 .01M6 12h.01M18 12h.01',
        tone: 'emerald',
        permission: 'finance.read',
      }),
      build({
        label: 'Mutasi Kas Bulanan',
        description: 'Kas masuk & keluar per bulan',
        to: '/laporan/mutasi-kas-bulanan',
        iconPath: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
        tone: 'violet',
        permission: 'finance.read',
      }),
      build({
        label: 'Piutang Menua',
        description: 'Aging piutang per pelanggan',
        to: '/reports/aging-receivables',
        iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
        tone: 'rose',
      }),
      build({
        label: 'Invoice Pelanggan',
        description: 'Tagihan tempo & riwayat pembayaran',
        to: '/customer-invoices',
        iconPath: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h4',
        tone: 'amber',
        permission: 'transaction.read',
      }),
    ],
  },
]

const visibleSections = computed(() =>
  SECTIONS.map((section) => ({
    title: section.title,
    items: section.items.filter((item) => !item.permission || can(item.permission)),
  })).filter((section) => section.items.length > 0)
)
</script>
