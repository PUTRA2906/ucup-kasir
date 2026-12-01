<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Buku Besar" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="-mx-4 space-y-4 px-5 pb-24 md:hidden">
      <header class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Kembali"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-300"
            @click="goBack"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <div class="min-w-0">
            <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {{ selectedAccount ? accountSubtitle : 'Rincian mutasi per akun' }}
            </p>
            <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {{ selectedAccount ? selectedAccount.name : 'Buku Besar' }}
            </h1>
          </div>
        </div>
        <button
          type="button"
          aria-label="Filter rentang tanggal"
          class="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-2xl border active:scale-95"
          :class="
            hasDateFilter
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          "
          @click="openFilterModal"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
      </header>

      <!-- Loading awal -->
      <div v-if="loading" class="space-y-2.5">
        <div class="h-[124px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[96px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[96px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <!-- Error -->
      <div
        v-else-if="error"
        class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10"
      >
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button
          type="button"
          class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
          @click="reload"
        >
          Coba Lagi
        </button>
      </div>

      <template v-else>
        <!-- ===== Detail akun ===== -->
        <template v-if="selectedAccount">
          <!-- Tabel mutasi -->
          <div v-if="ledgerLoading" class="space-y-2">
            <div class="h-[180px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
          </div>
          <section v-else class="space-y-2.5">
            <div v-if="hasDateFilter" class="flex items-center gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                {{ formatDateRangeLabel }}
              </span>
              <button type="button" class="font-semibold text-slate-500 underline-offset-2 active:underline dark:text-slate-400" @click="resetFilter">
                Hapus filter
              </button>
            </div>
            <div class="overflow-x-auto rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
              <table class="w-full min-w-[340px] border-collapse text-[11px]">
                <thead>
                  <tr class="bg-slate-50 text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                    <th class="px-2.5 py-2.5 text-left font-bold">Tanggal</th>
                    <th class="px-1.5 py-2.5 text-left font-bold">Keterangan</th>
                    <th class="px-1.5 py-2.5 text-right font-bold">Debit</th>
                    <th class="px-1.5 py-2.5 text-right font-bold">Kredit</th>
                    <th class="px-1.5 py-2.5 text-right font-bold">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(entry, i) in ledger.entries"
                    :key="i"
                    class="cursor-pointer border-t border-slate-100 even:bg-slate-100/70 active:bg-blue-50 dark:border-slate-700/60 dark:even:bg-slate-900/40 dark:active:bg-blue-500/10"
                    @click="openJournalRef(entry.journal_number)"
                  >
                    <td class="whitespace-nowrap px-2.5 py-2.5 align-top">
                      <div class="font-semibold text-slate-900 dark:text-white">{{ formatDateShort(entry.entry_date) }}</div>
                      <div class="text-[10px] text-slate-400 dark:text-slate-500">{{ formatTime(entry.entry_date) }}</div>
                    </td>
                    <td class="px-2.5 py-2.5 align-top">
                      <div class="break-words font-semibold leading-snug text-slate-900 dark:text-white">{{ entry.description }}</div>
                      <div class="mt-0.5 break-all text-[10px] text-slate-400 dark:text-slate-500">{{ entry.journal_number }}</div>
                    </td>
                    <td class="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {{ entry.debit ? formatNumber(entry.debit) : '-' }}
                    </td>
                    <td class="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                      {{ entry.credit ? formatNumber(entry.credit) : '-' }}
                    </td>
                    <td
                      class="whitespace-nowrap px-2.5 py-2.5 text-right align-top font-extrabold tabular-nums"
                      :class="normalizeBalance(entry.balance) < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'"
                    >
                      {{ formatNumber(normalizeBalance(entry.balance)) }}
                    </td>
                  </tr>
                  <tr v-if="ledger.entries.length === 0">
                    <td colspan="5" class="px-3 py-8 text-center text-slate-400 dark:text-slate-500">Belum ada mutasi.</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                    <td colspan="2" class="px-2.5 py-2.5 font-bold text-slate-700 dark:text-slate-300">Total / Saldo akhir</td>
                    <td class="whitespace-nowrap px-2.5 py-2.5 text-right font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {{ formatNumber(ledgerTotalDebit) }}
                    </td>
                    <td class="whitespace-nowrap px-2.5 py-2.5 text-right font-extrabold tabular-nums text-rose-700 dark:text-rose-400">
                      {{ formatNumber(ledgerTotalCredit) }}
                    </td>
                    <td
                      class="whitespace-nowrap px-2.5 py-2.5 text-right font-extrabold tabular-nums"
                      :class="ledgerNormalizedBalance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'"
                    >
                      {{ formatNumber(ledgerEndingDisplay) }}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p class="px-1 text-[11px] text-slate-400 dark:text-slate-500">Nominal dalam Rupiah. Ketuk baris untuk melihat jurnalnya.</p>
          </section>
        </template>

        <!-- ===== Daftar akun per kelompok ===== -->
        <template v-else>
          <section v-if="mobileGroups.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
            Tidak ada akun aktif.
          </section>

          <section v-for="group in mobileGroups" :key="group.type" class="space-y-2">
            <h2 class="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {{ group.label }}
            </h2>
            <div class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700/60 dark:bg-slate-800 dark:shadow-none">
              <button
                v-for="row in group.rows"
                :key="row.account.id"
                type="button"
                class="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-xs active:bg-slate-50 dark:active:bg-slate-700/50"
                @click="handleAccountSelect(row.account.id)"
              >
                <span class="min-w-0">
                  <span
                    class="block truncate font-bold"
                    :class="row.closing || row.count ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'"
                  >
                    {{ row.account.name }}
                  </span>
                  <span class="mt-0.5 block text-[10px] text-slate-500 dark:text-slate-400">
                    {{ row.account.code }} • {{ row.count ? `${row.count} mutasi` : 'Tidak ada mutasi' }}
                  </span>
                </span>
                <span class="flex shrink-0 items-center gap-2">
                  <span
                    class="font-extrabold"
                    :class="
                      row.closing < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : row.closing
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                    "
                  >
                    {{ formatCurrency(row.closing) }}
                  </span>
                  <svg class="h-4 w-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </span>
              </button>
            </div>
          </section>
        </template>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Memuat buku besar...</p>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
      </div>

      <!-- Content -->
      <template v-else>
        <!-- Account Selector -->
        <div class="mb-4 flex items-center justify-between gap-3">
          <div class="relative w-full max-w-md">
            <SelectField
              :model-value="selectedAccount?.id || ''"
              :options="store.accounts.map((acc) => ({ label: `${acc.code} — ${acc.name}`, value: acc.id }))"
              title="Pilih Akun"
              placeholder="Pilih akun..."
              searchable
              search-placeholder="Cari akun..."
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              @update:model-value="handleAccountSelect(String($event))"
            />
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="openFilterModal"
              class="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Filter Tanggal
            </button>
          </div>
        </div>

        <!-- Selected Account Info -->
        <div v-if="selectedAccount" class="mb-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black" :class="getTypeBg(selectedAccount.type)">
                {{ selectedAccount.code.split('-')[1] }}
              </div>
              <div>
                <p class="text-sm font-bold text-gray-900 dark:text-white">{{ selectedAccount.name }}</p>
                <div class="flex items-center gap-2">
                  <span class="font-mono text-[10px] text-blue-600 dark:text-blue-400">{{ selectedAccount.code }}</span>
                  <span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getTypeBadge(selectedAccount.type)">
                    {{ getTypeLabel(selectedAccount.type) }}
                  </span>
                </div>
              </div>
            </div>
            <div class="text-right">
              <p class="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Saldo Akhir</p>
              <p class="text-lg font-black" :class="ledgerNormalizedBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">
                {{ formatCurrency(ledgerEndingDisplay) }}
              </p>
              <p v-if="startDate" class="text-[9px] text-gray-400 dark:text-gray-500">
                Awal: {{ formatCurrency(ledgerStartDisplay) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Empty (no account selected) -->
        <div v-if="!selectedAccount" class="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10">
            <svg class="h-7 w-7 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 class="text-sm font-bold text-gray-900 dark:text-white">Pilih akun untuk melihat buku besar</h3>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Pilih akun dari daftar di atas untuk melihat mutasi dan saldo berjalan.</p>
        </div>

        <!-- Ledger Table -->
        <div v-else class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
              <tr>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Keterangan</th>
                <th class="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Debit</th>
                <th class="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kredit</th>
                <th class="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Saldo</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
              <tr
                v-for="(entry, i) in ledger.entries"
                :key="i"
                class="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td class="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                  {{ formatDate(entry.entry_date) }}
                  <span v-if="formatTime(entry.entry_date)" class="ml-1 font-mono text-[10px] text-gray-400 dark:text-gray-500">{{ formatTime(entry.entry_date) }}</span>
                </td>
                <td class="px-4 py-3 text-xs font-medium text-gray-900 dark:text-white">
                  {{ entry.description }}
                  <span v-if="entry.reference_type" class="ml-1 rounded-lg px-1.5 py-0.5 text-[9px] font-bold uppercase" :class="getRefBadge(entry.reference_type)">
                    {{ getRefLabel(entry.reference_type) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right text-xs font-bold text-emerald-600 dark:text-emerald-400">{{ entry.debit ? formatCurrency(entry.debit) : '-' }}</td>
                <td class="px-4 py-3 text-right text-xs font-bold text-red-600 dark:text-red-400">{{ entry.credit ? formatCurrency(entry.credit) : '-' }}</td>
                <td class="px-4 py-3 text-right text-xs font-bold" :class="normalizeBalance(entry.balance) >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'">{{ formatCurrency(normalizeBalance(entry.balance)) }}</td>
              </tr>
              <tr v-if="ledger.entries.length === 0">
                <td colspan="5" class="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  Belum ada transaksi di akun ini.
                </td>
              </tr>
            </tbody>
            <tfoot class="border-t border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
              <tr>
                <td class="px-4 py-3 text-xs font-bold text-gray-700 dark:text-gray-300" colspan="2">Total</td>
                <td class="px-4 py-3 text-right text-xs font-bold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(ledgerTotalDebit) }}</td>
                <td class="px-4 py-3 text-right text-xs font-bold text-red-700 dark:text-red-400">{{ formatCurrency(ledgerTotalCredit) }}</td>
                <td class="px-4 py-3 text-right text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(ledgerEndingDisplay) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </template>
    </div>

    <!-- Filter Modal -->
    <div
      v-if="showFilterModal"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
      @click.self="showFilterModal = false"
    >
      <div class="w-full max-w-md rounded-t-3xl bg-white p-6 md:rounded-2xl dark:bg-gray-900" @click.stop>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Filter Rentang Tanggal</h3>
          <button
            @click="showFilterModal = false"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Dari</label>
            <DateField
              v-model="tempStart"
              title="Tanggal Mulai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Sampai</label>
            <DateField
              v-model="tempEnd"
              title="Tanggal Selesai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div class="flex gap-2 pt-2">
            <button
              @click="resetFilter"
              class="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Reset
            </button>
            <button
              @click="applyFilter"
              class="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DateField from '@/components/common/DateField.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useFinanceStore } from '@/stores/finance'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import type { Account, LedgerEntry } from '@/types/database'
import { businessDateFromIso, businessTimeFromIso, parseBusinessDate } from '@/utils/date'

const router = useRouter()
const route = useRoute()
const store = useFinanceStore()

/** Loading awal (akun + jurnal). */
const loading = ref(false)
/** Loading saat memuat mutasi satu akun. */
const ledgerLoading = ref(false)
const error = ref<string | null>(null)

const selectedAccount = ref<Account | null>(null)
const ledger = ref<{ balance: number; entries: LedgerEntry[] }>({ balance: 0, entries: [] })

const showFilterModal = ref(false)

// Auto register/unregister modal di navigation stack
useAutoNavigationStack(showFilterModal, 'general-ledger-filter-modal')

// Date filter state
const startDate = ref<string | undefined>(undefined)
const endDate = ref<string | undefined>(undefined)
const tempStart = ref('')
const tempEnd = ref('')

const hasDateFilter = computed(() => !!(startDate.value || endDate.value))

const openFilterModal = () => {
  tempStart.value = startDate.value || ''
  tempEnd.value = endDate.value || ''
  showFilterModal.value = true
}

const goBack = () => {
  if (selectedAccount.value) {
    selectedAccount.value = null
    ledger.value = { balance: 0, entries: [] }
    return
  }
  navigateBackOr(router, '/quick-menu/keuangan')
}

/** Buka halaman jurnal dengan pencarian nomor jurnal baris yang diketuk. */
const openJournalRef = (journalNumber: string) => {
  if (!journalNumber) return
  router.push({ path: '/finance/journal', query: { q: journalNumber } })
}

// ============================================================
// Ringkasan per akun untuk daftar mobile
// ============================================================
const MOBILE_GROUPS: Array<{ type: Account['type']; label: string }> = [
  { type: 'aset', label: 'Aset' },
  { type: 'kewajiban', label: 'Kewajiban' },
  { type: 'ekuitas', label: 'Ekuitas' },
  { type: 'pendapatan', label: 'Pendapatan' },
  { type: 'beban', label: 'Beban' },
]

/**
 * Saldo & jumlah mutasi per akun dari jurnal posted.
 *
 * Saldo mengikuti getAccountBalances: seluruh jurnal posted sampai `endDate`,
 * dalam basis debit-mentah lalu dinormalisasi sesuai `normal_balance`.
 * Jumlah mutasi hanya menghitung baris di dalam rentang tanggal terpilih.
 */
const mobileSummary = computed(() => {
  const start = startDate.value
  const end = endDate.value
  const agg = new Map<string, { debit: number; credit: number; count: number }>()

  for (const j of store.journals) {
    if (j.status !== 'posted') continue
    const d = businessDateFromIso(j.entry_date)
    if (end && d > end) continue
    const inRange = !start || d >= start
    for (const l of j.lines || []) {
      const row = agg.get(l.account_id) || { debit: 0, credit: 0, count: 0 }
      row.debit += Number(l.debit || 0)
      row.credit += Number(l.credit || 0)
      if (inRange) row.count += 1
      agg.set(l.account_id, row)
    }
  }

  return store.accounts
    .filter((account) => account.is_active)
    .map((account) => {
      const row = agg.get(account.id)
      const raw = (row?.debit || 0) - (row?.credit || 0)
      const closing = account.normal_balance === 'debit' ? raw : -raw
      return { account, count: row?.count || 0, closing }
    })
})

const mobileGroups = computed(() =>
  MOBILE_GROUPS.map((g) => ({
    ...g,
    rows: mobileSummary.value
      .filter((r) => r.account.type === g.type)
      .sort((a, b) => a.account.code.localeCompare(b.account.code)),
  })).filter((g) => g.rows.length > 0)
)

// ============================================================
// Detail akun
// ============================================================
const ledgerTotalDebit = computed(() =>
  ledger.value.entries.reduce((s, e) => s + (e.debit || 0), 0)
)
const ledgerTotalCredit = computed(() =>
  ledger.value.entries.reduce((s, e) => s + (e.credit || 0), 0)
)

// Saldo akhir = saldo awal + mutasi dalam rentang (atau saldo baris terakhir)
const ledgerEndingBalance = computed(() => {
  const entries = ledger.value.entries || []
  if (entries.length > 0) {
    return entries[entries.length - 1].balance
  }
  return ledger.value.balance || 0
})

// Normalisasi saldo ke arah normal akun:
//   aset/beban  → saldo debit = positif normal
//   kewajiban/ekuitas/pendapatan → saldo kredit = positif normal
// Service mengembalikan saldo dalam BASIS DEBIT MENTAH (debit - credit), jadi
// display WAJIB dinormalisasi dulu — kalau tidak, akun pendapatan/kewajiban
// tampil negatif padahal normal (bug lama: warna dan angka tidak satu basis).
const normalizeBalance = (value: number) => {
  if (!selectedAccount.value) return value
  return selectedAccount.value.normal_balance === 'debit' ? value : -value
}

const ledgerNormalizedBalance = computed(() => normalizeBalance(ledgerEndingBalance.value))
const ledgerEndingDisplay = computed(() => ledgerNormalizedBalance.value)
const ledgerStartDisplay = computed(() => normalizeBalance(ledger.value.balance || 0))

/** Subjudul header detail: kode • tipe • saldo normal. */
const accountSubtitle = computed(() => {
  const acc = selectedAccount.value
  if (!acc) return 'Rincian mutasi per akun'
  return `${acc.code} • ${getTypeLabel(acc.type)} • saldo normal ${acc.normal_balance}`
})

const formatDateRangeLabel = computed(() => {
  if (startDate.value && endDate.value) return `${formatDateShort(startDate.value)} – ${formatDateShort(endDate.value)}`
  if (startDate.value) return `Sejak ${formatDateShort(startDate.value)}`
  if (endDate.value) return `Sampai ${formatDateShort(endDate.value)}`
  return 'Semua periode'
})

const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    aset: 'Aset', kewajiban: 'Kewajiban', ekuitas: 'Ekuitas',
    pendapatan: 'Pendapatan', beban: 'Beban',
  }
  return labels[type] || type
}

const getTypeBadge = (type: string) => {
  const badges: Record<string, string> = {
    aset: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
    kewajiban: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
    ekuitas: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
    pendapatan: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    beban: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  }
  return badges[type] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
}

const getTypeBg = (type: string) => {
  const bgs: Record<string, string> = {
    aset: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    kewajiban: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    ekuitas: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    pendapatan: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    beban: 'bg-red-500/10 text-red-600 dark:text-red-400',
  }
  return bgs[type] || 'bg-gray-500/10 text-gray-600'
}

const getRefLabel = (ref: string) => {
  const labels: Record<string, string> = {
    manual: 'Manual', transaction: 'Penjualan', return: 'Retur',
    payment: 'Pembayaran', void: 'Void', purchase: 'Pembelian',
    purchase_payment: 'Bayar Utang', purchase_return: 'Retur Beli',
    payroll: 'Gaji', closing: 'Tutup Buku', reclassify: 'Reklasifikasi',
    stock_adjustment: 'Adj. Stok', adjusting: 'Penyesuaian',
  }
  return labels[ref] || ref
}

const getRefBadge = (ref: string) => {
  const badges: Record<string, string> = {
    manual: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400',
    transaction: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    return: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
    payment: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
    void: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400',
    purchase: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
    purchase_payment: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
    purchase_return: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400',
    payroll: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
    closing: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400',
    reclassify: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400',
    stock_adjustment: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-400',
    adjusting: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  }
  return badges[ref] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  }).format(value || 0)

/** Angka tanpa simbol mata uang (kolom tabel sempit). */
const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)

// Tanggal bisnis jurnal = bagian tanggal UTC dari entry_date (lihat
// parseBusinessDate di utils/date.ts) — jangan pakai new Date() yang menggeser zona.
const formatDate = (dateString: string) => {
  const d = parseBusinessDate(dateString)
  return d
    ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : dateString
}

const formatDateShort = (dateString: string) => {
  const d = parseBusinessDate(dateString)
  return d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : dateString
}

/** Jam jurnal — dibaca literal (jam bisnis WIB), jangan konversi zona. */
const formatTime = (dateString: string) => businessTimeFromIso(dateString)

// Anti race-condition: ganti akun/Filter cepat → respons lama tidak menimpa baru
let fetchSeq = 0
const fetchLedger = async () => {
  if (!selectedAccount.value) return
  const seq = ++fetchSeq
  ledgerLoading.value = true
  error.value = null
  try {
    const result = await store.getLedger(
      selectedAccount.value.id,
      startDate.value || undefined,
      endDate.value || undefined
    )
    if (seq !== fetchSeq) return
    ledger.value = result
  } catch (e) {
    if (seq !== fetchSeq) return
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    if (seq === fetchSeq) ledgerLoading.value = false
  }
}

const handleAccountSelect = async (accountId: string) => {
  if (!accountId) return
  selectedAccount.value = store.accounts.find((a) => a.id === accountId) || null
  if (selectedAccount.value) {
    await fetchLedger()
  }
}

const applyFilter = () => {
  startDate.value = tempStart.value || undefined
  endDate.value = tempEnd.value || undefined
  showFilterModal.value = false
  fetchLedger()
}

const resetFilter = () => {
  tempStart.value = ''
  tempEnd.value = ''
  startDate.value = undefined
  endDate.value = undefined
  showFilterModal.value = false
  fetchLedger()
}

const reload = async () => {
  loading.value = true
  error.value = null
  try {
    await Promise.all([store.fetchAccounts(), store.fetchJournals()])
    if (selectedAccount.value) {
      selectedAccount.value = store.accounts.find((a) => a.id === selectedAccount.value?.id) || null
      if (selectedAccount.value) await fetchLedger()
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const tasks: Promise<unknown>[] = []
    if (store.accounts.length === 0) tasks.push(store.fetchAccounts())
    if (store.journals.length === 0) tasks.push(store.fetchJournals())
    await Promise.all(tasks)

    // Support ?account= param (account_id or 'piutang' shortcut)
    const accountParam = route.query.account as string | undefined
    if (accountParam) {
      let acc: Account | null = null
      if (accountParam === 'piutang') {
        acc = store.accounts.find((a) => a.code === '1-1100') || null
      } else {
        acc = store.accounts.find((a) => a.id === accountParam) || null
      }
      if (acc) {
        selectedAccount.value = acc
        await fetchLedger()
      }
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
})
</script>
