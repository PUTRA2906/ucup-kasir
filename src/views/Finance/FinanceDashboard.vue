<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Dashboard Keuangan" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="pb-28 md:hidden">
      <header class="mb-4 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <router-link
            to="/quick-menu/keuangan"
            aria-label="Kembali"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-300"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </router-link>
          <div>
            <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Ringkasan &amp; posisi kas</p>
            <h1 class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Keuangan</h1>
          </div>
        </div>
        <router-link
          v-if="can('finance.write')"
          to="/finance/journal/new"
          class="flex items-center gap-1.5 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 active:scale-95"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Catat
        </router-link>
      </header>

      <!-- Skeleton -->
      <div v-if="loading" class="space-y-4">
        <div class="h-40 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
        <div class="grid grid-cols-3 gap-2">
          <div v-for="i in 3" :key="i" class="h-20 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
        </div>
        <div class="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <!-- Error -->
      <div v-else-if="loadError" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ loadError }}</p>
        <button
          @click="fetchData"
          class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
        >
          Coba Lagi
        </button>
      </div>

      <div v-else class="space-y-5">
        <!-- Periode tertutup / peringatan -->
        <div v-if="lastClosedPeriod" class="rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <p class="text-xs font-bold text-slate-900 dark:text-white">
            Periode terakhir ditutup: {{ formatPeriod(lastClosedPeriod) }}
          </p>
          <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Transaksi dalam periode ini tidak dapat diubah.</p>
        </div>
        <div v-if="hasOldTransactions" class="rounded-2xl bg-amber-50 p-3.5 dark:bg-amber-500/10">
          <p class="text-xs font-bold text-amber-900 dark:text-amber-200">
            Ada transaksi &gt; 30 hari belum masuk periode tertutup
          </p>
          <router-link to="/finance/closing-periods" class="mt-0.5 block text-[11px] font-semibold text-amber-700 underline dark:text-amber-300">
            Tutup periode sekarang →
          </router-link>
        </div>

        <!-- Kartu total saldo -->
        <section class="rounded-3xl bg-blue-600 p-4 text-white shadow-md">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-blue-100">Total Saldo</span>
            <button
              type="button"
              class="rounded-xl bg-white/15 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/25 active:scale-95"
              @click="masked = !masked"
            >
              {{ masked ? 'Tampilkan' : 'Sembunyikan' }}
            </button>
          </div>
          <div class="mt-2 text-2xl font-extrabold leading-none tracking-tight">
            {{ masked ? 'Rp ••••••' : formatCurrency(totalBalance) }}
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2 text-[11px]">
            <div class="rounded-2xl bg-white/15 p-2.5">
              <div class="font-semibold text-blue-100">Kas Tunai</div>
              <div class="mt-0.5 font-extrabold">{{ masked ? 'Rp •••' : formatCurrency(cashOnlyBalance) }}</div>
            </div>
            <div class="rounded-2xl bg-white/15 p-2.5">
              <div class="font-semibold text-blue-100">{{ bankAccountName }}</div>
              <div class="mt-0.5 font-extrabold">{{ masked ? 'Rp •••' : formatCurrency(bankOnlyBalance) }}</div>
            </div>
          </div>
        </section>

        <!-- Stat hari ini -->
        <section class="grid grid-cols-3 gap-2">
          <div class="rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <div class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Masuk Hari Ini</div>
            <div class="mt-1 text-[11px] font-extrabold leading-tight text-slate-900 dark:text-white">
              {{ masked ? 'Rp •••' : formatCurrency(todayCashFlow.cashIn) }}
            </div>
          </div>
          <div class="rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <div class="text-[10px] font-bold text-rose-600 dark:text-rose-400">Keluar Hari Ini</div>
            <div class="mt-1 text-[11px] font-extrabold leading-tight text-slate-900 dark:text-white">
              {{ masked ? 'Rp •••' : formatCurrency(todayCashFlow.cashOut) }}
            </div>
          </div>
          <div class="rounded-2xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <div class="text-[10px] font-bold text-amber-600 dark:text-amber-400">Piutang</div>
            <div class="mt-1 text-[11px] font-extrabold leading-tight text-slate-900 dark:text-white">
              {{ masked ? 'Rp •••' : formatCurrency(receivableBalance) }}
            </div>
          </div>
        </section>

        <!-- Mutasi kas & bank -->
        <section class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Mutasi Kas &amp; Bank</h2>
            <button
              type="button"
              class="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              @click="showFilterModal = true"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ formatDateRange() }}
            </button>
          </div>

          <!-- Filter arah mutasi -->
          <div class="no-scrollbar flex gap-2 overflow-x-auto">
            <button
              v-for="opt in mutationFilterOptions"
              :key="opt.value"
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition active:scale-95"
              :class="
                mutationFilter === opt.value
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="mutationFilter = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>

          <div
            v-if="filteredMutations.length === 0"
            class="rounded-3xl border border-dashed border-slate-300 bg-white py-10 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
          >
            Belum ada mutasi.
          </div>
          <div v-else class="space-y-2.5">
            <div
              v-for="line in filteredMutations.slice(0, 20)"
              :key="line.journal_number + line.entry_date + line.account_code"
              class="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
            >
              <div class="flex min-w-0 items-center gap-3">
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  :class="line.debit > 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'"
                >
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path v-if="line.debit > 0" d="M12 19V5M5 12l7-7 7 7" />
                    <path v-else d="M12 5v14M19 12l-7 7-7-7" />
                  </svg>
                </span>
                <div class="min-w-0">
                  <p class="truncate text-xs font-bold text-slate-900 dark:text-white">{{ line.description }}</p>
                  <p class="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {{ formatDateTime(line.entry_date) }}
                    <template v-if="line.account_name">
                      • <span class="text-blue-600 dark:text-blue-400">{{ line.account_name }}</span>
                    </template>
                  </p>
                </div>
              </div>
              <p
                class="shrink-0 text-xs font-extrabold"
                :class="line.debit > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
              >
                {{ masked ? '•••' : (line.debit > 0 ? '+' : '−') + formatCurrency(line.debit > 0 ? line.debit : line.credit) }}
              </p>
            </div>
          </div>
        </section>

        <!-- Saldo akun aset -->
        <section v-if="assetBalances.length > 0" class="space-y-2.5">
          <div class="flex items-center justify-between">
            <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">Saldo Akun (Aset)</h2>
            <router-link to="/finance/balance-sheet" class="text-[11px] font-semibold text-blue-600 dark:text-blue-400">Neraca →</router-link>
          </div>
          <div class="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700/60 dark:bg-slate-800 dark:shadow-none">
            <router-link
              v-for="acc in assetBalances.slice(0, 5)"
              :key="acc.account_id"
              :to="`/finance/ledger?account=${acc.account_id}`"
              class="flex items-center gap-3 p-3.5 active:bg-slate-50 dark:active:bg-slate-700/50"
            >
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                {{ acc.account_code.split('-')[1] }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-xs font-bold text-slate-900 dark:text-white">{{ acc.account_name }}</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">{{ acc.account_code }}</p>
              </div>
              <p class="shrink-0 text-xs font-extrabold text-slate-900 dark:text-white">
                {{ masked ? 'Rp •••' : formatCurrency(acc.balance) }}
              </p>
            </router-link>
          </div>
        </section>
      </div>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <div class="text-center">
        <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
        <p class="text-sm text-gray-500 dark:text-gray-400">Memuat data keuangan...</p>
      </div>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
      <p class="text-sm text-red-600 dark:text-red-400">{{ loadError }}</p>
      <button
        @click="fetchData"
        class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
      >
        Coba Lagi
      </button>
    </div>

    <!-- Content -->
    <div v-else class="space-y-4 pb-6">
      <!-- Indikator Periode Tertutup -->
      <div v-if="lastClosedPeriod" class="rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-500/30 dark:bg-blue-500/10">
        <div class="flex items-center gap-2">
          <svg class="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p class="text-sm font-semibold text-blue-900 dark:text-blue-100">
              Periode Terakhir Ditutup: {{ formatPeriod(lastClosedPeriod) }}
            </p>
            <p class="text-xs text-blue-700 dark:text-blue-300">
              Transaksi dalam periode ini tidak dapat diubah.
            </p>
          </div>
        </div>
      </div>

      <!-- Warning: Transaksi Lama Belum Masuk Periode Tertutup -->
      <div v-if="hasOldTransactions" class="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
        <div class="flex items-center gap-2">
          <svg class="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p class="text-sm font-semibold text-amber-900 dark:text-amber-100">
              Ada transaksi > 30 hari yang belum masuk periode tertutup
            </p>
            <button
              @click="router.push('/finance/closing-periods')"
              class="text-xs text-amber-700 underline hover:no-underline dark:text-amber-300"
            >
              Tutup periode sekarang →
            </button>
          </div>
        </div>
      </div>

      <!-- Filter Pills (Mobile) -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2 md:hidden">
        <button
          @click="showFilterModal = true"
          class="flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 whitespace-nowrap dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        >
          <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {{ formatDateRange() }}
        </button>
      </div>

      <!-- Summary Cards (Mobile 2 Kolom) -->
      <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <!-- Card: Saldo Kas -->
        <div class="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-3.5 shadow-sm dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-gray-900">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Saldo Kas</span>
            <div class="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20">
              <svg class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <p class="mb-0.5 text-lg font-black leading-none text-gray-900 dark:text-white">
            {{ formatCurrency(cashBalance) }}
          </p>
          <p class="text-[9px] text-emerald-600 dark:text-emerald-400">
            Masuk {{ formatCurrency(cashFlow.cashIn) }}
          </p>
          <p class="text-[9px] text-red-600 dark:text-red-400">
            Keluar {{ formatCurrency(cashFlow.cashOut) }}
          </p>
        </div>

        <!-- Card: Piutang -->
        <div class="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-3.5 shadow-sm dark:border-amber-500/30 dark:from-amber-500/10 dark:to-gray-900">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Piutang</span>
            <div class="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/20">
              <svg class="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="mb-0.5 text-lg font-black leading-none text-gray-900 dark:text-white">
            {{ formatCurrency(receivableBalance) }}
          </p>
          <p class="text-[9px] text-amber-600 dark:text-amber-400">Piutang Usaha</p>
          <button
            @click="router.push('/finance/ledger?account=piutang')"
            class="mt-1 text-[9px] font-medium text-amber-700 underline hover:no-underline dark:text-amber-300"
          >
            Lihat Buku Besar
          </button>
        </div>

        <!-- Card: Laba Bersih -->
        <div class="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-3.5 shadow-sm dark:border-purple-500/30 dark:from-purple-500/10 dark:to-gray-900">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Laba Bersih</span>
            <div class="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-500/20">
              <svg class="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <p class="mb-0.5 text-lg font-black leading-none text-gray-900 dark:text-white">
            {{ formatCurrency(netProfit) }}
          </p>
          <p class="text-[9px] text-purple-600 dark:text-purple-400">Pendapatan − Beban</p>
        </div>

        <!-- Card: Total Aset -->
        <div class="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-3.5 shadow-sm dark:border-blue-500/30 dark:from-blue-500/10 dark:to-gray-900">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Total Aset</span>
            <div class="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/20">
              <svg class="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <p class="mb-0.5 text-lg font-black leading-none text-gray-900 dark:text-white">
            {{ formatCurrency(totalAssets) }}
          </p>
          <button
            @click="router.push('/finance/balance-sheet')"
            class="mt-1 text-[9px] font-medium text-blue-700 underline hover:no-underline dark:text-blue-300"
          >
            Lihat Neraca
          </button>
        </div>
      </div>

      <!-- Quick Action: Laporan Keuangan Lengkap -->
      <button
        @click="router.push('/finance/statements')"
        class="flex w-full items-center gap-3 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-3.5 text-left shadow-sm transition hover:shadow-md active:scale-[0.99] dark:border-blue-500/30 dark:from-blue-500/10 dark:to-gray-900"
      >
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-6m4 6V7m4 10v-3M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-bold text-gray-900 dark:text-white">Laporan Keuangan Lengkap</p>
          <p class="text-[10px] text-gray-500 dark:text-gray-400">Laba rugi · perubahan ekuitas · posisi keuangan</p>
        </div>
        <svg class="h-4 w-4 shrink-0 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <!-- Akun dengan Saldo Terbesar -->
      <div class="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div class="mb-3 flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-700">
          <h3 class="text-sm font-bold text-gray-900 dark:text-white">Saldo Akun (Aset)</h3>
          <button
            @click="router.push('/finance/balance-sheet')"
            class="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Neraca →
          </button>
        </div>
        <div v-if="assetBalances.length === 0" class="py-6 text-center">
          <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada saldo akun. Mulai dengan jurnal atau transaksi penjualan.</p>
          <button
            @click="router.push('/finance/journal/new')"
            class="mt-3 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
          >
            + Buat Jurnal
          </button>
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="acc in assetBalances.slice(0, 5)"
            :key="acc.account_id"
            @click="router.push(`/finance/ledger?account=${acc.account_id}`)"
            class="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 p-2.5 hover:border-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-500/50"
          >
            <div class="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-[10px] font-bold text-blue-600 dark:text-blue-400">
              {{ acc.account_code.split('-')[1] }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="truncate text-xs font-medium text-gray-900 dark:text-white">{{ acc.account_name }}</p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">{{ acc.account_code }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(acc.balance) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Arus Kas Terbaru -->
      <div class="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div class="mb-3 flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-700">
          <h3 class="text-sm font-bold text-gray-900 dark:text-white">Arus Kas Terbaru</h3>
          <button
            @click="router.push('/finance/cash-flow')"
            class="text-[10px] font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Detail →
          </button>
        </div>
        <div v-if="cashFlow.lines.length === 0" class="py-6 text-center">
          <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada arus kas di periode ini.</p>
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="line in cashFlow.lines.slice(0, 5)"
            :key="line.journal_number + line.entry_date"
            class="flex items-center gap-2.5"
          >
            <div
              class="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
              :class="line.debit > 0 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  v-if="line.debit > 0"
                  stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 11l5-5m0 0l5 5m-5-5v12"
                />
                <path
                  v-else
                  stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 13l5 5m0 0l5-5m-5 5V6"
                />
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="truncate text-xs font-medium text-gray-900 dark:text-white">{{ line.description }}</p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">{{ formatDateTime(line.entry_date) }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs font-bold" :class="line.debit > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">
                {{ line.debit > 0 ? '+' : '−' }}{{ formatCurrency(line.debit > 0 ? line.debit : line.credit) }}
              </p>
            </div>
          </div>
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
      <div
        class="w-full max-w-md rounded-t-3xl bg-white p-6 md:rounded-2xl dark:bg-gray-900"
        @click.stop
      >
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
            <label class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Rentang Waktu</label>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="opt in rangeOptions"
                :key="opt.value"
                @click="tempRange = opt.value"
                class="rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                :class="tempRange === opt.value ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <!-- Custom Date Range -->
          <div>
            <label class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Custom Range</label>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Dari</label>
                <DateField
                  v-model="tempCustom.start"
                  title="Tanggal Mulai"
                  button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Sampai</label>
                <DateField
                  v-model="tempCustom.end"
                  title="Tanggal Selesai"
                  button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div class="flex gap-2 pt-2">
            <button
              @click="showFilterModal = false; tempRange = 'thisMonth'"
              class="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Batal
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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DateField from '@/components/common/DateField.vue'
import { useFinanceStore } from '@/stores/finance'
import { useNavigationStack } from '@/composables/useNavigationStack'
import { useToast } from '@/composables/useToast'
import { usePermission } from '@/composables/usePermission'
import { businessTimeFromIso, localTodayStr, localDateOffsetStr, localDateStr, parseBusinessDate } from '@/utils/date'
import { financeServiceAdapter as financeService } from '@/services'
import type { ClosingPeriod } from '@/types/database'

const router = useRouter()
const store = useFinanceStore()
const { registerModal, unregisterModal } = useNavigationStack()
const { can } = usePermission()

const toast = useToast()

// Sembunyikan nominal (mockup: toggle "Sembunyikan Saldo")
const masked = ref(localStorage.getItem('finance_masked') === 'true')
watch(masked, (v) => localStorage.setItem('finance_masked', String(v)))

const showFilterModal = ref(false)
const loadError = ref<string | null>(null)
const tempRange = ref('thisMonth')
const lastClosedPeriod = ref<ClosingPeriod | null>(null)
const hasOldTransactions = ref(false)
const tempCustom = ref({
  start: localTodayStr(),
  end: localTodayStr(),
})

const rangeOptions = [
  { value: 'today', label: 'Hari Ini' },
  { value: '7days', label: '7 Hari' },
  { value: '30days', label: '30 Hari' },
  { value: 'thisMonth', label: 'Bulan Ini' },
]

// Periode aktif (start, end ISO date)
const startDate = ref('')
const endDate = ref('')

const loading = computed(() => store.loading)

const balances = ref<any[]>([])
const cashFlow = ref<any>({ cashIn: 0, cashOut: 0, netCash: 0, lines: [] })
// Arus kas khusus hari ini (kartu stat selalu "Hari Ini", tidak ikut filter periode)
const todayCashFlow = ref<{ cashIn: number; cashOut: number }>({ cashIn: 0, cashOut: 0 })
// Aktivitas pendapatan/beban periode (tanpa jurnal penutup/penyesuaian)
const periodActivity = ref<{ totalPendapatan: number; totalBeban: number; labaBersih: number } | null>(null)

// Filter arah mutasi (gaya mockup: Semua / Masuk / Keluar)
const mutationFilter = ref<'all' | 'in' | 'out'>('all')
const mutationFilterOptions = [
  { value: 'all', label: 'Semua' },
  { value: 'in', label: 'Masuk' },
  { value: 'out', label: 'Keluar' },
] as const

const filteredMutations = computed(() => {
  const lines: any[] = cashFlow.value.lines || []
  if (mutationFilter.value === 'all') return lines
  return lines.filter((l) => (mutationFilter.value === 'in' ? l.debit > 0 : l.credit > 0))
})

const cashBalance = computed(() => {
  const kas = balances.value.find((b) => b.account_code === '1-1000')
  const bank = balances.value.find((b) => b.account_code === '1-1010')
  return (kas?.balance || 0) + (bank?.balance || 0)
})

// Rincian untuk kartu total saldo (mobile)
const cashOnlyBalance = computed(
  () => balances.value.find((b) => b.account_code === '1-1000')?.balance || 0
)
const bankAccount = computed(() => balances.value.find((b) => b.account_code === '1-1010'))
const bankOnlyBalance = computed(() => bankAccount.value?.balance || 0)
const bankAccountName = computed(() => bankAccount.value?.account_name || 'Rekening Bank')
const totalBalance = computed(() => cashOnlyBalance.value + bankOnlyBalance.value)

const receivableBalance = computed(() => {
  const piutang = balances.value.find((b) => b.account_code === '1-1100')
  return piutang?.balance || 0
})

const assetBalances = computed(() =>
  balances.value.filter((b) => b.account_type === 'aset' && b.balance !== 0)
)

// Saldo bertanda (konsisten dengan Neraca) — Math.abs membuat kas overdraw
// terlihat sebagai aset positif sehingga total bertentangan dengan halaman Neraca
const totalAssets = computed(() =>
  assetBalances.value.reduce((sum, b) => sum + b.balance, 0)
)

// Laba bersih = aktivitas pendapatan − beban periode.
// PENTING: tidak dihitung dari saldo akun karena jurnal penutup men-nol-kan
// akun pendapatan/beban (laba akan tampak 0 setelah tutup buku).
const netProfit = computed(() => periodActivity.value?.labaBersih || 0)

const setPeriod = (start: string, end: string) => {
  startDate.value = start
  endDate.value = end
}

// Anti race-condition + tangani error (sebelumnya tanpa try/catch → unhandled rejection,
// kartu diam-diam Rp0 saat jaringan bermasalah)
let fetchSeq = 0
const fetchData = async () => {
  const seq = ++fetchSeq
  loadError.value = null
  try {
    const today = localTodayStr()
    const [bal, cf, todayCf, activity] = await Promise.all([
      store.getAccountBalances(endDate.value || undefined),
      store.getCashFlow(startDate.value || undefined, endDate.value || undefined),
      store.getCashFlow(today, today),
      startDate.value && endDate.value
        ? store.getPeriodActivity(startDate.value, endDate.value)
        : Promise.resolve(null),
    ])
    if (seq !== fetchSeq) return
    balances.value = bal
    cashFlow.value = cf
    todayCashFlow.value = { cashIn: todayCf.cashIn, cashOut: todayCf.cashOut }
    periodActivity.value = activity
  } catch (e: any) {
    if (seq !== fetchSeq) return
    loadError.value = e.message || 'Gagal memuat data keuangan'
    toast.error('Gagal!', loadError.value || 'Gagal memuat data keuangan')
  }
}

const applyFilter = () => {
  // Tanggal lokal — hindari bug UTC (toISOString = kemarin sebelum jam 07:00 WIB)
  const endIso = localTodayStr()

  let start = ''
  switch (tempRange.value) {
    case 'today':
      start = endIso
      break
    case '7days':
      start = localDateOffsetStr(-6)
      break
    case '30days':
      start = localDateOffsetStr(-29)
      break
    default:
      start = tempCustom.value.start
  }
  // Preset quick-range selalu berakhir hari ini (bukan nilai custom tertinggal)
  const end = tempRange.value === 'custom' ? tempCustom.value.end || endIso : endIso

  setPeriod(start, end)
  showFilterModal.value = false
  fetchData()
}

const formatDateRange = () => {
  if (!startDate.value || !endDate.value) return 'Bulan Ini'
  if (startDate.value === endDate.value) {
    return new Date(startDate.value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  return `${new Date(startDate.value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${new Date(endDate.value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatDateTime = (dateString: string) => {
  // Tanggal bisnis = bagian tanggal UTC; jam dibaca literal (jam WIB).
  const d = parseBusinessDate(dateString)
  const time = businessTimeFromIso(dateString)
  if (!d) return dateString
  const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  return time ? `${date} · ${time}` : date
}

// Register/unregister modal di navigation stack
watch(showFilterModal, (isOpen) => {
  if (isOpen) {
    registerModal('finance-filter-modal', () => {
      showFilterModal.value = false
    })
  } else {
    unregisterModal('finance-filter-modal')
  }
})

onMounted(async () => {
  // Default: bulan ini (tanggal lokal, bukan UTC)
  const today = new Date()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
  setPeriod(localDateStr(firstDay), localTodayStr())
  tempCustom.value.end = localTodayStr()
  await fetchData()
  await fetchClosingPeriods()
})

const fetchClosingPeriods = async () => {
  try {
    const periods = await financeService.getClosingPeriods()
    // Ambil periode tertutup terakhir
    const closed = periods.filter(p => p.status === 'closed')
    if (closed.length > 0) {
      lastClosedPeriod.value = closed[0]
    }

    // Cek apakah ada transaksi > 30 hari yang belum masuk periode tertutup
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const cutoffDate = thirtyDaysAgo.toISOString().split('T')[0]

    // Jika ada periode tertutup, cek apakah cutoff date sudah masuk periode tertutup
    if (lastClosedPeriod.value) {
      hasOldTransactions.value = cutoffDate > lastClosedPeriod.value.period_end
    } else {
      // Jika belum ada periode tertutup sama sekali
      hasOldTransactions.value = true
    }
  } catch (error) {
    // Silent fail - notifikasi closing period tidak krusial
    console.error('Failed to fetch closing periods:', error)
  }
}

const formatPeriod = (period: ClosingPeriod) => {
  const start = new Date(period.period_start + 'T00:00:00')
  const end = new Date(period.period_end + 'T00:00:00')
  return `${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`
}
</script>
