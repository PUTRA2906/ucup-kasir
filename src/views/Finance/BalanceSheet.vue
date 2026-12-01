<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Neraca" class="hidden md:block" />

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
            <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">{{ mobileSubtitle }}</p>
            <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Neraca</h1>
          </div>
        </div>
        <button
          type="button"
          aria-label="Filter tanggal"
          class="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-2xl border active:scale-95"
          :class="
            endDate
              ? 'border-blue-600 bg-blue-600 text-white'
              : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          "
          @click="showFilterModal = true"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
      </header>

      <!-- Loading -->
      <div v-if="loading && accounts.length === 0" class="space-y-2.5">
        <div class="h-[320px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
        <button type="button" class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/40 dark:text-red-400" @click="fetchData">
          Coba Lagi
        </button>
      </div>

      <!-- Empty -->
      <div
        v-else-if="accounts.length === 0"
        class="rounded-3xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-xs leading-snug text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
      >
        Belum ada saldo akun.
      </div>

      <template v-else>
        <div class="overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <table class="w-full border-collapse text-[11px]">
            <tbody>
              <!-- ===== ASET ===== -->
              <tr class="bg-slate-50 dark:bg-slate-900/60">
                <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aset</td>
              </tr>
              <tr
                v-for="(row, i) in asetRows"
                :key="row.account_id"
                class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                :class="i % 2 ? 'bg-slate-100/70 dark:bg-slate-900/40' : ''"
                @click="router.push(`/finance/ledger?account=${row.account_id}`)"
              >
                <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                  {{ row.account_name }}
                  <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                </td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="row.balance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(row.balance) }}
                </td>
              </tr>
              <tr v-if="asetRows.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
              </tr>
              <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                <td class="px-3 py-2.5 font-bold text-slate-700 dark:text-slate-300">Total Aset</td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="totalAssets < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(totalAssets) }}
                </td>
              </tr>

              <!-- ===== KEWAJIBAN ===== -->
              <tr class="bg-slate-50 dark:bg-slate-900/60">
                <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kewajiban</td>
              </tr>
              <tr
                v-for="(row, i) in liabilityRows"
                :key="row.account_id"
                class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                :class="i % 2 ? 'bg-slate-100/70 dark:bg-slate-900/40' : ''"
                @click="router.push(`/finance/ledger?account=${row.account_id}`)"
              >
                <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                  {{ row.account_name }}
                  <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                </td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="row.balance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(row.balance) }}
                </td>
              </tr>
              <tr v-if="liabilityRows.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
              </tr>
              <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                <td class="px-3 py-2.5 font-bold text-slate-700 dark:text-slate-300">Total Kewajiban</td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="totalLiabilities < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(totalLiabilities) }}
                </td>
              </tr>

              <!-- ===== EKUITAS ===== -->
              <tr class="bg-slate-50 dark:bg-slate-900/60">
                <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Ekuitas</td>
              </tr>
              <tr
                v-for="(row, i) in equityRows"
                :key="row.account_id"
                class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                :class="i % 2 ? 'bg-slate-100/70 dark:bg-slate-900/40' : ''"
                @click="router.push(`/finance/ledger?account=${row.account_id}`)"
              >
                <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                  {{ row.account_name }}
                  <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                </td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="row.balance < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(row.balance) }}
                </td>
              </tr>
              <tr class="border-t border-slate-100 dark:border-slate-700/60">
                <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                  Laba Berjalan
                  <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Pendapatan − Beban</span>
                </td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="currentProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(currentProfit) }}
                </td>
              </tr>
              <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                <td class="px-3 py-2.5 font-bold text-slate-700 dark:text-slate-300">Total Ekuitas</td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="totalEquityWithProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'">
                  {{ formatNumber(totalEquityWithProfit) }}
                </td>
              </tr>

              <!-- ===== TOTAL KEWAJIBAN + EKUITAS ===== -->
              <tr class="border-t-2 border-slate-200 bg-blue-50 dark:border-slate-600 dark:bg-blue-500/10">
                <td class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">Total Kewajiban &amp; Ekuitas</td>
                <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="totalLiabilitiesEquity < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'">
                  {{ formatNumber(totalLiabilitiesEquity) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p
          class="px-1 text-[11px]"
          :class="isBalanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
        >
          {{
            isBalanced
              ? 'Aset sama dengan kewajiban + ekuitas ✓'
              : 'Neraca tidak seimbang, selisih ' + formatNumber(Math.abs(totalAssets - totalLiabilitiesEquity))
          }}
        </p>
        <p class="px-1 text-[11px] text-slate-400 dark:text-slate-500">
          Nominal dalam Rupiah. Laba berjalan = pendapatan dikurangi beban, sudah termasuk jurnal penyesuaian. Prive mengurangi Modal Pemilik.
        </p>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
      <!-- Header Card -->
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-sm font-bold text-gray-900 dark:text-white">Neraca</h2>
          <p class="text-[10px] text-gray-500 dark:text-gray-400">Per {{ formatPeriod() }}</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="showFilterModal = true"
            class="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[11px] font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {{ endDate ? formatPeriod() : 'Semua Periode' }}
          </button>
          <div
            class="rounded-xl px-3 py-2"
            :class="isBalanced ? 'border border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10' : 'border border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10'"
          >
            <p class="text-[10px] font-bold" :class="isBalanced ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'">
              {{ isBalanced ? '✓ Balance: Aset = Kewajiban + Ekuitas' : '⚠️ Tidak Balance: selisih ' + formatCurrency(Math.abs(totalAssets - totalLiabilitiesEquity)) }}
            </p>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading && accounts.length === 0" class="flex items-center justify-center py-20">
        <div class="text-center">
          <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p class="text-sm text-gray-500 dark:text-gray-400">Memuat neraca...</p>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
        <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
      </div>

      <!-- Content -->
      <template v-else>
        <!-- Empty -->
        <div v-if="accounts.length === 0" class="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <p class="text-sm text-gray-500 dark:text-gray-400">Belum ada saldo akun.</p>
        </div>

        <!-- Statement Grid -->
        <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <!-- Aset -->
          <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div class="border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-gray-900 dark:text-white">ASET</h3>
                <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatCurrency(totalAssets) }}</span>
              </div>
            </div>
            <div class="divide-y divide-gray-200 dark:divide-gray-700">
              <div
                v-for="row in asetRows"
                :key="row.account_id"
                @click="router.push(`/finance/ledger?account=${row.account_id}`)"
                class="flex cursor-pointer items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div>
                  <p class="text-xs font-medium text-gray-900 dark:text-white">{{ row.account_name }}</p>
                  <p class="font-mono text-[10px] text-blue-600 dark:text-blue-400">{{ row.account_code }}</p>
                </div>
                <p class="text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.balance) }}</p>
              </div>
            </div>
            <div class="border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Total Aset</span>
                <span class="text-sm font-black text-gray-900 dark:text-white">{{ formatCurrency(totalAssets) }}</span>
              </div>
            </div>
          </div>

          <!-- Kewajiban + Ekuitas -->
          <div class="space-y-4">
            <!-- Kewajiban -->
            <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-bold text-gray-900 dark:text-white">KEWAJIBAN</h3>
                  <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatCurrency(totalLiabilities) }}</span>
                </div>
              </div>
              <div v-if="liabilityRows.length === 0" class="px-4 py-4">
                <p class="text-xs text-gray-400 dark:text-gray-500">Tidak ada kewajiban.</p>
              </div>
              <div v-else class="divide-y divide-gray-200 dark:divide-gray-700">
                <div
                  v-for="row in liabilityRows"
                  :key="row.account_id"
                  @click="router.push(`/finance/ledger?account=${row.account_id}`)"
                  class="flex cursor-pointer items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <div>
                    <p class="text-xs font-medium text-gray-900 dark:text-white">{{ row.account_name }}</p>
                    <p class="font-mono text-[10px] text-blue-600 dark:text-blue-400">{{ row.account_code }}</p>
                  </div>
                  <p class="text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.balance) }}</p>
                </div>
              </div>
              <div class="border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Total Kewajiban</span>
                  <span class="text-sm font-black text-gray-900 dark:text-white">{{ formatCurrency(totalLiabilities) }}</span>
                </div>
              </div>
            </div>

            <!-- Ekuitas -->
            <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-bold text-gray-900 dark:text-white">EKUITAS</h3>
                  <span class="text-xs font-black text-gray-900 dark:text-white">{{ formatCurrency(totalEquity) }}</span>
                </div>
              </div>
              <div class="divide-y divide-gray-200 dark:divide-gray-700">
                <div
                  v-for="row in equityRows"
                  :key="row.account_id"
                  @click="router.push(`/finance/ledger?account=${row.account_id}`)"
                  class="flex cursor-pointer items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <div>
                    <p class="text-xs font-medium text-gray-900 dark:text-white">{{ row.account_name }}</p>
                    <p class="font-mono text-[10px] text-blue-600 dark:text-blue-400">{{ row.account_code }}</p>
                  </div>
                  <p class="text-xs font-bold text-gray-900 dark:text-white">{{ formatCurrency(row.balance) }}</p>
                </div>

                <!-- Laba Periode Berjalan (Akrual) -->
                <div class="flex items-center justify-between px-4 py-2.5 bg-gray-50/80 dark:bg-gray-800/80">
                  <div>
                    <p class="text-xs font-medium text-gray-700 dark:text-gray-300">Laba Periode Berjalan (Akrual)</p>
                    <p class="text-[10px] text-gray-500 dark:text-gray-400">Pendapatan − Beban</p>
                  </div>
                  <p class="text-xs font-bold text-gray-700 dark:text-gray-300">{{ formatCurrency(currentProfit) }}</p>
                </div>

                <!-- Laba Terealisasi (Tunai) -->
                <div class="flex items-center justify-between px-4 py-2.5 bg-emerald-50 dark:bg-emerald-500/10">
                  <div>
                    <p class="text-xs font-medium text-emerald-700 dark:text-emerald-400">💰 Laba Terealisasi (Tunai)</p>
                    <p class="text-[10px] text-emerald-600 dark:text-emerald-500">Siap untuk modal usaha</p>
                  </div>
                  <p class="text-xs font-bold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(realisedProfit) }}</p>
                </div>

                <!-- Laba Belum Terealisasi (Piutang) -->
                <div class="flex items-center justify-between px-4 py-2.5 bg-amber-50 dark:bg-amber-500/10">
                  <div>
                    <p class="text-xs font-medium text-amber-700 dark:text-amber-400">Laba Belum Terealisasi</p>
                    <p class="text-[10px] text-amber-600 dark:text-amber-500">Masih dalam piutang</p>
                  </div>
                  <p class="text-xs font-bold text-amber-700 dark:text-amber-400">{{ formatCurrency(unrealisedProfit) }}</p>
                </div>
              </div>
              <div class="border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Total Ekuitas</span>
                  <span class="text-sm font-black text-gray-900 dark:text-white">{{ formatCurrency(totalEquityWithProfit) }}</span>
                </div>
              </div>
            </div>

            <!-- Total Kewajiban + Ekuitas -->
            <div class="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm dark:border-blue-500/40 dark:from-blue-500/10 dark:to-gray-900">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Total Kewajiban + Ekuitas</span>
                <span class="text-base font-black text-blue-700 dark:text-blue-400">{{ formatCurrency(totalLiabilitiesEquity) }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Filter Modal -->
    <div
      v-if="showFilterModal"
      class="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 md:items-center"
      @click.self="showFilterModal = false"
    >
      <div class="w-full max-w-md rounded-t-3xl bg-white p-6 md:rounded-2xl dark:bg-gray-900" @click.stop>
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-lg font-bold text-gray-900 dark:text-white">Filter Tanggal</h3>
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
            <label class="mb-1 block text-xs text-gray-500 dark:text-gray-400">Sampai Tanggal</label>
            <DateField
              v-model="tempEnd"
              title="Sampai Tanggal"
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
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DateField from '@/components/common/DateField.vue'
import { useFinanceStore } from '@/stores/finance'
import { useNavigationStack } from '@/composables/useNavigationStack'
import type { AccountBalance, RealisedProfitResult } from '@/types/database'

const router = useRouter()
const store = useFinanceStore()
const { registerModal, unregisterModal } = useNavigationStack()

const loading = ref(false)
const error = ref<string | null>(null)
const showFilterModal = ref(false)

const endDate = ref<string | undefined>(undefined)
const tempEnd = ref('')

const accounts = ref<AccountBalance[]>([])
const realisedProfitData = ref<RealisedProfitResult | null>(null)

// Kelompokkan berdasarkan tipe. Pakai saldo bertanda (bukan Math.abs):
// akun yang saldonya berlawanan normal_balance (mis. persediaan negatif) harus
// mengurangi total bagiannya, bukan dibalik jadi positif.
const asetRows = computed(() =>
  accounts.value.filter((b) => b.account_type === 'aset' && b.balance !== 0)
)
const liabilityRows = computed(() =>
  accounts.value.filter((b) => b.account_type === 'kewajiban' && b.balance !== 0)
)
const equityRows = computed(() =>
  accounts.value.filter((b) => b.account_type === 'ekuitas' && b.balance !== 0)
)

const totalAssets = computed(() => asetRows.value.reduce((s, r) => s + r.balance, 0))
const totalLiabilities = computed(() => liabilityRows.value.reduce((s, r) => s + r.balance, 0))
const totalEquity = computed(() => equityRows.value.reduce((s, r) => s + r.balance, 0))

// Laba periode berjalan = pendapatan − beban (dari saldo)
const currentProfit = computed(() => {
  const pendapatan = accounts.value
    .filter((b) => b.account_type === 'pendapatan')
    .reduce((s, r) => s + r.balance, 0)
  const beban = accounts.value
    .filter((b) => b.account_type === 'beban')
    .reduce((s, r) => s + r.balance, 0)
  return pendapatan - beban
})

// Laba terealisasi (dari transaksi yang sudah dibayar)
const realisedProfit = computed(() => realisedProfitData.value?.realisedProfit || 0)
const unrealisedProfit = computed(() => realisedProfitData.value?.unrealisedProfit || 0)

const totalEquityWithProfit = computed(() => totalEquity.value + currentProfit.value)
const totalLiabilitiesEquity = computed(() => totalLiabilities.value + totalEquityWithProfit.value)
// Toleransi Rp0,5 — jangan `===` murni (pembulatan bisa menipu tampilan balance)
const isBalanced = computed(() => Math.abs(totalAssets.value - totalLiabilitiesEquity.value) < 0.51)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  }).format(value || 0)

const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)

const formatPeriod = () => {
  if (!endDate.value) return 'Semua Periode'
  return new Date(endDate.value).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const mobileSubtitle = computed(() => {
  if (!endDate.value) return 'Posisi keuangan'
  const d = new Date(endDate.value)
  if (Number.isNaN(d.getTime())) return 'Posisi keuangan'
  return 'Per ' + d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
})

const goBack = () => {
  navigateBackOr(router, '/quick-menu/keuangan')
}

// Anti race-condition: respons request lama tidak boleh menimpa hasil request baru
let fetchSeq = 0
const fetchData = async () => {
  const seq = ++fetchSeq
  loading.value = true
  error.value = null
  try {
    // Fetch account balances dan realised profit secara paralel
    const [balances, profitData] = await Promise.all([
      store.getAccountBalances(endDate.value || undefined),
      store.getRealisedProfit(undefined, endDate.value || undefined)
    ])

    if (seq !== fetchSeq) return

    accounts.value = balances
    realisedProfitData.value = profitData
  } catch (e) {
    if (seq !== fetchSeq) return
    error.value = e instanceof Error ? e.message : 'Gagal memuat neraca'
  } finally {
    if (seq === fetchSeq) loading.value = false
  }
}

const applyFilter = () => {
  endDate.value = tempEnd.value || undefined
  showFilterModal.value = false
  fetchData()
}

const resetFilter = () => {
  tempEnd.value = ''
  endDate.value = undefined
  showFilterModal.value = false
  fetchData()
}

// Register/unregister modal di navigation stack
watch(showFilterModal, (isOpen) => {
  if (isOpen) {
    registerModal('balance-sheet-filter-modal', () => {
      showFilterModal.value = false
    })
  } else {
    unregisterModal('balance-sheet-filter-modal')
  }
})

onMounted(fetchData)
</script>
