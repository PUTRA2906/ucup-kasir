<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Jurnal Umum" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="-mx-4 space-y-4 px-5 pb-24 md:hidden">
      <header class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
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
          <div>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pencatatan debit &amp; kredit</p>
            <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Jurnal Umum</h1>
          </div>
        </div>
        <button
          v-can="'finance.write'"
          type="button"
          class="flex items-center gap-1.5 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 active:scale-95"
          @click="router.push('/finance/journal/new')"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Jurnal
        </button>
      </header>

      <!-- Loading -->
      <div v-if="store.loading && store.journals.length === 0" class="space-y-2.5">
        <div class="h-[84px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[84px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="h-[84px] animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <!-- Error -->
      <div
        v-else-if="store.error"
        class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10"
      >
        <p class="text-sm text-red-600 dark:text-red-400">{{ store.error }}</p>
        <button
          type="button"
          class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
          @click="reload"
        >
          Coba Lagi
        </button>
      </div>

      <template v-else>
        <!-- Search + filter chips -->
        <section class="space-y-2.5">
          <div class="flex items-center gap-2">
            <div class="relative min-w-0 flex-1">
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
                v-model="searchQuery"
                type="search"
                placeholder="Cari keterangan, no. jurnal, atau akun"
                class="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="button"
              aria-label="Filter rentang tanggal"
              class="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-2xl border active:scale-95"
              :class="
                isCustomRange
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="openFilterModal"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          </div>

          <!-- Rentang tanggal -->
          <div class="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5">
            <button
              v-for="opt in mobileRangeOptions"
              :key="opt.value"
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="
                periodFilter === opt.value
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="applyQuickPeriod(opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>

          <!-- Sumber jurnal -->
          <div class="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5">
            <button
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="
                sourceFilter === 'semua'
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="sourceFilter = 'semua'"
            >
              Semua <span class="opacity-70">{{ journalsInRange.length }}</span>
            </button>
            <button
              v-for="opt in sourceOptions"
              :key="opt.value"
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="
                sourceFilter === opt.value
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="sourceFilter = opt.value"
            >
              {{ opt.label }} <span class="opacity-70">{{ opt.count }}</span>
            </button>
          </div>
        </section>

        <!-- Daftar jurnal -->
        <section v-if="filteredJournals.length === 0" class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
          <p>Belum ada jurnal pada filter ini.</p>
          <button
            v-if="store.journals.length === 0"
            v-can="'finance.write'"
            type="button"
            class="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white active:scale-95"
            @click="router.push('/finance/journal/new')"
          >
            + Buat Jurnal
          </button>
        </section>

        <section v-else class="space-y-2.5">
          <div
            v-for="j in filteredJournals"
            :key="j.id"
            class="rounded-2xl bg-white p-3.5 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
          >
            <button
              type="button"
              class="flex w-full items-start justify-between gap-3 text-left"
              :aria-expanded="isExpanded(j.id)"
              @click="toggleExpand(j.id)"
            >
              <span class="min-w-0">
                <span class="flex items-center gap-1.5">
                  <span class="font-extrabold text-slate-900 dark:text-white">{{ j.journal_number }}</span>
                  <span
                    v-if="j.reference_type"
                    class="rounded-md px-1.5 py-0.5 text-[9px] font-bold"
                    :class="getRefBadge(j.reference_type)"
                  >
                    {{ getRefLabel(j.reference_type) }}
                  </span>
                </span>
                <span class="mt-1 block truncate font-semibold text-slate-700 dark:text-slate-300">{{ j.description }}</span>
                <span class="mt-0.5 block text-[10px] text-slate-500 dark:text-slate-400">
                  {{ formatDate(j.entry_date) }}<template v-if="businessTimeFromIso(j.entry_date)"> · {{ businessTimeFromIso(j.entry_date) }}</template> • {{ journalLines(j).length }} baris
                </span>
              </span>
              <span class="flex shrink-0 flex-col items-end gap-1">
                <span class="font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(journalTotal(j)) }}</span>
                <svg
                  class="h-4 w-4 text-slate-400 transition-transform"
                  :class="isExpanded(j.id) ? 'rotate-180' : ''"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>

            <!-- Detail baris debit/kredit -->
            <div
              v-if="isExpanded(j.id)"
              class="mt-3 overflow-hidden rounded-2xl border border-slate-200 text-[11px] dark:border-slate-700"
            >
              <div class="grid grid-cols-[1fr_5.2rem_5.2rem] gap-2 bg-slate-50 px-3 py-2 font-bold text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                <span>Akun</span>
                <span class="text-right">Debit</span>
                <span class="text-right">Kredit</span>
              </div>
              <div
                v-for="(l, li) in journalLines(j)"
                :key="l.id"
                class="grid grid-cols-[1fr_5.2rem_5.2rem] gap-2 border-t border-slate-100 px-3 py-2 dark:border-slate-700/60"
                :class="li % 2 ? 'bg-slate-100/70 dark:bg-slate-900/40' : ''"
              >
                <span class="min-w-0" :class="!l.debit && l.credit ? 'pl-4' : ''">
                  <span class="block truncate font-semibold text-slate-900 dark:text-white">{{ l.account_name }}</span>
                  <span class="text-[10px] text-slate-400 dark:text-slate-500">{{ l.account_code }}</span>
                </span>
                <span class="text-right font-bold text-slate-900 dark:text-white">{{ l.debit ? formatNumber(l.debit) : '-' }}</span>
                <span class="text-right font-bold text-slate-900 dark:text-white">{{ l.credit ? formatNumber(l.credit) : '-' }}</span>
              </div>
              <div
                v-if="journalLines(j).length === 0"
                class="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400 dark:border-slate-700/60 dark:text-slate-500"
              >
                Tidak ada baris jurnal
              </div>
              <div class="grid grid-cols-[1fr_5.2rem_5.2rem] gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 font-extrabold dark:border-slate-700 dark:bg-slate-900/60">
                <span>Total</span>
                <span class="text-right">{{ formatNumber(journalTotalDebit(j)) }}</span>
                <span class="text-right">{{ formatNumber(journalTotalCredit(j)) }}</span>
              </div>
            </div>

            <!-- Footer detail -->
            <div
              v-if="isExpanded(j.id)"
              class="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400"
            >
              <span class="min-w-0 truncate">
                {{ j.reference_type ? getRefLabel(j.reference_type) : 'Jurnal manual' }} • {{ getStatusLabel(j.status) }}
              </span>
              <span class="flex gap-2">
                <button
                  v-if="transactionIdOf(j)"
                  type="button"
                  class="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 active:scale-95 dark:bg-slate-700 dark:text-slate-200"
                  @click="router.push(`/transactions/${transactionIdOf(j)}`)"
                >
                  Lihat Transaksi
                </button>
                <button
                  v-if="!isSystemJournal(j)"
                  type="button"
                  :disabled="deletingId === j.id"
                  class="rounded-lg bg-rose-50 px-2.5 py-1 font-bold text-rose-600 active:scale-95 disabled:opacity-50 dark:bg-rose-500/10 dark:text-rose-400"
                  @click="handleDelete(j)"
                >
                  {{ deletingId === j.id ? 'Menghapus...' : 'Hapus' }}
                </button>
              </span>
            </div>
          </div>
        </section>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
      <!-- Desktop Header Action -->
      <div class="mb-4 flex items-center justify-between">
        <button
          @click="openFilterModal"
          class="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Filter Periode
        </button>
        <button
          v-can="'finance.write'"
          @click="router.push('/finance/journal/new')"
          class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          + Buat Jurnal
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="store.loading" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Memuat jurnal...</p>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="store.error" class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ store.error }}</p>
      </div>

      <!-- Empty -->
      <div v-else-if="store.journals.length === 0" class="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
        <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10">
          <svg class="h-7 w-7 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 class="text-sm font-bold text-gray-900 dark:text-white">Belum ada jurnal</h3>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Transaksi penjualan otomatis masuk jurnal. Tambah jurnal manual untuk beban &amp; penyesuaian.</p>
        <button
          @click="router.push('/finance/journal/new')"
          class="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          + Buat Jurnal
        </button>
      </div>

      <!-- Journal List -->
      <div v-else class="space-y-3">
        <!-- Filter Chips -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <!-- Filter Status -->
          <button
            v-for="opt in statusOptions"
            :key="opt.value"
            @click="statusFilter = opt.value"
            :class="[
              'flex-shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors',
              statusFilter === opt.value
                ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                : 'border-gray-300 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
            ]"
          >
            {{ opt.label }}
          </button>

          <!-- Divider -->
          <div class="h-6 w-px bg-gray-300 dark:bg-gray-700"></div>

          <!-- Filter Periode Cepat -->
          <button
            v-for="opt in periodOptions"
            :key="opt.value"
            @click="applyQuickPeriod(opt.value)"
            :class="[
              'flex-shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors',
              periodFilter === opt.value
                ? 'border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'border-gray-300 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
            ]"
          >
            {{ opt.label }}
          </button>
        </div>

        <!-- Desktop Table -->
        <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
              <tr>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">No. Jurnal</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tanggal</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Keterangan</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Referensi</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Total</th>
                <th class="px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Status</th>
                <th class="w-16 px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
              <tr
                v-for="j in paginatedJournals"
                :key="j.id"
                class="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td class="px-4 py-3 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{{ j.journal_number }}</td>
                <td class="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                  {{ formatDate(j.entry_date) }}
                  <span v-if="businessTimeFromIso(j.entry_date)" class="ml-1 font-mono text-[10px] text-gray-400 dark:text-gray-500">{{ businessTimeFromIso(j.entry_date) }}</span>
                </td>
                <td class="px-4 py-3 text-xs font-medium text-gray-900 dark:text-white">{{ j.description }}</td>
                <td class="px-4 py-3">
                  <span v-if="j.reference_type" class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getRefBadge(j.reference_type)">
                    {{ getRefLabel(j.reference_type) }}
                  </span>
                  <span v-else class="text-xs text-gray-400 dark:text-gray-500">—</span>
                </td>
                <td class="px-4 py-3 text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(journalTotal(j)) }}</td>
                <td class="px-4 py-3">
                  <span class="rounded-lg px-2 py-0.5 text-[9px] font-bold uppercase" :class="getStatusBadge(j.status)">
                    {{ getStatusLabel(j.status) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right">
                  <button
                    v-if="!isSystemJournal(j)"
                    @click="handleDelete(j)"
                    :disabled="deletingId === j.id"
                    class="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-500/15"
                    title="Hapus jurnal"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
              <tr v-if="paginatedJournals.length === 0">
                <td colspan="7" class="px-4 py-8 text-center text-xs text-gray-500 dark:text-gray-400">Tidak ada jurnal pada filter ini</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div
          v-if="filteredJournals.length > 0"
          class="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900"
        >
          <div class="text-xs text-gray-600 dark:text-gray-400">
            {{ paginationInfo }}
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="previousPage"
              :disabled="currentPage === 1"
              :class="[
                'flex h-8 w-8 items-center justify-center rounded-lg border transition active:scale-95',
                currentPage === 1
                  ? 'border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-800 dark:bg-gray-800'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              ]"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span class="text-sm font-medium text-gray-900 dark:text-white">
              {{ currentPage }} / {{ totalPages }}
            </span>
            <button
              @click="nextPage"
              :disabled="currentPage === totalPages"
              :class="[
                'flex h-8 w-8 items-center justify-center rounded-lg border transition active:scale-95',
                currentPage === totalPages
                  ? 'border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-800 dark:bg-gray-800'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
              ]"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter Modal -->
    <div
      v-if="showFilterModal"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
      @click.self="showFilterModal = false"
    >
      <div class="w-full max-w-md rounded-t-3xl bg-white p-6 md:rounded-2xl dark:bg-gray-900" @click.stop>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Filter Periode</h3>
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
            <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Dari Tanggal</label>
            <DateField
              v-model="tempStartDate"
              title="Tanggal Mulai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Sampai Tanggal</label>
            <DateField
              v-model="tempEndDate"
              title="Tanggal Selesai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div class="flex gap-2 pt-2">
            <button
              @click="resetDateFilter"
              class="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Reset
            </button>
            <button
              @click="applyDateFilter"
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
import { ref, reactive, computed, onMounted, onActivated, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DateField from '@/components/common/DateField.vue'
import { useFinanceStore } from '@/stores/finance'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import { useConfirm } from '@/composables/useConfirm'
import { useToast } from '@/composables/useToast'
import { businessDateFromIso, businessTimeFromIso, parseBusinessDate } from '@/utils/date'
import type { JournalEntry } from '@/types/database'

const router = useRouter()
const route = useRoute()
const store = useFinanceStore()
const { confirm } = useConfirm()
const toast = useToast()

const deletingId = ref<string | null>(null)

const goBack = () => {
  navigateBackOr(router, '/quick-menu/keuangan')
}

const reload = async () => {
  try {
    await store.fetchJournals()
  } catch {
    // error sudah tercatat di store
  }
}

// Jurnal otomatis (transaksi, pembayaran, retur, payroll, tutup buku,
// reklasifikasi laba, dsb.) tidak boleh dihapus langsung dari daftar jurnal —
// server menolaknya agar buku besar tetap terikat ke dokumen sumber.
// Hanya jurnal manual & penyesuaian yang bisa dihapus di sini.
const isSystemJournal = (j: JournalEntry) => {
  const ref = j.reference_type
  return !!ref && ref !== 'manual' && ref !== 'adjusting'
}

// Jurnal penarikan laba ("Tarik Laba") butuh konfirmasi eksplisit karena
// menghapusnya menaikkan kembali laba tersedia.
const isWithdrawalJournal = (j: JournalEntry) => {
  const ref = j.reference_type
  return (!ref || ref === 'manual') &&
    (j.description || '').trim().toLowerCase().startsWith('tarik laba')
}

const handleDelete = async (j: JournalEntry) => {
  if (deletingId.value) return

  if (isSystemJournal(j)) {
    toast.error(
      'Tidak Bisa Dihapus',
      'Jurnal ini dibuat otomatis dari dokumen sumber. Batalkan lewat dokumen asalnya agar buku besar tetap konsisten.'
    )
    return
  }

  // Jurnal di periode tertutup tidak boleh dihapus
  try {
    const date = businessDateFromIso(j.entry_date)
    if (date && (await store.checkPeriodClosed(date))) {
      toast.error(
        'Periode Tertutup',
        `Jurnal ini berada di periode yang sudah ditutup (${date}). Buka kembali periode tersebut terlebih dahulu.`
      )
      return
    }
  } catch {
    // Pengecekan gagal — biarkan server menolak bila perlu.
  }

  const withdrawal = isWithdrawalJournal(j)
  const ok = await confirm({
    title: withdrawal ? 'Hapus Jurnal Penarikan Laba?' : 'Hapus Jurnal?',
    message: withdrawal
      ? `Jurnal ${j.journal_number} adalah penarikan laba. Menghapusnya akan MENAIKKAN kembali laba tersedia seolah penarikan tidak pernah terjadi. Lanjutkan?`
      : `Jurnal ${j.journal_number} akan dihapus permanen dan tidak dapat dikembalikan.`,
    confirmText: withdrawal ? 'Ya, Hapus Penarikan' : 'Ya, Hapus',
    cancelText: 'Batal',
    variant: 'danger',
  })
  if (!ok) return

  deletingId.value = j.id
  try {
    await store.deleteJournal(j.id, withdrawal)
    expandedIds.delete(j.id)
    toast.success('Berhasil!', 'Jurnal berhasil dihapus')
  } catch (e) {
    toast.error('Gagal!', e instanceof Error ? e.message : 'Gagal menghapus jurnal')
  } finally {
    deletingId.value = null
  }
}

const statusFilter = ref<'semua' | 'posted'>('semua')
const statusOptions = [
  { value: 'semua', label: 'Semua' },
  { value: 'posted', label: 'Posted' },
] as const

const periodFilter = ref<string>('semua')
const periodOptions = [
  { value: 'semua', label: 'Semua' },
  { value: 'terbaru', label: 'Terbaru' },
  { value: 'hari-ini', label: 'Hari Ini' },
  { value: 'minggu-ini', label: 'Minggu Ini' },
  { value: 'bulan-ini', label: 'Bulan Ini' },
  { value: 'bulan-lalu', label: 'Bulan Lalu' },
] as const

/** Chip rentang di mobile (urutan mengikuti referensi). */
const mobileRangeOptions = [
  { value: 'hari-ini', label: 'Hari Ini' },
  { value: 'minggu-ini', label: 'Minggu Ini' },
  { value: 'bulan-ini', label: 'Bulan Ini' },
  { value: 'semua', label: 'Semua' },
] as const

const sourceFilter = ref<string>('semua')
const searchQuery = ref('')

/** Urutan tampil chip sumber jurnal. */
const REF_ORDER = [
  'transaction',
  'payment',
  'return',
  'manual',
  'adjusting',
  'purchase',
  'purchase_payment',
  'purchase_return',
  'payroll',
  'closing',
  'reclassify',
  'stock_adjustment',
  'void',
]

const showFilterModal = ref(false)
const startDate = ref<string | undefined>(undefined)
const endDate = ref<string | undefined>(undefined)
const tempStartDate = ref('')
const tempEndDate = ref('')

// Kartu jurnal yang sedang dibuka (expand)
const expandedIds = reactive(new Set<string>())
const isExpanded = (id: string) => expandedIds.has(id)
const toggleExpand = (id: string) => {
  if (expandedIds.has(id)) expandedIds.delete(id)
  else expandedIds.add(id)
}

// Pagination (desktop)
const currentPage = ref(1)
const itemsPerPage = 10

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredJournals.value.length / itemsPerPage))
)

const paginatedJournals = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredJournals.value.slice(start, start + itemsPerPage)
})

const paginationInfo = computed(() => {
  const total = filteredJournals.value.length
  if (total === 0) return '0 jurnal'
  const start = (currentPage.value - 1) * itemsPerPage + 1
  const end = Math.min(currentPage.value * itemsPerPage, total)
  return `${start}-${end} dari ${total}`
})

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const previousPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

// Auto register/unregister modal di navigation stack
useAutoNavigationStack(showFilterModal, 'journal-list-filter-modal')

const openFilterModal = () => {
  tempStartDate.value = startDate.value || ''
  tempEndDate.value = endDate.value || ''
  showFilterModal.value = true
}

const applyQuickPeriod = (period: string) => {
  periodFilter.value = period

  if (period === 'semua') {
    startDate.value = undefined
    endDate.value = undefined
    return
  }

  // Gunakan zona waktu lokal (bukan UTC)
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const day = today.getDate()

  // Helper untuk format tanggal ke YYYY-MM-DD
  const formatDate = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  switch (period) {
    case 'terbaru':
      // 7 hari terakhir
      const sevenDaysAgo = new Date(year, month, day - 7)
      startDate.value = formatDate(sevenDaysAgo)
      endDate.value = formatDate(new Date(year, month, day))
      break

    case 'hari-ini':
      startDate.value = formatDate(new Date(year, month, day))
      endDate.value = formatDate(new Date(year, month, day))
      break

    case 'minggu-ini':
      const dayOfWeek = today.getDay()
      const startOfWeek = new Date(year, month, day - dayOfWeek)
      const endOfWeek = new Date(year, month, day + (6 - dayOfWeek))
      startDate.value = formatDate(startOfWeek)
      endDate.value = formatDate(endOfWeek)
      break

    case 'bulan-ini':
      startDate.value = formatDate(new Date(year, month, 1))
      endDate.value = formatDate(new Date(year, month + 1, 0))
      break

    case 'bulan-lalu':
      startDate.value = formatDate(new Date(year, month - 1, 1))
      endDate.value = formatDate(new Date(year, month, 0))
      break
  }
}

/** Filter tanggal & status (dipakai untuk hitungan chip sumber). */
const journalsInRange = computed(() => {
  let journals = store.journals

  if (statusFilter.value !== 'semua') {
    journals = journals.filter((j) => j.status === statusFilter.value)
  }

  if (startDate.value || endDate.value) {
    journals = journals.filter((j) => {
      // Tanggal bisnis = bagian tanggal UTC dari entry_date (lihat
      // businessDateFromIso). Konversi ke zona lokal bisa menggeser hari.
      const entryDateStr = businessDateFromIso(j.entry_date)

      if (startDate.value && entryDateStr < startDate.value) return false
      if (endDate.value && entryDateStr > endDate.value) return false
      return true
    })
  }

  return journals
})

const getRefLabel = (ref: string) => {
  const labels: Record<string, string> = {
    manual: 'Manual',
    transaction: 'Penjualan',
    return: 'Retur',
    payment: 'Pembayaran',
    void: 'Void',
    purchase: 'Pembelian',
    purchase_payment: 'Bayar Utang',
    purchase_return: 'Retur Beli',
    payroll: 'Gaji',
    closing: 'Tutup Buku',
    reclassify: 'Reklasifikasi',
    stock_adjustment: 'Adj. Stok',
    adjusting: 'Penyesuaian',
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

/** Chip sumber jurnal (dengan jumlah) dari jurnal pada rentang terpilih. */
const sourceOptions = computed(() => {
  const counts = new Map<string, number>()
  for (const j of journalsInRange.value) {
    const key = j.reference_type || 'manual'
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts.entries()]
    .sort(([a], [b]) => {
      const ia = REF_ORDER.indexOf(a)
      const ib = REF_ORDER.indexOf(b)
      return (ia === -1 ? REF_ORDER.length : ia) - (ib === -1 ? REF_ORDER.length : ib)
    })
    .map(([value, count]) => ({ value, label: getRefLabel(value), count }))
})

/** Ada filter tanggal manual yang tidak berasal dari chip periode. */
const isCustomRange = computed(
  () => periodFilter.value === 'semua' && !!(startDate.value || endDate.value)
)

const filteredJournals = computed(() => {
  let journals = journalsInRange.value

  // Filter berdasarkan sumber jurnal
  if (sourceFilter.value !== 'semua') {
    journals = journals.filter((j) => (j.reference_type || 'manual') === sourceFilter.value)
  }

  // Pencarian keterangan, no. jurnal, referensi, atau akun
  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    journals = journals.filter((j) => {
      const haystack = [
        j.journal_number,
        j.description,
        j.reference_id || '',
        ...(j.lines || []).map((l) => `${l.account_name} ${l.account_code}`),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }

  // Urutkan dari tanggal terbaru, lalu waktu pembuatan terbaru
  return [...journals].sort((a, b) => {
    const dateA = new Date(a.entry_date).getTime()
    const dateB = new Date(b.entry_date).getTime()

    // Primary sort: entry_date (terbaru dulu)
    if (dateB !== dateA) {
      return dateB - dateA
    }

    // Secondary sort: created_at (terbaru dulu) untuk jurnal dengan tanggal sama
    const createdA = new Date(a.created_at).getTime()
    const createdB = new Date(b.created_at).getTime()
    return createdB - createdA
  })
})

// Kembali ke halaman 1 saat filter berubah
watch([statusFilter, sourceFilter, searchQuery, startDate, endDate], () => {
  currentPage.value = 1
})

// Bila sumber yang dipilih hilang dari rentang baru, kembalikan ke "Semua"
watch(sourceOptions, (opts) => {
  if (sourceFilter.value !== 'semua' && !opts.some((o) => o.value === sourceFilter.value)) {
    sourceFilter.value = 'semua'
  }
})

// Jaga agar currentPage tidak melebihi totalPages (mis. setelah hapus data)
watch(totalPages, (tp) => {
  if (currentPage.value > tp) currentPage.value = tp
})

const applyDateFilter = () => {
  startDate.value = tempStartDate.value || undefined
  endDate.value = tempEndDate.value || undefined
  periodFilter.value = 'semua' // Reset periode cepat saat apply manual
  showFilterModal.value = false
}

const resetDateFilter = () => {
  tempStartDate.value = ''
  tempEndDate.value = ''
  startDate.value = undefined
  endDate.value = undefined
  periodFilter.value = 'semua'
  showFilterModal.value = false
}

const journalTotal = (j: JournalEntry) => {
  return (j.lines || []).reduce((sum, l) => sum + (l.debit || 0), 0)
}

const journalTotalDebit = (j: JournalEntry) => {
  return (j.lines || []).reduce((sum, l) => sum + (l.debit || 0), 0)
}

const journalTotalCredit = (j: JournalEntry) => {
  return (j.lines || []).reduce((sum, l) => sum + (l.credit || 0), 0)
}

/**
 * ID transaksi yang bisa dibuka dari jurnal ini.
 * Jurnal penjualan menyimpan id transaksi, dan jurnal pembayaran menyimpan
 * id transaksi yang dibayar — keduanya bisa dibuka di detail transaksi.
 * Tipe lain (retur, pembelian, dll.) menyimpan id dokumennya sendiri.
 */
const transactionIdOf = (j: JournalEntry): string | null => {
  if (!j.reference_id) return null
  return j.reference_type === 'transaction' || j.reference_type === 'payment'
    ? j.reference_id
    : null
}

/** Baris jurnal, urutkan debit dulu lalu kredit agar mudah dibaca di mobile. */
const journalLines = (j: JournalEntry) => {
  return [...(j.lines || [])].sort((a, b) => {
    const aDebit = a.debit || 0
    const bDebit = b.debit || 0
    if (aDebit && !bDebit) return -1
    if (!aDebit && bDebit) return 1
    return 0
  })
}

/** Angka tanpa simbol mata uang (kolom tabel sempit). */
const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatDate = (dateString: string) => {
  // `entry_date` = tanggal_bisnis + jam, jadi bagian tanggal UTC adalah
  // tanggal bisnis. `new Date(...)` akan menggesernya di zona > UTC.
  const d = parseBusinessDate(dateString)
  return d
    ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : dateString
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = { posted: 'Posted', draft: 'Draft' }
  return labels[status] || status
}

const getStatusBadge = (status: string) => {
  const badges: Record<string, string> = {
    posted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    draft: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  }
  return badges[status] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
}

/** Terapkan pencarian dari ?q= (dipakai tautan dari Buku Besar). */
const applyQuerySearch = (): boolean => {
  const q = route.query.q
  if (typeof q !== 'string' || !q.trim()) return false
  searchQuery.value = q.trim()
  // Jurnal rujukan bisa di luar rentang default → tampilkan semua periode
  applyQuickPeriod('semua')
  return true
}

onMounted(async () => {
  // Mobile default rentang = bulan ini (mengikuti referensi), kecuali datang
  // dari tautan jurnal (?q=...) yang butuh seluruh periode. Desktop tetap
  // menampilkan semua jurnal agar perilaku lama tidak berubah.
  if (!applyQuerySearch() && window.matchMedia('(max-width: 767px)').matches) {
    applyQuickPeriod('bulan-ini')
  }
  await store.fetchJournals()
})

onActivated(async () => {
  // Refresh journals setiap kali halaman diaktifkan (user kembali dari halaman lain)
  // Ini memastikan jurnal baru langsung terlihat
  await store.fetchJournals()
})
</script>
