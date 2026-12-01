<template>
  <div class="space-y-4">
    <!-- Error -->
    <div
      v-if="loadError"
      class="rounded-2xl border border-red-200 bg-red-50 p-3.5 dark:border-red-500/30 dark:bg-red-500/10"
    >
      <p class="text-xs font-semibold text-red-600 dark:text-red-400">{{ loadError }}</p>
      <button
        type="button"
        class="mt-1.5 text-[11px] font-bold text-red-700 underline dark:text-red-300"
        @click="load"
      >
        Coba lagi
      </button>
    </div>

    <!-- Skeleton -->
    <template v-if="loading && !loadedOnce">
      <div class="h-[150px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      <div class="h-[84px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      <div class="h-[72px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      <div class="h-[124px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
    </template>

    <template v-else>
      <!-- ============ Total saldo kas & bank ============ -->
      <section
        class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 p-4 text-white shadow-md"
      >
        <span class="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/10"></span>
        <div class="relative flex items-center justify-between">
          <span class="text-xs font-semibold text-blue-100">Total Saldo Kas &amp; Bank</span>
          <button
            type="button"
            class="rounded-xl bg-white/15 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-white/25 active:scale-95"
            @click="masked = !masked"
          >
            {{ masked ? 'Tampilkan' : 'Sembunyikan' }}
          </button>
        </div>
        <div class="relative mt-2 text-2xl font-extrabold leading-none tracking-tight">
          {{ masked ? 'Rp ••••••' : formatCurrency(totalBalance) }}
        </div>

        <div class="no-scrollbar relative mt-4 flex gap-2 overflow-x-auto">
          <router-link
            to="/laporan/mutasi-kas"
            class="min-w-[8.5rem] flex-1 shrink-0 rounded-2xl bg-white/15 p-2.5 text-left text-[11px] active:scale-95"
          >
            <span class="flex items-center justify-between">
              <span class="rounded-md bg-white/20 px-1.5 py-0.5 text-[9px] font-bold">Tunai</span>
              <svg class="h-3.5 w-3.5 text-blue-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5" />
                <path d="M16 14h.01" />
              </svg>
            </span>
            <span class="mt-1.5 block font-semibold text-blue-100">Kas Tunai</span>
            <span class="mt-0.5 block font-extrabold">{{ masked ? 'Rp •••' : formatCurrency(cashOnlyBalance) }}</span>
          </router-link>

          <router-link
            to="/laporan/mutasi-bank"
            class="min-w-[8.5rem] flex-1 shrink-0 rounded-2xl bg-white/15 p-2.5 text-left text-[11px] active:scale-95"
          >
            <span class="flex items-center justify-between">
              <span class="rounded-md bg-white/20 px-1.5 py-0.5 text-[9px] font-bold">Bank</span>
              <svg class="h-3.5 w-3.5 text-blue-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M12 3l9 5H3z" />
              </svg>
            </span>
            <span class="mt-1.5 block font-semibold text-blue-100">{{ bankAccountName }}</span>
            <span class="mt-0.5 block font-extrabold">{{ masked ? 'Rp •••' : formatCurrency(bankOnlyBalance) }}</span>
          </router-link>
        </div>
      </section>

      <!-- ============ Laba bersih riil (per periode berjalan) ============ -->
      <section
        class="flex items-center justify-between gap-3 rounded-3xl bg-white p-3.5 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
      >
        <router-link to="/finance/statements" class="min-w-0 flex-1 text-left active:scale-[.98]">
          <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Laba Bersih Riil</span>
          <span class="mt-1 block text-lg font-extrabold leading-none text-emerald-600 dark:text-emerald-400">
            {{ masked ? 'Rp •••' : formatCurrency(labaRiil) }}
          </span>
          <span class="mt-1.5 block text-[10px] leading-snug text-slate-400 dark:text-slate-500">
            Periode {{ periodLabel }}: {{ masked ? '•••' : formatCurrency(currentPeriodProfit) }}
            <template v-if="carryOverProfit > 0.5">
              <br />Sisa laba periode lalu: {{ masked ? '•••' : formatCurrency(carryOverProfit) }}
            </template>
            <template v-if="totalWithdrawn > 0.5">
              <br />Sudah ditarik: {{ masked ? '•••' : formatCurrency(totalWithdrawn) }}
            </template>
          </span>
        </router-link>
        <button
          v-if="canWrite"
          type="button"
          class="flex shrink-0 items-center gap-1.5 rounded-2xl bg-blue-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95"
          @click="openTarikLaba"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3v12" />
            <path d="M7 10l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          Tarik Laba
        </button>
      </section>

      <!-- ============ Tutup pembukuan ============ -->
      <button
        type="button"
        class="flex w-full items-center justify-between gap-3 rounded-3xl bg-white p-3.5 text-left shadow-[0_8px_24px_rgba(112,125,170,0.16)] active:scale-[.98] dark:bg-slate-800 dark:shadow-none"
        @click="router.push('/finance/closing-periods')"
      >
        <span class="flex min-w-0 items-center gap-3">
          <span
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            :class="closingState.iconClass"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <template v-if="closingState.locked">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </template>
              <template v-else>
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 7-2.6" />
              </template>
            </svg>
          </span>
          <span class="min-w-0">
            <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tutup Pembukuan</span>
            <span class="mt-0.5 block truncate text-sm font-extrabold text-slate-900 dark:text-white">
              {{ closingState.label }}
            </span>
          </span>
        </span>
        <span
          class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
          :class="closingState.chipClass"
        >
          {{ closingState.chip }}
        </span>
      </button>

      <!-- ============ Aksi cepat ============ -->
      <section
        v-if="canWrite"
        class="rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none"
      >
        <div class="flex items-center justify-between px-1 pb-2.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aksi Cepat</span>
          <span class="text-[10px] text-slate-400 dark:text-slate-500">Input langsung</span>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-50 px-2 py-2.5 transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
            @click="openTransfer"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 3 4 7l4 4" />
                <path d="M4 7h16" />
                <path d="m16 21 4-4-4-4" />
                <path d="M20 17H4" />
              </svg>
            </span>
            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-200">Transfer</span>
          </button>

          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-50 px-2 py-2.5 transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
            @click="openKasOut"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8" />
              </svg>
            </span>
            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-200">Catat Biaya</span>
          </button>

          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-slate-50 px-2 py-2.5 transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
            @click="openKasIn"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </span>
            <span class="text-[11px] font-bold text-slate-800 dark:text-slate-200">Masuk Lain</span>
          </button>
        </div>
      </section>

      <!-- ============ Menu modul keuangan ============ -->
      <section class="rounded-3xl bg-white p-3 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
        <div class="flex items-center justify-between px-1 pb-2.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Menu Modul Keuangan</span>
          <span class="text-[10px] text-slate-400 dark:text-slate-500">6 modul</span>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <router-link
            v-for="menu in moduleMenus"
            :key="menu.to"
            :to="menu.to"
            class="relative flex flex-col items-center gap-2 rounded-2xl bg-slate-50 p-3 text-center transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
          >
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path :d="menu.icon" />
              </svg>
            </span>
            <span>
              <span class="block text-[11px] font-bold leading-tight text-slate-900 dark:text-white">{{ menu.label }}</span>
              <span class="mt-0.5 block text-[9px] leading-tight text-slate-500 dark:text-slate-400">{{ menu.sub }}</span>
            </span>
          </router-link>
        </div>

        <!-- Modul tambahan di luar 6 modul utama -->
        <div class="mt-2 grid grid-cols-2 gap-2">
          <router-link
            to="/finance/accounts"
            class="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-left transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
          >
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
                <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
              </svg>
            </span>
            <span class="min-w-0">
              <span class="block truncate text-[11px] font-bold text-slate-900 dark:text-white">Akun</span>
              <span class="block truncate text-[9px] text-slate-500 dark:text-slate-400">Chart of accounts</span>
            </span>
          </router-link>

          <router-link
            to="/finance/cash-flow"
            class="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2.5 text-left transition hover:bg-slate-100 active:scale-95 dark:bg-slate-700/40 dark:hover:bg-slate-700/60"
          >
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m2 4h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2z" />
                <path d="M16 14h.01" />
              </svg>
            </span>
            <span class="min-w-0">
              <span class="block truncate text-[11px] font-bold text-slate-900 dark:text-white">Arus Kas</span>
              <span class="block truncate text-[9px] text-slate-500 dark:text-slate-400">Pemasukan &amp; pengeluaran</span>
            </span>
          </router-link>
        </div>
      </section>

      <!-- ============ Mutasi terakhir ============ -->
      <section class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Mutasi Terakhir</h2>
          <router-link to="/finance" class="text-[11px] font-bold text-blue-600 dark:text-blue-400">Lihat Semua</router-link>
        </div>
        <div class="space-y-3">
          <template v-if="recentMutations.length">
            <div
              v-for="line in recentMutations"
              :key="line.journal_number + line.entry_date + line.account_code"
              class="flex items-center justify-between gap-3 text-xs"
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
                  <div class="truncate font-bold text-slate-900 dark:text-white">{{ line.description }}</div>
                  <div class="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {{ formatDate(line.entry_date) }}<template v-if="businessTimeFromIso(line.entry_date)"> · {{ businessTimeFromIso(line.entry_date) }}</template> •
                    <span class="text-blue-600 dark:text-blue-400">{{ line.account_name }}</span>
                  </div>
                </div>
              </div>
              <div
                class="shrink-0 font-extrabold"
                :class="line.debit > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
              >
                {{ masked ? '•••' : (line.debit > 0 ? '+' : '−') + formatCurrency(line.debit > 0 ? line.debit : line.credit) }}
              </div>
            </div>
          </template>
          <div v-else class="py-4 text-center text-xs text-slate-400 dark:text-slate-500">Belum ada mutasi.</div>
        </div>
      </section>
    </template>

    <!-- ================= Sheet: Tarik Laba ================= -->
    <div
      v-if="showTarikLaba"
      class="fixed inset-0 z-[10050] flex items-end justify-center bg-black/50"
      @click.self="showTarikLaba = false"
    >
      <div class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-900" @click.stop>
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Tarik Laba</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">
              Laba riil tersedia {{ formatCurrency(labaRiil) }}
            </p>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="showTarikLaba = false"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-3">
          <div>
            <div class="mb-1 flex items-center justify-between">
              <label class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nominal</label>
              <button
                type="button"
                class="text-[10px] font-bold text-blue-600 dark:text-blue-400"
                @click="tarik.amount = Math.min(labaRiil, balanceOfKey(tarik.to))"
              >
                Maksimal
              </button>
            </div>
            <CurrencyInput
              v-model="tarik.amount"
              placeholder="0"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Ambil dari</label>
            <SelectField
              v-model="tarik.to"
              :options="cashAccountOptions"
              title="Pilih Akun"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
              Saldo {{ keyLabel(tarik.to) }}: {{ formatCurrency(balanceOfKey(tarik.to)) }}
            </p>
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Catatan (opsional)</label>
            <input
              v-model="tarik.note"
              type="text"
              placeholder="contoh: keperluan pribadi"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="posting"
            @click="submitTarikLaba"
          >
            <span v-if="posting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            {{ posting ? 'Menyimpan...' : 'Tarik Laba' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ================= Sheet: Transfer ================= -->
    <div
      v-if="showTransfer"
      class="fixed inset-0 z-[10050] flex items-end justify-center bg-black/50"
      @click.self="showTransfer = false"
    >
      <div class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-900" @click.stop>
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Transfer Kas</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Pindahkan dana antar kas &amp; bank</p>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="showTransfer = false"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-3">
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Dari</label>
            <div class="flex items-center gap-2">
              <div class="min-w-0 flex-1">
                <SelectField
                  v-model="transfer.from"
                  :options="cashAccountOptions"
                  title="Pilih Sumber"
                  button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                type="button"
                aria-label="Tukar arah"
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 active:scale-95 dark:border-slate-700 dark:text-slate-300"
                @click="swapTransfer"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M8 3 4 7l4 4" />
                  <path d="M4 7h16" />
                  <path d="m16 21 4-4-4-4" />
                  <path d="M20 17H4" />
                </svg>
              </button>
            </div>
            <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
              Ke {{ keyLabel(transfer.from === 'kas' ? 'bank' : 'kas') }} • Saldo
              {{ formatCurrency(balanceOfKey(transfer.from)) }}
            </p>
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nominal</label>
            <CurrencyInput
              v-model="transfer.amount"
              placeholder="0"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Catatan (opsional)</label>
            <input
              v-model="transfer.note"
              type="text"
              placeholder="contoh: setor tunai ke bank"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="posting"
            @click="submitTransfer"
          >
            <span v-if="posting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            {{ posting ? 'Menyimpan...' : 'Transfer' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ================= Sheet: Catat Biaya ================= -->
    <div
      v-if="showKasOut"
      class="fixed inset-0 z-[10050] flex items-end justify-center bg-black/50"
      @click.self="showKasOut = false"
    >
      <div class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-900" @click.stop>
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Catat Biaya</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Pengeluaran kas / bank</p>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="showKasOut = false"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-3">
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Keterangan</label>
            <input
              v-model="kasOut.title"
              type="text"
              placeholder="contoh: beli perlengkapan toko"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nominal</label>
            <CurrencyInput
              v-model="kasOut.amount"
              placeholder="0"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Akun Beban</label>
            <SelectField
              v-model="kasOut.expenseCode"
              :options="expenseOptions"
              title="Pilih Akun Beban"
              searchable
              search-placeholder="Cari akun..."
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Dibayar dari</label>
            <SelectField
              v-model="kasOut.account"
              :options="cashAccountOptions"
              title="Pilih Sumber Dana"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p class="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
              Saldo {{ keyLabel(kasOut.account) }}: {{ formatCurrency(balanceOfKey(kasOut.account)) }}
            </p>
          </div>

          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="posting"
            @click="submitKasOut"
          >
            <span v-if="posting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            {{ posting ? 'Menyimpan...' : 'Simpan Pengeluaran' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ================= Sheet: Masuk Lain ================= -->
    <div
      v-if="showKasIn"
      class="fixed inset-0 z-[10050] flex items-end justify-center bg-black/50"
      @click.self="showKasIn = false"
    >
      <div class="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-900" @click.stop>
        <div class="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">Masuk Lain</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Pemasukan kas / bank</p>
          </div>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="showKasIn = false"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-3">
          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Keterangan</label>
            <input
              v-model="kasIn.title"
              type="text"
              placeholder="contoh: penagihan piutang pelanggan"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Nominal</label>
            <CurrencyInput
              v-model="kasIn.amount"
              placeholder="0"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Sumber</label>
            <SelectField
              v-model="kasIn.sourceCode"
              :options="incomeSourceOptions"
              title="Pilih Sumber Pemasukan"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <p v-if="kasIn.sourceCode === '1-1100'" class="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
              Piutang tercatat: {{ formatCurrency(receivableBalance) }}
            </p>
          </div>

          <div>
            <label class="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">Masuk ke</label>
            <SelectField
              v-model="kasIn.account"
              :options="cashAccountOptions"
              title="Pilih Tujuan"
              button-class="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="posting"
            @click="submitKasIn"
          >
            <span v-if="posting" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            {{ posting ? 'Menyimpan...' : 'Simpan Pemasukan' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CurrencyInput from '@/components/common/CurrencyInput.vue'
import SelectField from '@/components/common/SelectField.vue'
import { useFinanceStore } from '@/stores/finance'
import { useNavigationStack } from '@/composables/useNavigationStack'
import { useToast } from '@/composables/useToast'
import { usePermission } from '@/composables/usePermission'
import { businessTimeFromIso, localDateOffsetStr, localDateStr, localTodayStr, parseBusinessDate } from '@/utils/date'
import type { AccountBalance, ClosingPeriod, JournalLineInput } from '@/types/database'

const router = useRouter()
const store = useFinanceStore()
const toast = useToast()
const { can } = usePermission()
const { registerSheet, unregisterSheet } = useNavigationStack()

const canWrite = computed(() => can('finance.write'))

/* ------------------------------------------------------------------
 * State & data
 * ------------------------------------------------------------------ */
const loading = ref(false)
const loadedOnce = ref(false)
const loadError = ref<string | null>(null)
const balances = ref<AccountBalance[]>([])
const closingPeriods = ref<ClosingPeriod[]>([])
const cashFlow = ref<{
  cashIn: number
  cashOut: number
  netCash: number
  lines: Array<{
    entry_date: string
    journal_number: string
    description: string
    account_code: string
    account_name: string
    debit: number
    credit: number
  }>
}>({ cashIn: 0, cashOut: 0, netCash: 0, lines: [] })

// Sembunyikan nominal (kunci sama dengan halaman /finance)
const masked = ref(localStorage.getItem('finance_masked') === 'true')
watch(masked, (v) => localStorage.setItem('finance_masked', String(v)))

const accountByCode = (code: string) => store.accounts.find((a) => a.code === code)
const balanceOf = (code: string) => balances.value.find((b) => b.account_code === code)?.balance || 0

const cashOnlyBalance = computed(() => balanceOf('1-1000'))
const bankAccount = computed(() => balances.value.find((b) => b.account_code === '1-1010'))
const bankOnlyBalance = computed(() => bankAccount.value?.balance || 0)
const bankAccountName = computed(() => bankAccount.value?.account_name || 'Rekening Bank')
const totalBalance = computed(() => cashOnlyBalance.value + bankOnlyBalance.value)
const receivableBalance = computed(() => balanceOf('1-1100'))

// ============================================================
// Laba per periode
// ============================================================
// Dua bagian yang dijumlahkan menjadi "Laba Bersih Riil" (yang bisa ditarik):
//
// 1) LABA PERIODE BERJALAN — pendapatan − beban sejak tutup buku terakhir.
//    Setelah tutup buku, akun pendapatan/beban di-nol-kan, jadi angka ini
//    KEMBALI 0 di awal periode baru (sesuai permintaan). Dikurangi laba yang
//    masih tertahan di piutang periode ini.
//
// 2) SISA PERIODE LALU (carry-over) — laba periode yang sudah ditutup dan
//    sudah terealisasi (akun 3-3200 Laba Direalisasi) yang belum ditarik
//    owner. TIDAK di-reset oleh tutup buku; kalau di-reset, sisa yang belum
//    diambil (mis. 70.000) akan hilang selamanya.
//
// Contoh: bulan lalu laba 110.000, sudah tarik 40.000 → sisa 70.000 di
// 3-3200. Setelah tutup buku, "Laba periode ini" = 0, "Sisa periode lalu" =
// 70.000, total bisa ditarik = 70.000.

const currentPeriod = computed<{ start: string; end: string; label: string }>(() => {
  const today = localTodayStr()
  const closed = closingPeriods.value
    .filter((p) => p.status === 'closed')
    .sort((a, b) => b.period_end.localeCompare(a.period_end))
  const last = closed[0]

  if (last) {
    const start = new Date(last.period_end + 'T00:00:00')
    start.setDate(start.getDate() + 1)
    return {
      start: localDateStr(start),
      end: today,
      label: start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }),
    }
  }
  // Belum pernah tutup buku: seluruh riwayat = satu periode berjalan.
  return { start: '2000-01-01', end: today, label: 'Sejak awal' }
})

const periodLabel = computed(() => currentPeriod.value.label)

// Laba kotor (akrual): pendapatan − beban yang BELUM ditutup. Setelah tutup
// buku jurnal penutup men-nol-kan akun P&L, jadi angka ini kembali 0.
const unclosedProfit = computed(() => {
  let revenue = 0
  let expense = 0
  for (const b of balances.value) {
    if (b.account_type === 'pendapatan') revenue += b.balance
    else if (b.account_type === 'beban') expense += b.balance
  }
  return revenue - expense
})

// Saldo ekuitas laba hasil tutup buku: 3-3100 (laba piutang) + 3-3200 (laba
// direalisasi). Kumulatif semua periode yang sudah ditutup.
const profitEquityBalance = computed(() => balanceOf('3-3100') + balanceOf('3-3200'))

// Penarikan owner. Penarikan baru didebit ke Modal Pemilik (3-3000); versi
// lama dulu didebit langsung ke 3-3200. Keduanya dijumlahkan sebagai
// "sudah ditarik". legacyWithdrawn3200 juga ditambahkan kembali ke laba kotor
// karena saldo 3-3200 sudah terpotong oleh penarikan versi lama.
const newWithdrawn3000 = ref(0)
const legacyWithdrawn3200 = ref(0)
const totalWithdrawn = computed(() => newWithdrawn3000.value + legacyWithdrawn3200.value)

// Laba kumulatif kotor (dipakai untuk hitung total yang bisa ditarik).
const grossProfit = computed(
  () => unclosedProfit.value + profitEquityBalance.value + legacyWithdrawn3200.value
)

// Laba yang masih tertahan di piutang — SEMUA transaksi (all-time), karena
// dipakai untuk mengurangi laba kumulatif di atas. Gagal memuat → fallback
// ke saldo piutang (lebih aman menahan penarikan).
const allTimeRealizedProfitData = ref<{
  totalProfit: number
  realizedProfit: number
  unrealizedProfit: number
  receivableAmount: number
} | null>(null)
const allTimeUnrealized = computed(() =>
  allTimeRealizedProfitData.value
    ? allTimeRealizedProfitData.value.unrealizedProfit
    : receivableBalance.value
)

// TOTAL yang bisa ditarik (rumus kumulatif yang sudah terverifikasi).
const labaRiil = computed(() =>
  Math.max(0, grossProfit.value - allTimeUnrealized.value - totalWithdrawn.value)
)

// --- Rincian per periode (untuk tampilan) ---
// Laba tertahan di piutang KHUSUS transaksi periode berjalan.
const periodRealizedProfitData = ref<{
  totalProfit: number
  realizedProfit: number
  unrealizedProfit: number
  receivableAmount: number
} | null>(null)
const periodUnrealized = computed(() =>
  periodRealizedProfitData.value
    ? periodRealizedProfitData.value.unrealizedProfit
    : receivableBalance.value
)
// Bagian "periode berjalan" = laba P&L periode ini setelah dikurangi laba
// tertahan periode ini, dibatasi oleh total yang bisa ditarik. Setelah tutup
// buku, P&L periode baru = 0 sehingga bagian ini otomatis 0.
const currentPeriodProfit = computed(() =>
  Math.min(labaRiil.value, Math.max(0, unclosedProfit.value - periodUnrealized.value))
)
// Sisa = bagian dari total yang berasal dari periode-periode lalu (carry-over).
// Dengan definisi ini, currentPeriodProfit + carryOverProfit = labaRiil.
const carryOverProfit = computed(() =>
  Math.max(0, labaRiil.value - currentPeriodProfit.value)
)

const monthLabel = (d: Date) =>
  d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

// Status tutup pembukuan: periode berikutnya setelah penutupan terakhir.
const closingState = computed(() => {
  const today = new Date()
  const closed = closingPeriods.value
    .filter((p) => p.status === 'closed')
    .sort((a, b) => b.period_end.localeCompare(a.period_end))
  const last = closed[0]

  let start: Date
  if (last) {
    start = new Date(last.period_end + 'T00:00:00')
    start.setDate(start.getDate() + 1)
  } else {
    start = new Date(today.getFullYear(), today.getMonth(), 1)
  }
  const endExclusive = new Date(start.getFullYear(), start.getMonth() + 1, 1)

  if (start > today) {
    const labelDate = last ? new Date(last.period_end + 'T00:00:00') : today
    return {
      locked: true,
      label: monthLabel(labelDate),
      chip: 'Ditutup',
      chipClass: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
      iconClass: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    }
  }
  if (endExclusive <= today) {
    return {
      locked: false,
      label: monthLabel(start),
      chip: 'Belum ditutup',
      chipClass: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
      iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    }
  }
  return {
    locked: false,
    label: monthLabel(start),
    chip: 'Terbuka',
    chipClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  }
})

const moduleMenus = computed(() => [
  {
    label: 'Jurnal',
    sub: 'Jurnal umum',
    to: '/finance/journal',
    icon: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  },
  {
    label: 'Buku Besar',
    sub: 'Per akun',
    to: '/finance/ledger',
    icon: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',
  },
  {
    label: 'Neraca Saldo',
    sub: 'Penyesuaian',
    to: '/finance/trial-balance',
    icon: 'M12 3v18M5 21h14M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z',
  },
  {
    label: 'Neraca',
    sub: 'Aset, utang, modal',
    to: '/finance/balance-sheet',
    icon: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 17v-3M12 17v-5M15 17v-2',
  },
  {
    label: 'Laporan',
    sub: 'Laporan lengkap',
    to: '/finance/statements',
    icon: 'M3 3h18v18H3zM8 17v-5M12 17V8M16 17v-3',
  },
  {
    label: 'Tutup Buku',
    sub:
      closingState.value.chip === 'Ditutup'
        ? closingState.value.label
        : `${closingState.value.label} • ${closingState.value.chip === 'Belum ditutup' ? 'Belum' : 'Terbuka'}`,
    to: '/finance/closing-periods',
    icon: 'M4 11h16v10H4zM8 11V7a4 4 0 0 1 8 0v4',
  },
])

const recentMutations = computed(() => [...(cashFlow.value.lines || [])].slice(-3).reverse())

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatDate = (dateString: string) => {
  const d = parseBusinessDate(dateString)
  return d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : dateString
}

/* ------------------------------------------------------------------
 * Load
 * ------------------------------------------------------------------ */
let loadSeq = 0
const load = async () => {
  const seq = ++loadSeq
  loading.value = true
  loadError.value = null
  try {
    // Akun dipakai untuk posting jurnal; gagal memuat akun tidak boleh
    // menghalangi tampilan saldo & mutasi.
    if (store.accounts.length === 0) {
      try {
        await store.fetchAccounts()
      } catch {
        /* biarkan; aksi tulis akan memberi pesan saat dipakai */
      }
    }

    const today = localTodayStr()

    const [bal, cf, periods] = await Promise.all([
      store.getAccountBalances(),
      // "Mutasi terakhir" cukup setahun terakhir agar query tetap ringan;
      // daftar lengkap ada di halaman /finance.
      store.getCashFlow(localDateOffsetStr(-365), today),
      store.getClosingPeriods(),
    ])
    if (seq !== loadSeq) return
    balances.value = bal
    cashFlow.value = cf as typeof cashFlow.value
    closingPeriods.value = periods

    // Tentukan periode berjalan SETELAH daftar tutup buku dimuat.
    const { start: pStart, end: pEnd } = currentPeriod.value

    // Laba tertahan di piutang: all-time (untuk total) dan periode berjalan
    // (untuk rincian tampilan). Buku besar 3-3200 & 3-3000 dipakai menghitung
    // penarikan owner (baru maupun versi lama).
    const modalAcc = accountByCode('3-3000')
    const realizedAcc = accountByCode('3-3200')
    const [allTimeRealized, realized, ledger3200, ledger3000] = await Promise.all([
      // Gagal di sini tidak boleh menggagalkan tampilan saldo — fallback ke
      // saldo piutang.
      store.getRealizedProfitFromAllocations().catch(() => null),
      store.getRealizedProfitFromAllocations(pStart, pEnd).catch(() => null),
      realizedAcc ? store.getLedger(realizedAcc.id, undefined, pEnd) : null,
      modalAcc ? store.getLedger(modalAcc.id, undefined, pEnd) : null,
    ])
    if (seq !== loadSeq) return

    allTimeRealizedProfitData.value = allTimeRealized
    periodRealizedProfitData.value = realized

    // Penarikan versi lama didebit langsung ke 3-3200. Debit dari jurnal
    // penutup (rugi periode) dan reklasifikasi (realisasi piutang) bukan
    // penarikan, jadi dikecualikan.
    const nonWithdrawalTypes = new Set(['closing', 'reclassify'])
    legacyWithdrawn3200.value = (ledger3200?.entries || [])
      .filter((e) => !nonWithdrawalTypes.has(e.reference_type || ''))
      .reduce((sum, e) => sum + (e.debit || 0), 0)

    // Penarikan owner (prive) didebit ke Modal Pemilik (3-3000) lewat jurnal
    // "Tarik Laba". Debit 3-3000 dari penyesuaian stok TIDAK dihitung.
    newWithdrawn3000.value = (ledger3000?.entries || [])
      .filter(
        (e) =>
          e.reference_type === 'manual' &&
          (e.description || '').trim().toLowerCase().startsWith('tarik laba')
      )
      .reduce((sum, e) => sum + (e.debit || 0), 0)

    loadedOnce.value = true
  } catch (e: any) {
    if (seq !== loadSeq) return
    loadError.value = e?.message || 'Gagal memuat data keuangan'
    toast.error('Gagal!', loadError.value || 'Gagal memuat data keuangan')
  } finally {
    if (seq === loadSeq) loading.value = false
  }
}

/* ------------------------------------------------------------------
 * Sheet state
 * ------------------------------------------------------------------ */
const showTarikLaba = ref(false)
const showTransfer = ref(false)
const showKasOut = ref(false)
const showKasIn = ref(false)
const posting = ref(false)

const tarik = ref({ amount: 0, to: 'kas' as 'kas' | 'bank', note: '' })
const transfer = ref({ from: 'kas' as 'kas' | 'bank', amount: 0, note: '' })
const kasOut = ref({ title: '', amount: 0, account: 'kas' as 'kas' | 'bank', expenseCode: '5-5100' })
const kasIn = ref({ title: '', amount: 0, account: 'kas' as 'kas' | 'bank', sourceCode: '4-4100' })

const cashAccountOptions = computed(() => [
  { label: 'Kas Tunai', value: 'kas' },
  { label: bankAccountName.value, value: 'bank' },
])
const expenseOptions = computed(() =>
  store.accounts
    .filter((a) => a.type === 'beban')
    .map((a) => ({ label: `${a.code} — ${a.name}`, value: a.code }))
)
const incomeSourceOptions = [
  { label: 'Pendapatan Lainnya', value: '4-4100' },
  { label: 'Piutang Usaha (penagihan)', value: '1-1100' },
  { label: 'Modal Pemilik (setoran)', value: '3-3000' },
]

const cashAccountOf = (key: 'kas' | 'bank') => accountByCode(key === 'bank' ? '1-1010' : '1-1000')
const balanceOfKey = (key: 'kas' | 'bank') => (key === 'bank' ? bankOnlyBalance.value : cashOnlyBalance.value)
const keyLabel = (key: 'kas' | 'bank') => (key === 'bank' ? bankAccountName.value : 'Kas Tunai')

const openTarikLaba = () => {
  if (labaRiil.value <= 0) {
    toast.warning('Belum bisa tarik', 'Belum ada laba riil yang bisa ditarik.')
    return
  }
  tarik.value = { amount: 0, to: 'kas', note: '' }
  showTarikLaba.value = true
}

const openTransfer = () => {
  transfer.value = { from: 'kas', amount: 0, note: '' }
  showTransfer.value = true
}

const openKasOut = () => {
  const defaultExpense = store.accounts.some((a) => a.code === '5-5100')
    ? '5-5100'
    : expenseOptions.value[0]?.value || ''
  kasOut.value = { title: '', amount: 0, account: 'kas', expenseCode: defaultExpense }
  showKasOut.value = true
}

const openKasIn = () => {
  kasIn.value = { title: '', amount: 0, account: 'kas', sourceCode: '4-4100' }
  showKasIn.value = true
}

const swapTransfer = () => {
  transfer.value.from = transfer.value.from === 'kas' ? 'bank' : 'kas'
}

/* ------------------------------------------------------------------
 * Posting jurnal
 * ------------------------------------------------------------------ */
const ensurePeriodOpen = async () => {
  try {
    if (await store.checkPeriodClosed(localTodayStr())) {
      toast.warning('Periode Tertutup', 'Pembukuan periode ini sudah ditutup. Buka kembali di menu Tutup Buku.')
      return false
    }
  } catch {
    // Pengecekan gagal (mis. offline) — biarkan server yang menolak bila perlu.
  }
  return true
}

const postJournal = async (description: string, lines: JournalLineInput[]) => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  await store.createJournal({
    entry_date: localTodayStr(),
    entry_time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    description,
    lines,
  })
}

const submitTarikLaba = async () => {
  const amount = Math.round(tarik.value.amount || 0)
  if (amount <= 0) {
    toast.warning('Nominal wajib', 'Isi nominal lebih dari 0.')
    return
  }
  if (amount > labaRiil.value) {
    toast.warning('Melebihi laba riil', `Maksimal ${formatCurrency(labaRiil.value)}.`)
    return
  }
  const dest = cashAccountOf(tarik.value.to)
  if (!dest) {
    toast.error('Akun tidak ditemukan', 'Akun kas/bank belum tersedia.')
    return
  }
  if (amount > balanceOfKey(tarik.value.to)) {
    toast.warning('Saldo tidak cukup', `Saldo ${keyLabel(tarik.value.to)} ${formatCurrency(balanceOfKey(tarik.value.to))}.`)
    return
  }
  // Tarik laba = prive: mengurangi Modal Pemilik (3-3000). Bukan akun laba,
  // supaya saldo laba (3-3100/3-3200) tetap murni mencerminkan laba periode.
  const equity = accountByCode('3-3000')
  if (!equity) {
    toast.error('Akun tidak ditemukan', 'Akun Modal Pemilik belum tersedia.')
    return
  }
  if (!(await ensurePeriodOpen())) return

  posting.value = true
  try {
    const note = tarik.value.note.trim()
    await postJournal(`Tarik Laba${note ? ` (${note})` : ''}`, [
      { account_id: equity.id, debit: amount, credit: 0 },
      { account_id: dest.id, debit: 0, credit: amount },
    ])
    showTarikLaba.value = false
    toast.success('Berhasil!', `Laba ditarik ${formatCurrency(amount)} dari ${keyLabel(tarik.value.to)}`)
    await load()
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal menyimpan jurnal')
  } finally {
    posting.value = false
  }
}

const submitTransfer = async () => {
  const amount = Math.round(transfer.value.amount || 0)
  if (amount <= 0) {
    toast.warning('Nominal wajib', 'Isi nominal lebih dari 0.')
    return
  }
  const fromKey = transfer.value.from
  const toKey: 'kas' | 'bank' = fromKey === 'kas' ? 'bank' : 'kas'
  const from = cashAccountOf(fromKey)
  const to = cashAccountOf(toKey)
  if (!from || !to) {
    toast.error('Akun tidak ditemukan', 'Akun kas/bank belum tersedia.')
    return
  }
  if (amount > balanceOfKey(fromKey)) {
    toast.warning('Saldo tidak cukup', `Saldo ${keyLabel(fromKey)} ${formatCurrency(balanceOfKey(fromKey))}.`)
    return
  }
  if (!(await ensurePeriodOpen())) return

  posting.value = true
  try {
    const note = transfer.value.note.trim()
    await postJournal(`Transfer ${keyLabel(fromKey)} → ${keyLabel(toKey)}${note ? ` (${note})` : ''}`, [
      { account_id: to.id, debit: amount, credit: 0 },
      { account_id: from.id, debit: 0, credit: amount },
    ])
    showTransfer.value = false
    toast.success('Berhasil!', `Transfer ${formatCurrency(amount)} dari ${keyLabel(fromKey)} ke ${keyLabel(toKey)}`)
    await load()
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal menyimpan jurnal')
  } finally {
    posting.value = false
  }
}

const submitKasOut = async () => {
  const title = kasOut.value.title.trim()
  const amount = Math.round(kasOut.value.amount || 0)
  if (!title) {
    toast.warning('Keterangan wajib', 'Isi keterangan pengeluaran.')
    return
  }
  if (amount <= 0) {
    toast.warning('Nominal wajib', 'Isi nominal lebih dari 0.')
    return
  }
  const expense = accountByCode(kasOut.value.expenseCode)
  if (!expense) {
    toast.error('Akun tidak ditemukan', 'Pilih akun beban terlebih dahulu.')
    return
  }
  const source = cashAccountOf(kasOut.value.account)
  if (!source) {
    toast.error('Akun tidak ditemukan', 'Akun kas/bank belum tersedia.')
    return
  }
  if (amount > balanceOfKey(kasOut.value.account)) {
    toast.warning('Saldo tidak cukup', `Saldo ${keyLabel(kasOut.value.account)} ${formatCurrency(balanceOfKey(kasOut.value.account))}.`)
    return
  }
  if (!(await ensurePeriodOpen())) return

  posting.value = true
  try {
    await postJournal(title, [
      { account_id: expense.id, debit: amount, credit: 0 },
      { account_id: source.id, debit: 0, credit: amount },
    ])
    showKasOut.value = false
    toast.success('Berhasil!', `Pengeluaran ${formatCurrency(amount)} dicatat`)
    await load()
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal menyimpan jurnal')
  } finally {
    posting.value = false
  }
}

const submitKasIn = async () => {
  const title = kasIn.value.title.trim()
  const amount = Math.round(kasIn.value.amount || 0)
  if (!title) {
    toast.warning('Keterangan wajib', 'Isi keterangan pemasukan.')
    return
  }
  if (amount <= 0) {
    toast.warning('Nominal wajib', 'Isi nominal lebih dari 0.')
    return
  }
  const source = accountByCode(kasIn.value.sourceCode)
  if (!source) {
    toast.error('Akun tidak ditemukan', 'Akun sumber pemasukan belum tersedia.')
    return
  }
  const dest = cashAccountOf(kasIn.value.account)
  if (!dest) {
    toast.error('Akun tidak ditemukan', 'Akun kas/bank belum tersedia.')
    return
  }
  if (kasIn.value.sourceCode === '1-1100' && amount > receivableBalance.value) {
    toast.warning('Melebihi piutang', `Piutang tercatat ${formatCurrency(receivableBalance.value)}.`)
    return
  }
  if (!(await ensurePeriodOpen())) return

  posting.value = true
  try {
    await postJournal(title, [
      { account_id: dest.id, debit: amount, credit: 0 },
      { account_id: source.id, debit: 0, credit: amount },
    ])
    showKasIn.value = false
    toast.success('Berhasil!', `Pemasukan ${formatCurrency(amount)} dicatat`)
    await load()
  } catch (e: any) {
    toast.error('Gagal!', e?.message || 'Gagal menyimpan jurnal')
  } finally {
    posting.value = false
  }
}

/* ------------------------------------------------------------------
 * Android back button: daftarkan sheet yang terbuka
 * ------------------------------------------------------------------ */
watch(showTarikLaba, (open) => {
  if (open) registerSheet('keuangan-tarik-laba', () => { showTarikLaba.value = false })
  else unregisterSheet('keuangan-tarik-laba')
})
watch(showTransfer, (open) => {
  if (open) registerSheet('keuangan-transfer', () => { showTransfer.value = false })
  else unregisterSheet('keuangan-transfer')
})
watch(showKasOut, (open) => {
  if (open) registerSheet('keuangan-kas-out', () => { showKasOut.value = false })
  else unregisterSheet('keuangan-kas-out')
})
watch(showKasIn, (open) => {
  if (open) registerSheet('keuangan-kas-in', () => { showKasIn.value = false })
  else unregisterSheet('keuangan-kas-in')
})

onMounted(load)
onUnmounted(() => {
  unregisterSheet('keuangan-tarik-laba')
  unregisterSheet('keuangan-transfer')
  unregisterSheet('keuangan-kas-out')
  unregisterSheet('keuangan-kas-in')
})
</script>
