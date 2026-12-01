<template>
  <AdminLayout>
    <PageBreadcrumb pageTitle="Laporan Keuangan" class="hidden md:block" />

    <!-- ============ MOBILE ============ -->
    <div class="-mx-4 space-y-4 px-5 pb-24 md:hidden">
      <!-- ===== MENU LAPORAN ===== -->
      <template v-if="mobileScreen === 'menu'">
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
              <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">Pilih laporan</p>
              <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Laporan Keuangan</h1>
            </div>
          </div>
          <button
            type="button"
            aria-label="Pilih periode laporan"
            class="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-2xl border active:scale-95"
            :class="
              activePreset !== 'thisMonth'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            "
            @click="openPeriodModal"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
        </header>

        <!-- Periode aktif -->
        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left active:scale-[.99] dark:border-slate-700 dark:bg-slate-800"
          @click="openPeriodModal"
        >
          <span class="flex min-w-0 items-center gap-2.5">
            <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </span>
            <span class="min-w-0">
              <span class="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Periode laporan</span>
              <span class="block truncate text-[11px] font-bold text-slate-700 dark:text-slate-200">{{ periodLabel }}</span>
            </span>
          </span>
          <svg class="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>

        <!-- Daftar laporan -->
        <div class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700/60 dark:bg-slate-800 dark:shadow-none">
          <button
            v-for="report in mobileReports"
            :key="report.key"
            type="button"
            class="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-blue-50 dark:active:bg-blue-500/10"
            @click="openReport(report.key)"
          >
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <svg v-if="report.key === 'income'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19V5m0 14h16M7 15l4-5 3 3 5-7" />
              </svg>
              <svg v-else-if="report.key === 'equity'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3l9 5-9 5-9-5 9-5z" />
                <path d="M3 13l9 5 9-5" />
              </svg>
              <svg v-else-if="report.key === 'position'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 20h16M5 20V9l7-5 7 5v11M9 20v-5h6v5" />
              </svg>
              <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 4h7l4 4v12H7z" />
                <path d="M14 4v4h4M10 13h6M10 17h6" />
              </svg>
            </span>
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-bold text-slate-900 dark:text-white">{{ report.title }}</span>
              <span class="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">{{ report.desc }}</span>
            </span>
            <svg class="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <p class="px-1 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
          Laporan disusun dari jurnal yang sudah posted. Pilih periode di kanan atas sebelum membuka laporan.
        </p>
      </template>

      <!-- ===== DETAIL LAPORAN ===== -->
      <template v-else>
        <header class="flex items-center justify-between gap-3">
          <div class="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Kembali ke daftar laporan"
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] active:scale-95 dark:bg-slate-800 dark:text-slate-300"
              @click="backToMenu"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <div class="min-w-0">
              <p class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">{{ mobileSubtitle }}</p>
              <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">{{ mobileReportTitle }}</h1>
            </div>
          </div>
          <div v-if="mobileReport !== 'notes'" class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Pilih periode laporan"
            class="flex h-[38px] w-[38px] items-center justify-center rounded-2xl border active:scale-95"
            :class="
              activePreset !== 'thisMonth'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            "
            @click="openPeriodModal"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Cetak atau bagikan PDF"
            :disabled="!statements || exporting"
            class="flex h-[38px] w-[38px] items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)] active:scale-95 disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700"
            @click="handleShare"
          >
            <svg v-if="!exporting" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span v-else class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
          </button>
          </div>
        </header>

        <!-- Catatan laporan (tanpa data) -->
        <template v-if="mobileReport === 'notes'">
          <div class="rounded-3xl bg-white p-4 shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
            <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">Catatan Laporan</h2>
            <div class="mt-3 space-y-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Sumber data</p>
                <p class="mt-1">Laporan disusun dari jurnal umum yang sudah <b>posted</b>; jurnal draf tidak dihitung. Jurnal penutup dikecualikan dari Laba Rugi agar pendapatan dan beban periode tidak terhitung dua kali.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Laba Rugi</p>
                <p class="mt-1">Menghitung aktivitas pendapatan dan beban pada periode terpilih. HPP memakai akun berkode 5-50xx, beban lain dianggap beban operasional. Kolom % dihitung terhadap total pendapatan.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Perubahan Ekuitas</p>
                <p class="mt-1">Ekuitas awal + laba bersih − prive + setoran modal = ekuitas akhir. Laba yang belum ditutup ke akun ekuitas ikut disajikan.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Posisi Keuangan</p>
                <p class="mt-1">Memakai saldo seluruh akun per akhir periode, termasuk jurnal penutup. Laba yang belum ditutup disajikan sebagai bagian ekuitas sehingga aset = kewajiban + ekuitas.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Menelusuri angka</p>
                <p class="mt-1">Ketuk baris akun pada laporan untuk membuka buku besar akun tersebut pada periode yang sama.</p>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <!-- Preset periode -->
          <div class="flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              v-for="preset in periodPresets"
              :key="preset.key"
              type="button"
              class="shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-bold active:scale-95"
              :class="
                activePreset === preset.key
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              "
              @click="applyPreset(preset.key)"
            >
              {{ preset.label }}
            </button>
          </div>

          <!-- Loading -->
          <div v-if="loading && !statements" class="space-y-2.5">
            <div class="h-[38px] animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"></div>
            <div class="h-[320px] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800"></div>
          </div>

          <!-- Error -->
          <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
            <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
            <button type="button" class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/40 dark:text-red-400" @click="fetchData">
              Coba Lagi
            </button>
          </div>

          <template v-else-if="statements">
            <!-- ===== Tabel laporan ===== -->
            <div class="overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
              <!-- Kop laporan -->
              <div class="border-b border-slate-100 px-4 py-3.5 text-center dark:border-slate-700/60">
                <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{{ storeName }}</p>
                <p class="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">{{ mobileReportTitle }}</p>
                <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{{ periodLabel }}</p>
              </div>

              <table class="w-full border-collapse text-[11px]">
                <!-- ===== LABA RUGI ===== -->
                <template v-if="mobileReport === 'income'">
                  <thead>
                    <tr class="bg-slate-50 text-[10px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <th class="px-3 py-2.5 text-left font-bold">Keterangan</th>
                      <th class="px-3 py-2.5 text-right font-bold">Rp</th>
                      <th class="w-14 px-3 py-2.5 text-right font-bold">%</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="3" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Pendapatan</td>
                    </tr>
                    <tr
                      v-for="row in income.revenue"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">{{ row.account_name }}</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top text-[10px] tabular-nums text-slate-400">{{ percent(row.amount) }}</td>
                    </tr>
                    <tr v-if="income.revenue.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="3" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Pendapatan</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.total_revenue)">
                        {{ formatNumber(income.total_revenue) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[10px] tabular-nums text-slate-400">{{ percent(income.total_revenue) }}</td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="3" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Harga Pokok Penjualan</td>
                    </tr>
                    <tr
                      v-for="row in income.cogs"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">{{ row.account_name }}</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top text-[10px] tabular-nums text-slate-400">{{ percent(row.amount) }}</td>
                    </tr>
                    <tr v-if="income.cogs.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="3" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Laba Kotor</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.gross_profit)">
                        {{ formatNumber(income.gross_profit) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[10px] tabular-nums text-slate-400">{{ percent(income.gross_profit) }}</td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="3" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Beban Operasional</td>
                    </tr>
                    <tr
                      v-for="row in income.operating_expenses"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">{{ row.account_name }}</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top text-[10px] tabular-nums text-slate-400">{{ percent(row.amount) }}</td>
                    </tr>
                    <tr v-if="income.operating_expenses.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="3" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Beban Operasional</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.total_operating_expenses)">
                        {{ formatNumber(income.total_operating_expenses) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[10px] tabular-nums text-slate-400">{{ percent(income.total_operating_expenses) }}</td>
                    </tr>
                    <tr class="border-t-2 border-slate-200" :class="income.net_profit < 0 ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10'">
                      <td class="px-3 py-2.5 font-extrabold" :class="income.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">
                        {{ income.net_profit < 0 ? 'Rugi Bersih' : 'Laba Bersih' }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="income.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">
                        {{ formatNumber(income.net_profit) }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[10px] tabular-nums" :class="income.net_profit < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'">
                        {{ percent(income.net_profit) }}
                      </td>
                    </tr>
                  </tbody>
                </template>

                <!-- ===== PERUBAHAN EKUITAS ===== -->
                <template v-else-if="mobileReport === 'equity'">
                  <tbody>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 font-bold leading-snug text-slate-800 dark:text-slate-200">Ekuitas awal periode</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(equity.opening_total)">
                        {{ formatNumber(equity.opening_total) }}
                      </td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ equity.net_profit < 0 ? 'Rugi bersih periode' : 'Laba bersih periode' }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums" :class="amountClass(equity.net_profit)">
                        {{ formatNumber(equity.net_profit) }}
                      </td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold leading-snug text-slate-900 dark:text-white">Setoran (penarikan) modal pemilik</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums" :class="amountClass(equity.total_contributions)">
                        {{ formatNumber(equity.total_contributions) }}
                      </td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold leading-snug text-slate-900 dark:text-white">Prive (penarikan laba)</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums" :class="amountClass(-equity.total_withdrawals)">
                        {{ formatNumber(-equity.total_withdrawals) }}
                      </td>
                    </tr>
                    <tr class="border-t-2 border-slate-200 bg-emerald-50 dark:border-slate-700 dark:bg-emerald-500/10">
                      <td class="px-3 py-2.5 font-extrabold text-emerald-700 dark:text-emerald-400">Ekuitas akhir periode</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                        {{ formatNumber(equity.ending_total) }}
                      </td>
                    </tr>

                    <!-- Rincian akun ekuitas akhir -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Rincian Saldo Akun Ekuitas</td>
                    </tr>
                    <tr
                      v-for="row in equity.ending_equity_accounts"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ row.account_name }}
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                    </tr>
                    <tr v-if="equity.ending_equity_accounts.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr v-if="endingUnclosed !== 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        Laba belum ditutup
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Belum dipindah ke akun ekuitas</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(endingUnclosed)">
                        {{ formatNumber(endingUnclosed) }}
                      </td>
                    </tr>
                  </tbody>
                </template>

                <!-- ===== POSISI KEUANGAN ===== -->
                <template v-else>
                  <tbody>
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aset</td>
                    </tr>
                    <tr
                      v-for="row in position.assets"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ row.account_name }}
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                    </tr>
                    <tr v-if="position.assets.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Aset</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(position.total_assets)">
                        {{ formatNumber(position.total_assets) }}
                      </td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kewajiban</td>
                    </tr>
                    <tr
                      v-for="row in position.liabilities"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ row.account_name }}
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                    </tr>
                    <tr v-if="position.liabilities.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Kewajiban</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(position.total_liabilities)">
                        {{ formatNumber(position.total_liabilities) }}
                      </td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Ekuitas</td>
                    </tr>
                    <tr
                      v-for="row in position.equity_accounts"
                      :key="row.account_id"
                      class="cursor-pointer border-t border-slate-100 active:bg-blue-50 dark:border-slate-700/60 dark:active:bg-blue-500/10"
                      @click="openLedger(row)"
                    >
                      <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ row.account_name }}
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">{{ row.account_code }}</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(row.amount)">
                        {{ formatNumber(row.amount) }}
                      </td>
                    </tr>
                    <tr v-if="position.unclosed_profit !== 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        Laba Belum Ditutup
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Pendapatan − Beban</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums" :class="amountClass(position.unclosed_profit)">
                        {{ formatNumber(position.unclosed_profit) }}
                      </td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Ekuitas</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(position.total_equity)">
                        {{ formatNumber(position.total_equity) }}
                      </td>
                    </tr>
                    <tr class="border-t-2 border-slate-200 bg-blue-50 dark:border-slate-600 dark:bg-blue-500/10">
                      <td class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">Total Kewajiban &amp; Ekuitas</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="position.total_liabilities_equity < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'">
                        {{ formatNumber(position.total_liabilities_equity) }}
                      </td>
                    </tr>
                  </tbody>
                </template>
              </table>
            </div>

            <!-- Catatan & status keseimbangan -->
            <p
              v-if="mobileReport === 'equity'"
              class="px-1 text-[11px]"
              :class="equityBalanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
            >
              {{
                equityBalanced
                  ? 'Ekuitas akhir sama dengan ekuitas di neraca ✓'
                  : 'Ekuitas akhir tidak sama dengan neraca, selisih ' + formatNumber(Math.abs(equity.ending_total - position.total_equity))
              }}
            </p>
            <p
              v-else-if="mobileReport === 'position'"
              class="px-1 text-[11px]"
              :class="position.is_balanced ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
            >
              {{
                position.is_balanced
                  ? 'Aset sama dengan kewajiban + ekuitas ✓'
                  : 'Neraca tidak seimbang, selisih ' + formatNumber(Math.abs(position.difference))
              }}
            </p>
            <p class="px-1 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
              {{ tabNote }}
            </p>
          </template>
        </template>
      </template>
    </div>

    <!-- ============ DESKTOP ============ -->
    <div class="hidden md:block">
      <div class="space-y-3">
        <!-- Periode & preset -->
        <div class="rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Periode</p>
              <p class="truncate text-xs font-semibold text-gray-900 dark:text-white">{{ periodLabel }}</p>
            </div>
            <div class="w-[190px] shrink-0">
              <DateRangeField
                :start="periodStart"
                :end="periodEnd"
                title="Pilih Periode Laporan"
                placeholder="Pilih periode"
                button-class="flex w-full items-center justify-between gap-2 rounded-xl border border-gray-300 bg-white px-2.5 py-2 text-[11px] font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                @update:start="onStartChange"
                @update:end="onEndChange"
              />
            </div>
          </div>

          <div class="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              v-for="preset in periodPresets"
              :key="preset.key"
              @click="applyPreset(preset.key)"
              :class="[
                'shrink-0 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition',
                activePreset === preset.key
                  ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                  : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              ]"
            >
              {{ preset.label }}
            </button>
          </div>

          <!-- Export -->
          <button
            @click="handleShare"
            :disabled="!statements || exporting"
            class="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {{ exporting ? 'Menyiapkan PDF...' : 'Cetak / Bagikan PDF' }}
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loading && !statements" class="flex items-center justify-center py-16">
          <div class="text-center">
            <div class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            <p class="text-sm text-gray-500 dark:text-gray-400">Menyusun laporan keuangan...</p>
          </div>
        </div>

        <!-- Error -->
        <div
          v-else-if="error"
          class="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10"
        >
          <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
          <button
            @click="fetchData"
            class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            Coba Lagi
          </button>
        </div>

        <template v-else-if="statements">
          <!-- Indikator refresh -->
          <div v-if="loading" class="h-0.5 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-500/20">
            <div class="h-full w-1/3 animate-pulse rounded-full bg-blue-500"></div>
          </div>

          <!-- Ringkasan 4 kartu -->
          <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
              <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Pendapatan</p>
              <p class="mb-0.5 truncate text-lg font-black leading-none text-gray-900 dark:text-white">
                {{ formatCurrency(statements.income_statement.total_revenue) }}
              </p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">Periode berjalan</p>
            </div>

            <div class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-emerald-600"></div>
              <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Laba Bersih</p>
              <p
                class="mb-0.5 truncate text-lg font-black leading-none"
                :class="statements.income_statement.net_profit >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'"
              >
                {{ formatCurrency(statements.income_statement.net_profit) }}
              </p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">Margin {{ statements.income_statement.profit_margin }}%</p>
            </div>

            <div class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-amber-600"></div>
              <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Liabilitas</p>
              <p class="mb-0.5 truncate text-lg font-black leading-none text-gray-900 dark:text-white">
                {{ formatCurrency(statements.position_statement.total_liabilities) }}
              </p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">Posisi keuangan</p>
            </div>

            <div class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 to-violet-600"></div>
              <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">Ekuitas</p>
              <p class="mb-0.5 truncate text-lg font-black leading-none text-gray-900 dark:text-white">
                {{ formatCurrency(statements.position_statement.total_equity) }}
              </p>
              <p class="text-[9px] text-gray-500 dark:text-gray-400">Posisi keuangan</p>
            </div>
          </div>

          <!-- Tab -->
          <div class="grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
            <button
              v-for="t in tabs"
              :key="t.key"
              @click="tab = t.key"
              :class="[
                'rounded-lg px-1.5 py-2 text-[10px] font-bold transition',
                tab === t.key
                  ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white'
                  : 'text-gray-500 dark:text-gray-400'
              ]"
            >
              {{ t.short }}
            </button>
          </div>

          <IncomeStatementCard
            v-if="tab === 'income'"
            :statement="statements.income_statement"
            @select-account="openLedger"
          />
          <EquityStatementCard
            v-else-if="tab === 'equity'"
            :statement="statements.equity_statement"
            @select-account="openLedger"
          />
          <PositionStatementCard
            v-else
            :statement="statements.position_statement"
            @select-account="openLedger"
          />

          <!-- Catatan metode -->
          <div class="rounded-2xl border border-gray-200 bg-white p-3.5 text-[10px] leading-relaxed text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400">
            <p class="mb-1 font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">Catatan</p>
            <p>
              Laporan disusun dari jurnal posted. Laba Rugi menghitung aktivitas pendapatan &amp; beban periode
              (jurnal penutup dikecualikan). Posisi Keuangan memakai saldo seluruh akun per akhir periode,
              dengan laba yang belum ditutup disajikan sebagai bagian ekuitas.
            </p>
          </div>
        </template>
      </div>
    </div>

    <!-- Sheet: Periode (mobile) -->
    <div
      v-if="showPeriodModal"
      class="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 md:hidden"
      @click.self="showPeriodModal = false"
    >
      <div class="w-full max-w-md rounded-t-3xl bg-white p-5 dark:bg-gray-900" @click.stop>
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h3 class="text-base font-extrabold text-gray-900 dark:text-white">Periode Laporan</h3>
            <p class="text-[10px] text-gray-500 dark:text-gray-400">{{ periodLabel }}</p>
          </div>
          <button
            @click="showPeriodModal = false"
            class="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="mb-3 flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            v-for="preset in periodPresets"
            :key="preset.key"
            type="button"
            class="shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition active:scale-95"
            :class="
              tempPreset === preset.key
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            "
            @click="applyPresetToTemp(preset.key)"
          >
            {{ preset.label }}
          </button>
        </div>

        <div class="space-y-3">
          <div>
            <label class="mb-1 block text-[11px] font-medium text-gray-500 dark:text-gray-400">Dari</label>
            <DateField
              v-model="tempStart"
              title="Tanggal Mulai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-medium text-gray-500 dark:text-gray-400">Sampai</label>
            <DateField
              v-model="tempEnd"
              title="Tanggal Selesai"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>

        <div class="mt-4 flex gap-2">
          <button
            @click="showPeriodModal = false"
            class="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Batal
          </button>
          <button
            @click="applyPeriodFilter"
            class="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
          >
            Terapkan
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { navigateBackOr } from '@/lib/navigation'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import DateField from '@/components/common/DateField.vue'
import DateRangeField from '@/components/common/DateRangeField.vue'
import IncomeStatementCard from '@/components/finance/statements/IncomeStatementCard.vue'
import EquityStatementCard from '@/components/finance/statements/EquityStatementCard.vue'
import PositionStatementCard from '@/components/finance/statements/PositionStatementCard.vue'
import { useFinanceStore } from '@/stores/finance'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import { useFinancialStatementPdf } from '@/composables/useFinancialStatementPdf'
import { localDateStr, localTodayStr } from '@/utils/date'
import type { FinancialStatements, StatementAccountRow } from '@/types/database'

const router = useRouter()
const store = useFinanceStore()
const settingsStore = useStoreSettingsStore()
const toast = useToast()
const { generatePdfBlob, sharePdf } = useFinancialStatementPdf()

type TabKey = 'income' | 'equity' | 'position'

const tabs: Array<{ key: TabKey; short: string; label: string }> = [
  { key: 'income', short: 'Laba Rugi', label: 'Laporan Laba Rugi' },
  { key: 'equity', short: 'Ekuitas', label: 'Laporan Perubahan Ekuitas' },
  { key: 'position', short: 'Posisi', label: 'Laporan Posisi Keuangan' },
]

const tab = ref<TabKey>('income')

const statements = ref<FinancialStatements | null>(null)
const loading = ref(false)
const exporting = ref(false)
const error = ref<string | null>(null)

const storeName = computed(() => settingsStore.storeName || 'Toko')

// Periode default: bulan berjalan
const today = new Date()
const periodStart = ref(localDateStr(new Date(today.getFullYear(), today.getMonth(), 1)))
const periodEnd = ref(localTodayStr())

const periodPresets = [
  { key: 'thisMonth', label: 'Bulan Ini' },
  { key: 'lastMonth', label: 'Bulan Lalu' },
  { key: 'thisYear', label: 'Tahun Ini' },
]

const presetRange = (key: string): [string, string] | null => {
  const now = new Date()
  if (key === 'thisMonth') {
    return [localDateStr(new Date(now.getFullYear(), now.getMonth(), 1)), localTodayStr()]
  }
  if (key === 'lastMonth') {
    const first = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const last = new Date(now.getFullYear(), now.getMonth(), 0)
    return [localDateStr(first), localDateStr(last)]
  }
  if (key === 'thisYear') {
    return [localDateStr(new Date(now.getFullYear(), 0, 1)), localTodayStr()]
  }
  return null
}

const activePreset = computed(() => {
  for (const preset of periodPresets) {
    const range = presetRange(preset.key)
    if (range && range[0] === periodStart.value && range[1] === periodEnd.value) {
      return preset.key
    }
  }
  return ''
})

const applyPreset = (key: string) => {
  const range = presetRange(key)
  if (!range) return
  periodStart.value = range[0]
  periodEnd.value = range[1]
}

// DateRangeField meng-emit start lalu end; kosongkan () diabaikan agar
// laporan tidak jatuh ke periode kosong.
const onStartChange = (v: string) => {
  if (v) periodStart.value = v
}
const onEndChange = (v: string) => {
  if (v) periodEnd.value = v
}

// Sheet periode (mobile)
const showPeriodModal = ref(false)
const tempStart = ref('')
const tempEnd = ref('')
const tempPreset = ref('')
useAutoNavigationStack(showPeriodModal, 'financial-statements-period-sheet')

const openPeriodModal = () => {
  tempStart.value = periodStart.value
  tempEnd.value = periodEnd.value
  tempPreset.value = activePreset.value
  showPeriodModal.value = true
}

const applyPresetToTemp = (key: string) => {
  const range = presetRange(key)
  if (!range) return
  tempPreset.value = key
  tempStart.value = range[0]
  tempEnd.value = range[1]
}

const applyPeriodFilter = () => {
  if (tempStart.value && tempEnd.value) {
    if (tempStart.value <= tempEnd.value) {
      periodStart.value = tempStart.value
      periodEnd.value = tempEnd.value
    } else {
      periodStart.value = tempEnd.value
      periodEnd.value = tempStart.value
    }
  }
  showPeriodModal.value = false
}

// Re-fetch saat periode berubah. DateRangeField meng-emit start lalu end
// (dua kali), jadi debounce singkat agar hanya satu request per perubahan.
let periodTimer: ReturnType<typeof setTimeout> | null = null
watch([periodStart, periodEnd], () => {
  if (!periodStart.value || !periodEnd.value) return
  if (periodStart.value > periodEnd.value) {
    // Tukar bila terbalik
    const start = periodEnd.value
    periodEnd.value = periodStart.value
    periodStart.value = start
    return
  }
  if (periodTimer) clearTimeout(periodTimer)
  periodTimer = setTimeout(() => {
    periodTimer = null
    fetchData()
  }, 150)
})

const formatDateShort = (d: string) =>
  d
    ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '-'

const periodLabel = computed(
  () => `${formatDateShort(periodStart.value)} – ${formatDateShort(periodEnd.value)}`
)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatNumber = (value: number) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value || 0)

// ============================================================
// Turunan tampilan mobile
// ============================================================
const income = computed(() => statements.value!.income_statement)
const equity = computed(() => statements.value!.equity_statement)
const position = computed(() => statements.value!.position_statement)

// ------------------------------------------------------------
// Navigasi mobile: menu laporan -> halaman per laporan
// ------------------------------------------------------------
type MobileReport = 'income' | 'equity' | 'position' | 'notes'

const mobileScreen = ref<'menu' | 'report'>('menu')
const mobileReport = ref<MobileReport>('income')

const mobileReports: Array<{ key: MobileReport; title: string; desc: string }> = [
  { key: 'income', title: 'Laba Rugi', desc: 'Pendapatan, beban & laba bersih periode' },
  { key: 'equity', title: 'Perubahan Ekuitas', desc: 'Modal awal sampai modal akhir' },
  { key: 'position', title: 'Posisi Keuangan', desc: 'Aset, kewajiban & ekuitas' },
  { key: 'notes', title: 'Catatan Laporan', desc: 'Metode penyusunan & sumber data' },
]

const mobileReportTitle = computed(
  () => mobileReports.find((r) => r.key === mobileReport.value)?.title || 'Laporan'
)

const mobileSubtitle = computed(() => {
  if (mobileReport.value === 'income') return 'Pendapatan, beban & laba bersih'
  if (mobileReport.value === 'equity') return 'Modal awal sampai modal akhir'
  if (mobileReport.value === 'position') return 'Aset, kewajiban & ekuitas'
  return 'Cara membaca laporan'
})

const openReport = (key: MobileReport) => {
  mobileReport.value = key
  mobileScreen.value = 'report'
}

const backToMenu = () => {
  mobileScreen.value = 'menu'
}

const amountClass = (value: number) =>
  value < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'

const percent = (value: number) => {
  const base = income.value.total_revenue
  if (!base) return '-'
  return (value / base * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%'
}

const endingUnclosed = computed(() => {
  const total = equity.value.ending_equity_accounts.reduce((sum, row) => sum + row.amount, 0)
  return Math.round((equity.value.ending_total - total) * 100) / 100
})

const equityBalanced = computed(
  () => Math.abs(equity.value.ending_total - position.value.total_equity) < 0.51
)

const tabNote = computed(() => {
  if (mobileReport.value === 'income') {
    return 'Dihitung dari jurnal umum. Harga pokok dan penyusutan hanya muncul bila dicatat lewat Jurnal Umum. Kolom % terhadap total pendapatan. Ketuk akun untuk melihat buku besar.'
  }
  if (mobileReport.value === 'equity') {
    return 'Ekuitas awal + laba bersih − prive + setoran = ekuitas akhir. Ketuk akun untuk melihat buku besar.'
  }
  return 'Nominal dalam Rupiah. Laba yang belum ditutup disajikan sebagai bagian ekuitas. Ketuk akun untuk melihat buku besar.'
})

const goBack = () => {
  navigateBackOr(router, '/quick-menu/keuangan')
}

// Anti race-condition
let fetchSeq = 0
const fetchData = async () => {
  if (!periodStart.value || !periodEnd.value) return
  const seq = ++fetchSeq
  loading.value = true
  error.value = null
  try {
    const result = await store.getFinancialStatements(periodStart.value, periodEnd.value)
    if (seq !== fetchSeq) return
    statements.value = result
  } catch (e: unknown) {
    if (seq !== fetchSeq) return
    error.value = e instanceof Error ? e.message : 'Gagal menyusun laporan keuangan.'
  } finally {
    if (seq === fetchSeq) loading.value = false
  }
}

const openLedger = (row: StatementAccountRow) => {
  router.push(`/finance/ledger?account=${row.account_id}`)
}

const handleShare = async () => {
  if (!statements.value || exporting.value) return
  exporting.value = true
  try {
    const blob = generatePdfBlob(statements.value, {
      storeName: settingsStore.storeName,
      storeAddress: settingsStore.storeAddress,
      storePhone: settingsStore.storePhone,
      periodStart: periodStart.value,
      periodEnd: periodEnd.value,
    })
    const filename = `laporan-keuangan-${periodStart.value}_${periodEnd.value}.pdf`
    await sharePdf(blob, filename)
    toast.success('Berhasil', 'Laporan keuangan siap dibagikan.')
  } catch (e: unknown) {
    console.error('Error exporting financial statements:', e)
    toast.error('Gagal', e instanceof Error ? e.message : 'Tidak dapat membuat PDF laporan keuangan.')
  } finally {
    exporting.value = false
  }
}

onMounted(async () => {
  if (!settingsStore.loaded) settingsStore.fetchSettings()
  await fetchData()
})
</script>
