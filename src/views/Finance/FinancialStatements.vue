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
              <svg v-else-if="report.key === 'realized'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
              </svg>
              <svg v-else-if="report.key === 'receivables'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                <path d="M3 10h18M16 14h2" />
              </svg>
              <svg v-else-if="report.key === 'trend'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 17l5-6 4 3 6-8 3 4" />
                <path d="M3 21h18" />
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
                <p class="mt-1">Menghitung aktivitas pendapatan dan beban pada periode terpilih. HPP memakai akun berkode 5-50xx, beban lain dianggap beban operasional.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Laba Terealisasi</p>
                <p class="mt-1">Laba akrual = laba dari penjualan yang terjadi di periode (pendapatan bersih − HPP). Realisasi = bagian laba itu yang sudah dibayar pelanggan; sisanya tertahan di piutang. Kas laba = laba dari uang pembayaran yang benar-benar masuk selama periode, termasuk pelunasan penjualan periode sebelumnya.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Piutang</p>
                <p class="mt-1">Mutasi piutang: <b>piutang awal + penjualan kredit − pembayaran diterima − retur = sisa akhir</b>. Dihitung dari peristiwa transaksi & pembayaran (bukan <i>remaining_amount</i> saat ini) agar akurat untuk periode lampau. Rincian per pelanggan dikelompokkan menurut umur tagihan: 0–3 bulan, 3–6 bulan, 6 bulan–1 tahun, dan lebih dari 1 tahun. Disusun dari data penjualan, bukan jurnal.</p>
              </div>
              <div>
                <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Tren Keuangan</p>
                <p class="mt-1">Grafik 12 bulan terakhir dari jurnal posted (tanpa jurnal penutup/penyesuaian). Perbandingan periode memakai rentang sama panjang tepat sebelum periode terpilih; selisih persen “—” berarti pembanding nol.</p>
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

              <!-- Grafik tren (mobile) -->
              <div v-if="mobileReport === 'trend' && trend" class="border-b border-slate-100 px-2 pb-2 pt-3 dark:border-slate-700/60">
                <VueApexCharts type="area" height="200" :options="trendChartOptions" :series="trendSeries" />
              </div>

              <table class="w-full border-collapse text-[11px]">
                <!-- ===== LABA RUGI ===== -->
                <template v-if="mobileReport === 'income'">
                  <thead>
                    <tr class="bg-slate-50 text-[10px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <th class="px-3 py-2.5 text-left font-bold">Keterangan</th>
                      <th class="px-3 py-2.5 text-right font-bold">Rp</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Pendapatan</td>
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
                    </tr>
                    <tr v-if="income.revenue.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Pendapatan</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.total_revenue)">
                        {{ formatNumber(income.total_revenue) }}
                      </td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Harga Pokok Penjualan</td>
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
                    </tr>
                    <tr v-if="income.cogs.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Laba Kotor</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.gross_profit)">
                        {{ formatNumber(income.gross_profit) }}
                      </td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Beban Operasional</td>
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
                    </tr>
                    <tr v-if="income.operating_expenses.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Total Beban Operasional</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(income.total_operating_expenses)">
                        {{ formatNumber(income.total_operating_expenses) }}
                      </td>
                    </tr>
                    <tr class="border-t-2 border-slate-200" :class="income.net_profit < 0 ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10'">
                      <td class="px-3 py-2.5 font-extrabold" :class="income.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">
                        {{ income.net_profit < 0 ? 'Rugi Bersih' : 'Laba Bersih' }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="income.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">
                        {{ formatNumber(income.net_profit) }}
                      </td>
                    </tr>
                  </tbody>
                </template>

                <!-- ===== LABA TEREALISASI ===== -->
                <template v-else-if="mobileReport === 'realized'">
                  <thead>
                    <tr class="bg-slate-50 text-[10px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <th class="px-3 py-2.5 text-left font-bold">Keterangan</th>
                      <th class="px-3 py-2.5 text-right font-bold">Rp</th>
                    </tr>
                  </thead>
                  <tbody v-if="realized">
                    <!-- Akrual -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Penjualan Periode (Akrual)</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">Pendapatan bersih</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(realized.net_sales) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">HPP bersih</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(realized.net_cogs) }}</td>
                    </tr>
                    <tr class="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60">
                      <td class="px-3 py-2.5 font-bold text-slate-800 dark:text-slate-200">Laba kotor akrual</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="amountClass(realized.accrual_profit)">{{ formatNumber(realized.accrual_profit) }}</td>
                    </tr>

                    <!-- Realisasi cohort -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Realisasi atas Penjualan Periode</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-emerald-700 dark:text-emerald-400">Sudah dibayar (terealisasi)</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatNumber(realized.realized_from_period) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-amber-700 dark:text-amber-400">Tertahan (piutang)</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-amber-700 dark:text-amber-400">{{ formatNumber(realized.unrealized_from_period) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-slate-500 dark:text-slate-400">Tingkat realisasi</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-slate-500 tabular-nums dark:text-slate-400">{{ realized.realization_rate.toFixed(1) }}%</td>
                    </tr>

                    <!-- Kas laba masuk -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Kas Laba Masuk Periode Ini</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">Kas pembayaran diterima</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(realized.cash_received) }}</td>
                    </tr>
                    <tr class="border-t-2 border-slate-200" :class="realized.cash_realized_profit < 0 ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10'">
                      <td class="px-3 py-2.5 font-extrabold" :class="realized.cash_realized_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">Laba terealisasi (kas)</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="realized.cash_realized_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">{{ formatNumber(realized.cash_realized_profit) }}</td>
                    </tr>
                    <tr>
                      <td colspan="2" class="px-3 py-2 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                        Termasuk pelunasan penjualan periode sebelumnya. Berbeda dari realisasi atas penjualan periode (cohort) di atas.
                      </td>
                    </tr>
                  </tbody>
                  <tbody v-else>
                    <tr>
                      <td colspan="2" class="px-3 py-6 text-center text-slate-400 dark:text-slate-500">
                        <span v-if="realizedError" class="text-red-500">{{ realizedError }}</span>
                        <template v-else>
                          <span class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent align-middle"></span>
                          <span class="ml-2 align-middle">Menyusun laporan…</span>
                        </template>
                      </td>
                    </tr>
                  </tbody>
                </template>

                <!-- ===== LAPORAN PIUTANG ===== -->
                <template v-else-if="mobileReport === 'receivables'">
                  <thead>
                    <tr class="bg-slate-50 text-[10px] text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                      <th class="px-3 py-2.5 text-left font-bold">Keterangan</th>
                      <th class="px-3 py-2.5 text-right font-bold">Rp</th>
                    </tr>
                  </thead>
                  <tbody v-if="receivables">
                    <!-- Mutasi piutang periode -->
                    <template v-if="receivables.movement">
                      <tr class="bg-slate-50 dark:bg-slate-900/60">
                        <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Mutasi Piutang Periode</td>
                      </tr>
                      <tr class="border-t border-slate-100 dark:border-slate-700/60">
                        <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">
                          Piutang awal
                          <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Per {{ formatDateShort(receivables.movement.period_start) }}</span>
                        </td>
                        <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(receivables.movement.opening_balance) }}</td>
                      </tr>
                      <tr class="border-t border-slate-100 dark:border-slate-700/60">
                        <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">
                          + Penjualan kredit
                          <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Tagihan baru periode ini</span>
                        </td>
                        <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(receivables.movement.new_receivables) }}</td>
                      </tr>
                      <tr class="border-t border-slate-100 dark:border-slate-700/60">
                        <td class="px-3 py-2.5 pl-5 font-semibold text-emerald-700 dark:text-emerald-400">
                          − Pembayaran diterima
                          <span class="block text-[10px] font-normal text-emerald-600/70 dark:text-emerald-400/70">Cicilan & pelunasan masuk</span>
                        </td>
                        <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatNumber(receivables.movement.payments_received) }}</td>
                      </tr>
                      <tr v-if="receivables.movement.returns > 0" class="border-t border-slate-100 dark:border-slate-700/60">
                        <td class="px-3 py-2.5 pl-5 font-semibold text-emerald-700 dark:text-emerald-400">
                          − Retur penjualan
                          <span class="block text-[10px] font-normal text-emerald-600/70 dark:text-emerald-400/70">Mengurangi tagihan pelanggan</span>
                        </td>
                        <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatNumber(receivables.movement.returns) }}</td>
                      </tr>
                      <tr class="border-t-2 border-slate-200 bg-rose-50 dark:border-slate-700 dark:bg-rose-500/10">
                        <td class="px-3 py-2.5 font-extrabold text-rose-700 dark:text-rose-400">
                          = Sisa piutang akhir
                          <span class="block text-[10px] font-normal text-rose-600/70 dark:text-rose-400/70">Per {{ formatDateShort(receivables.movement.period_end) }} · {{ receivables.customer_count }} pelanggan</span>
                        </td>
                        <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-rose-700 dark:text-rose-400">{{ formatNumber(receivables.movement.closing_balance) }}</td>
                      </tr>
                    </template>
                    <tr v-else class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">
                        Total piutang belum lunas
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">Per {{ formatDateShort(receivables.as_of_date) }}</span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums text-rose-600 dark:text-rose-400">{{ formatNumber(receivables.grand_total) }}</td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Umur Piutang</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-emerald-700 dark:text-emerald-400">0–3 bulan</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatNumber(receivables.total_current) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-amber-700 dark:text-amber-400">3–6 bulan</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-amber-700 dark:text-amber-400">{{ formatNumber(receivables.total_3_6) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-orange-700 dark:text-orange-400">6 bulan – 1 tahun</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-orange-700 dark:text-orange-400">{{ formatNumber(receivables.total_6_12) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-rose-700 dark:text-rose-400">&gt; 1 tahun</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-rose-700 dark:text-rose-400">{{ formatNumber(receivables.total_over1year) }}</td>
                    </tr>

                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Rincian per Pelanggan</td>
                    </tr>
                    <tr
                      v-for="row in receivables.rows"
                      :key="row.customer_id || row.customer_name"
                      class="border-t border-slate-100 dark:border-slate-700/60"
                      :class="row.customer_id ? 'cursor-pointer active:bg-blue-50 dark:active:bg-blue-500/10' : ''"
                      @click="openCustomerInvoice(row)"
                    >
                      <td class="px-3 py-2.5 pl-5 align-top font-semibold leading-snug text-slate-900 dark:text-white">
                        {{ row.customer_name }}
                        <span class="block text-[10px] font-normal text-slate-400 dark:text-slate-500">
                          {{ row.kecamatan }} · sejak {{ formatDateShort(row.oldest_date) }}
                        </span>
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right align-top font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                        {{ formatNumber(row.total) }}
                      </td>
                    </tr>
                    <tr v-if="receivables.rows.length === 0" class="border-t border-slate-100 dark:border-slate-700/60">
                      <td colspan="2" class="px-3 py-2.5 text-slate-400 dark:text-slate-500">Tidak ada piutang. Semua tagihan lunas 🎉</td>
                    </tr>
                  </tbody>
                  <tbody v-else>
                    <tr>
                      <td colspan="2" class="px-3 py-6 text-center text-slate-400 dark:text-slate-500">
                        <span v-if="receivablesError" class="text-red-500">{{ receivablesError }}</span>
                        <template v-else>
                          <span class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent align-middle"></span>
                          <span class="ml-2 align-middle">Menyusun laporan…</span>
                        </template>
                      </td>
                    </tr>
                  </tbody>
                </template>

                <!-- ===== TREN KEUANGAN ===== -->
                <template v-else-if="mobileReport === 'trend'">
                  <tbody v-if="trend">
                    <!-- Perbandingan periode -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Perbandingan Periode</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400">Periode ini</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[11px] font-semibold text-slate-700 dark:text-slate-200">{{ formatDateShort(trend.comparison.current_start) }} – {{ formatDateShort(trend.comparison.current_end) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400">Pembanding</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[11px] font-semibold text-slate-700 dark:text-slate-200">{{ formatDateShort(trend.comparison.previous_start) }} – {{ formatDateShort(trend.comparison.previous_end) }}</td>
                    </tr>

                    <!-- Pendapatan -->
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">Pendapatan</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(trend.comparison.current.revenue) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400">vs pembanding</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[11px] tabular-nums">
                        <span class="text-slate-500 dark:text-slate-400">{{ formatNumber(trend.comparison.previous.revenue) }}</span>
                        <span class="ml-1.5 font-bold" :class="deltaClass(trend.comparison.revenue_delta)">{{ pctLabel(trend.comparison.revenue_delta_pct) }}</span>
                      </td>
                    </tr>

                    <!-- Beban -->
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 font-semibold text-slate-900 dark:text-white">Beban</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{{ formatNumber(trend.comparison.current.expenses) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400">vs pembanding</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[11px] tabular-nums">
                        <span class="text-slate-500 dark:text-slate-400">{{ formatNumber(trend.comparison.previous.expenses) }}</span>
                        <span class="ml-1.5 font-bold" :class="deltaClass(-trend.comparison.expenses_delta)">{{ pctLabel(trend.comparison.expenses_delta_pct) }}</span>
                      </td>
                    </tr>

                    <!-- Laba bersih -->
                    <tr class="border-t-2 border-slate-200" :class="trend.comparison.current.net_profit < 0 ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10'">
                      <td class="px-3 py-2.5 font-extrabold" :class="trend.comparison.current.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">
                        {{ trend.comparison.current.net_profit < 0 ? 'Rugi bersih' : 'Laba bersih' }}
                      </td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right font-extrabold tabular-nums" :class="trend.comparison.current.net_profit < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'">{{ formatNumber(trend.comparison.current.net_profit) }}</td>
                    </tr>
                    <tr class="border-t border-slate-100 dark:border-slate-700/60">
                      <td class="px-3 py-2.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400">vs pembanding</td>
                      <td class="whitespace-nowrap px-3 py-2.5 text-right text-[11px] tabular-nums">
                        <span class="text-slate-500 dark:text-slate-400">{{ formatNumber(trend.comparison.previous.net_profit) }}</span>
                        <span class="ml-1.5 font-bold" :class="deltaClass(trend.comparison.net_profit_delta)">{{ pctLabel(trend.comparison.net_profit_delta_pct) }}</span>
                      </td>
                    </tr>

                    <!-- Tabel bulanan -->
                    <tr class="bg-slate-50 dark:bg-slate-900/60">
                      <td colspan="2" class="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tren 12 Bulan</td>
                    </tr>
                    <tr
                      v-for="p in [...trend.points].reverse()"
                      :key="p.month"
                      class="border-t border-slate-100 dark:border-slate-700/60"
                    >
                      <td class="px-3 py-2 pl-5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">{{ trendMonthLabel(p.month) }}</td>
                      <td class="whitespace-nowrap px-3 py-2 text-right text-[11px] tabular-nums">
                        <span class="text-slate-500 dark:text-slate-400">{{ formatNumber(p.revenue) }}</span>
                        <span class="mx-1 text-slate-300 dark:text-slate-600">/</span>
                        <span :class="p.net_profit < 0 ? 'font-bold text-rose-600 dark:text-rose-400' : 'font-bold text-emerald-600 dark:text-emerald-400'">{{ formatNumber(p.net_profit) }}</span>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="2" class="px-3 py-2 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">Format: pendapatan / laba bersih.</td>
                    </tr>
                  </tbody>
                  <tbody v-else>
                    <tr>
                      <td colspan="2" class="px-3 py-6 text-center text-slate-400 dark:text-slate-500">
                        <span v-if="trendError" class="text-red-500">{{ trendError }}</span>
                        <template v-else>
                          <span class="inline-block h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent align-middle"></span>
                          <span class="ml-2 align-middle">Menyusun tren…</span>
                        </template>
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

          <!-- Pilih bulan & tahun -->
          <div class="mt-2 grid grid-cols-2 gap-2">
            <SelectField
              v-model="selectedMonth"
              :options="monthOptions"
              title="Pilih Bulan"
              button-class="flex w-full items-center justify-between gap-2 rounded-xl border border-gray-300 bg-white px-2.5 py-2 text-[11px] font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
            <SelectField
              v-model="selectedYear"
              :options="yearOptions"
              title="Pilih Tahun"
              button-class="flex w-full items-center justify-between gap-2 rounded-xl border border-gray-300 bg-white px-2.5 py-2 text-[11px] font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            />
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
          <div class="grid grid-cols-6 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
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
          <div
            v-else-if="tab === 'realized'"
            class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div class="border-b border-gray-200 bg-gradient-to-br from-emerald-50 to-white px-3.5 py-3 dark:border-gray-700 dark:from-emerald-500/10 dark:to-gray-900">
              <h3 class="text-sm font-bold text-gray-900 dark:text-white">Laporan Laba Terealisasi</h3>
              <p class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">{{ periodLabel }}</p>
            </div>

            <div v-if="realizedLoading && !realized" class="flex items-center justify-center py-10">
              <div class="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
            </div>
            <div v-else-if="realizedError" class="p-4">
              <p class="text-sm text-red-600 dark:text-red-400">{{ realizedError }}</p>
              <button class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/40 dark:text-red-400" @click="fetchRealized">Coba Lagi</button>
            </div>
            <div v-else-if="realized" class="space-y-3 px-3.5 py-3">
              <!-- Akrual -->
              <div>
                <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Penjualan Periode (Akrual)</p>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-600 dark:text-gray-300">Pendapatan bersih</span>
                  <span class="font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(realized.net_sales) }}</span>
                </div>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-600 dark:text-gray-300">HPP bersih</span>
                  <span class="font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(realized.net_cogs) }}</span>
                </div>
                <div class="mt-1 flex justify-between border-t border-gray-200 py-1.5 text-xs dark:border-gray-700">
                  <span class="font-bold text-gray-800 dark:text-gray-200">Laba kotor akrual</span>
                  <span class="font-extrabold tabular-nums" :class="realized.accrual_profit < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'">{{ formatCurrency(realized.accrual_profit) }}</span>
                </div>
              </div>

              <!-- Realisasi cohort -->
              <div class="rounded-xl bg-gray-50 p-2.5 dark:bg-white/[0.03]">
                <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Realisasi atas Penjualan Periode</p>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-emerald-700 dark:text-emerald-400">Sudah dibayar (terealisasi)</span>
                  <span class="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatCurrency(realized.realized_from_period) }}</span>
                </div>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-amber-700 dark:text-amber-400">Tertahan (piutang)</span>
                  <span class="font-semibold tabular-nums text-amber-700 dark:text-amber-400">{{ formatCurrency(realized.unrealized_from_period) }}</span>
                </div>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-500 dark:text-gray-400">Tingkat realisasi</span>
                  <span class="tabular-nums text-gray-500 dark:text-gray-400">{{ realized.realization_rate.toFixed(1) }}%</span>
                </div>
              </div>

              <!-- Kas laba masuk -->
              <div>
                <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Kas Laba Masuk Periode Ini</p>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-600 dark:text-gray-300">Kas pembayaran diterima</span>
                  <span class="font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(realized.cash_received) }}</span>
                </div>
                <div class="mt-1 flex justify-between rounded-lg px-2.5 py-2 text-sm" :class="realized.cash_realized_profit < 0 ? 'bg-red-50 dark:bg-red-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10'">
                  <span class="font-extrabold" :class="realized.cash_realized_profit < 0 ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'">Laba terealisasi (kas)</span>
                  <span class="font-extrabold tabular-nums" :class="realized.cash_realized_profit < 0 ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'">{{ formatCurrency(realized.cash_realized_profit) }}</span>
                </div>
                <p class="mt-1.5 text-[10px] leading-relaxed text-gray-400 dark:text-gray-500">
                  Termasuk pelunasan penjualan periode sebelumnya. Berbeda dari realisasi atas penjualan periode (cohort) di atas.
                </p>
              </div>
            </div>
          </div>
          <div
            v-else-if="tab === 'receivables'"
            class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div class="border-b border-gray-200 bg-gradient-to-br from-rose-50 to-white px-3.5 py-3 dark:border-gray-700 dark:from-rose-500/10 dark:to-gray-900">
              <h3 class="text-sm font-bold text-gray-900 dark:text-white">Laporan Piutang</h3>
              <p class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">Per {{ formatDateShort(receivables?.as_of_date || periodEnd) }}</p>
            </div>

            <div v-if="receivablesLoading && !receivables" class="flex items-center justify-center py-10">
              <div class="h-8 w-8 animate-spin rounded-full border-4 border-rose-500 border-t-transparent"></div>
            </div>
            <div v-else-if="receivablesError" class="p-4">
              <p class="text-sm text-red-600 dark:text-red-400">{{ receivablesError }}</p>
              <button class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/40 dark:text-red-400" @click="fetchReceivables">Coba Lagi</button>
            </div>
            <div v-else-if="receivables" class="px-3.5 py-3">
              <!-- Mutasi piutang periode -->
              <div v-if="receivables.movement" class="mb-3 rounded-xl border border-gray-200 p-3 dark:border-gray-700">
                <p class="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Mutasi Piutang · {{ formatDateShort(receivables.movement.period_start) }} – {{ formatDateShort(receivables.movement.period_end) }}
                </p>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-600 dark:text-gray-300">Piutang awal</span>
                  <span class="font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.movement.opening_balance) }}</span>
                </div>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-gray-600 dark:text-gray-300">+ Penjualan kredit</span>
                  <span class="font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.movement.new_receivables) }}</span>
                </div>
                <div class="flex justify-between py-1 text-xs">
                  <span class="text-emerald-700 dark:text-emerald-400">− Pembayaran diterima</span>
                  <span class="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatCurrency(receivables.movement.payments_received) }}</span>
                </div>
                <div v-if="receivables.movement.returns > 0" class="flex justify-between py-1 text-xs">
                  <span class="text-emerald-700 dark:text-emerald-400">− Retur penjualan</span>
                  <span class="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{ formatCurrency(receivables.movement.returns) }}</span>
                </div>
                <div class="mt-1 flex justify-between rounded-lg bg-rose-50 px-2.5 py-2 text-sm dark:bg-rose-500/10">
                  <span class="font-extrabold text-rose-700 dark:text-rose-400">= Sisa piutang akhir</span>
                  <span class="font-extrabold tabular-nums text-rose-700 dark:text-rose-400">{{ formatCurrency(receivables.movement.closing_balance) }}</span>
                </div>
              </div>

              <!-- Ringkasan -->
              <div class="mb-3 flex items-end justify-between rounded-xl bg-rose-50 px-3 py-2.5 dark:bg-rose-500/10">
                <div>
                  <p class="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Total Piutang</p>
                  <p class="mt-0.5 text-lg font-black leading-none text-rose-700 dark:text-rose-300">{{ formatCurrency(receivables.grand_total) }}</p>
                </div>
                <p class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{{ receivables.customer_count }} pelanggan</p>
              </div>

              <!-- Umur piutang -->
              <div class="grid grid-cols-2 gap-2">
                <div class="rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-2 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <p class="text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">0–3 bulan</p>
                  <p class="mt-0.5 text-xs font-bold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.total_current) }}</p>
                </div>
                <div class="rounded-lg border border-amber-200 bg-amber-50/60 px-2.5 py-2 dark:border-amber-500/30 dark:bg-amber-500/10">
                  <p class="text-[9px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">3–6 bulan</p>
                  <p class="mt-0.5 text-xs font-bold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.total_3_6) }}</p>
                </div>
                <div class="rounded-lg border border-orange-200 bg-orange-50/60 px-2.5 py-2 dark:border-orange-500/30 dark:bg-orange-500/10">
                  <p class="text-[9px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">6 bln–1 thn</p>
                  <p class="mt-0.5 text-xs font-bold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.total_6_12) }}</p>
                </div>
                <div class="rounded-lg border border-rose-200 bg-rose-50/60 px-2.5 py-2 dark:border-rose-500/30 dark:bg-rose-500/10">
                  <p class="text-[9px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">&gt;1 tahun</p>
                  <p class="mt-0.5 text-xs font-bold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(receivables.total_over1year) }}</p>
                </div>
              </div>

              <!-- Rincian per pelanggan -->
              <p class="mb-1 mt-3 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Rincian per Pelanggan</p>
              <div class="max-h-[420px] overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table class="w-full text-xs">
                  <thead class="sticky top-0 bg-gray-50 dark:bg-gray-800">
                    <tr class="text-[9px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
                      <th class="px-2.5 py-2 text-left font-bold">Pelanggan</th>
                      <th class="px-2.5 py-2 text-right font-bold">Total</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                    <tr
                      v-for="row in receivables.rows"
                      :key="row.customer_id || row.customer_name"
                      class="hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                      :class="row.customer_id ? 'cursor-pointer' : ''"
                      @click="openCustomerInvoice(row)"
                    >
                      <td class="px-2.5 py-2">
                        <p class="font-semibold text-gray-900 dark:text-white">{{ row.customer_name }}</p>
                        <p class="text-[10px] text-gray-400 dark:text-gray-500">{{ row.kecamatan }} · sejak {{ formatDateShort(row.oldest_date) }}</p>
                      </td>
                      <td class="whitespace-nowrap px-2.5 py-2 text-right font-semibold tabular-nums text-rose-600 dark:text-rose-400">{{ formatCurrency(row.total) }}</td>
                    </tr>
                    <tr v-if="receivables.rows.length === 0">
                      <td colspan="2" class="px-2.5 py-6 text-center text-gray-400 dark:text-gray-500">Tidak ada piutang. Semua tagihan lunas 🎉</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div
            v-else-if="tab === 'trend'"
            class="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div class="border-b border-gray-200 bg-gradient-to-br from-blue-50 to-white px-3.5 py-3 dark:border-gray-700 dark:from-blue-500/10 dark:to-gray-900">
              <h3 class="text-sm font-bold text-gray-900 dark:text-white">Analitik Tren Keuangan</h3>
              <p class="mt-0.5 text-[10px] text-gray-500 dark:text-gray-400">Tren bulanan &amp; perbandingan periode</p>
            </div>

            <div v-if="trendLoading && !trend" class="flex items-center justify-center py-10">
              <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
            </div>
            <div v-else-if="trendError" class="p-4">
              <p class="text-sm text-red-600 dark:text-red-400">{{ trendError }}</p>
              <button class="mt-2 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-500/40 dark:text-red-400" @click="fetchTrend">Coba Lagi</button>
            </div>
            <div v-else-if="trend" class="space-y-4 px-3.5 py-3">
              <!-- Grafik tren -->
              <div>
                <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Tren 12 Bulan</p>
                <VueApexCharts type="area" height="240" :options="trendChartOptions" :series="trendSeries" />
              </div>

              <!-- Perbandingan periode -->
              <div>
                <p class="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Perbandingan Periode</p>
                <div class="mb-2 grid grid-cols-2 gap-2 text-[10px]">
                  <div class="rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-2 dark:border-blue-500/30 dark:bg-blue-500/10">
                    <p class="font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Periode ini</p>
                    <p class="mt-0.5 font-semibold tabular-nums text-gray-800 dark:text-gray-200">{{ formatDateShort(trend.comparison.current_start) }} – {{ formatDateShort(trend.comparison.current_end) }}</p>
                  </div>
                  <div class="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 dark:border-gray-700 dark:bg-white/[0.03]">
                    <p class="font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Pembanding</p>
                    <p class="mt-0.5 font-semibold tabular-nums text-gray-800 dark:text-gray-200">{{ formatDateShort(trend.comparison.previous_start) }} – {{ formatDateShort(trend.comparison.previous_end) }}</p>
                  </div>
                </div>

                <div class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                  <table class="w-full text-xs">
                    <thead class="bg-gray-50 dark:bg-gray-800">
                      <tr class="text-[9px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        <th class="px-3 py-2 text-left font-bold">Pos</th>
                        <th class="px-3 py-2 text-right font-bold">Periode ini</th>
                        <th class="px-3 py-2 text-right font-bold">Pembanding</th>
                        <th class="px-3 py-2 text-right font-bold">Selisih</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                      <tr>
                        <td class="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">Pendapatan</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(trend.comparison.current.revenue) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-500 dark:text-gray-400">{{ formatCurrency(trend.comparison.previous.revenue) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-bold tabular-nums" :class="deltaClass(trend.comparison.revenue_delta)">
                          {{ deltaLabel(trend.comparison.revenue_delta) }}
                          <span class="ml-1 text-[10px] font-semibold">({{ pctLabel(trend.comparison.revenue_delta_pct) }})</span>
                        </td>
                      </tr>
                      <tr>
                        <td class="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">Beban</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums text-gray-900 dark:text-white">{{ formatCurrency(trend.comparison.current.expenses) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-500 dark:text-gray-400">{{ formatCurrency(trend.comparison.previous.expenses) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-bold tabular-nums" :class="deltaClass(-trend.comparison.expenses_delta)">
                          {{ deltaLabel(trend.comparison.expenses_delta) }}
                          <span class="ml-1 text-[10px] font-semibold">({{ pctLabel(trend.comparison.expenses_delta_pct) }})</span>
                        </td>
                      </tr>
                      <tr class="bg-gray-50/60 dark:bg-white/[0.02]">
                        <td class="px-3 py-2 font-extrabold text-gray-900 dark:text-white">Laba bersih</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-extrabold tabular-nums" :class="trend.comparison.current.net_profit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">{{ formatCurrency(trend.comparison.current.net_profit) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-500 dark:text-gray-400">{{ formatCurrency(trend.comparison.previous.net_profit) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-bold tabular-nums" :class="deltaClass(trend.comparison.net_profit_delta)">
                          {{ deltaLabel(trend.comparison.net_profit_delta) }}
                          <span class="ml-1 text-[10px] font-semibold">({{ pctLabel(trend.comparison.net_profit_delta_pct) }})</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p class="mt-1.5 text-[10px] leading-relaxed text-gray-400 dark:text-gray-500">
                  Pembanding = rentang sama panjang tepat sebelum periode terpilih. Persentase “—” berarti pembanding nol.
                </p>
              </div>

              <!-- Rincian bulanan -->
              <div>
                <p class="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Rincian Bulanan</p>
                <div class="max-h-[320px] overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700">
                  <table class="w-full text-xs">
                    <thead class="sticky top-0 bg-gray-50 dark:bg-gray-800">
                      <tr class="text-[9px] uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        <th class="px-3 py-2 text-left font-bold">Bulan</th>
                        <th class="px-3 py-2 text-right font-bold">Pendapatan</th>
                        <th class="px-3 py-2 text-right font-bold">Beban</th>
                        <th class="px-3 py-2 text-right font-bold">Laba bersih</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                      <tr v-for="p in [...trend.points].reverse()" :key="p.month" class="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                        <td class="whitespace-nowrap px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">{{ trendMonthLabel(p.month) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-700 dark:text-gray-300">{{ formatCurrency(p.revenue) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-700 dark:text-gray-300">{{ formatCurrency(p.expenses) }}</td>
                        <td class="whitespace-nowrap px-3 py-2 text-right font-bold tabular-nums" :class="p.net_profit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">{{ formatCurrency(p.net_profit) }}</td>
                      </tr>
                      <tr v-if="trend.points.length === 0">
                        <td colspan="4" class="px-3 py-6 text-center text-gray-400 dark:text-gray-500">Belum ada jurnal posted pada rentang ini.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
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
              dengan laba yang belum ditutup disajikan sebagai bagian ekuitas. Tren Keuangan merangkum 12 bulan
              terakhir &amp; membandingkan periode terpilih dengan rentang sama panjang sebelumnya. Laba
              Terealisasi &amp; Piutang dihitung dari data penjualan dan pembayaran (bukan jurnal).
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

        <!-- Pilih bulan & tahun -->
        <div class="mb-3 grid grid-cols-2 gap-2">
          <div>
            <label class="mb-1 block text-[11px] font-medium text-gray-500 dark:text-gray-400">Bulan</label>
            <SelectField
              v-model="tempMonth"
              :options="monthOptions"
              title="Pilih Bulan"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label class="mb-1 block text-[11px] font-medium text-gray-500 dark:text-gray-400">Tahun</label>
            <SelectField
              v-model="tempYear"
              :options="yearOptions"
              title="Pilih Tahun"
              button-class="flex w-full items-center justify-between rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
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
import SelectField from '@/components/common/SelectField.vue'
import VueApexCharts from 'vue3-apexcharts'
import IncomeStatementCard from '@/components/finance/statements/IncomeStatementCard.vue'
import EquityStatementCard from '@/components/finance/statements/EquityStatementCard.vue'
import PositionStatementCard from '@/components/finance/statements/PositionStatementCard.vue'
import { useFinanceStore } from '@/stores/finance'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useToast } from '@/composables/useToast'
import { useAutoNavigationStack } from '@/composables/useAutoNavigationStack'
import { useFinancialStatementPdf } from '@/composables/useFinancialStatementPdf'
import { localDateStr, localTodayStr } from '@/utils/date'
import type {
  FinancialStatements,
  StatementAccountRow,
  RealizedProfitStatement,
  ReceivablesStatement,
  ReceivableCustomerRow,
  FinancialTrend,
} from '@/types/database'

const router = useRouter()
const store = useFinanceStore()
const settingsStore = useStoreSettingsStore()
const toast = useToast()
const { generatePdfBlob, sharePdf } = useFinancialStatementPdf()

type TabKey = 'income' | 'realized' | 'receivables' | 'trend' | 'equity' | 'position'

const tabs: Array<{ key: TabKey; short: string; label: string }> = [
  { key: 'income', short: 'Laba Rugi', label: 'Laporan Laba Rugi' },
  { key: 'realized', short: 'Realisasi', label: 'Laporan Laba Terealisasi' },
  { key: 'receivables', short: 'Piutang', label: 'Laporan Piutang' },
  { key: 'trend', short: 'Tren', label: 'Analitik Tren Keuangan' },
  { key: 'equity', short: 'Ekuitas', label: 'Laporan Perubahan Ekuitas' },
  { key: 'position', short: 'Posisi', label: 'Laporan Posisi Keuangan' },
]

const tab = ref<TabKey>('income')

// Laporan terealisasi, piutang, dan tren dihitung dari data penjualan,
// pembayaran, dan jurnal (bukan paket laporan inti), jadi dimuat saat tab
// dipilih pertama kali.
watch(tab, (t) => {
  if (t === 'realized' && !realized.value && !realizedLoading.value) fetchRealized()
  if (t === 'receivables' && !receivables.value && !receivablesLoading.value) fetchReceivables()
  if (t === 'trend' && !trend.value && !trendLoading.value) fetchTrend()
})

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

// ------------------------------------------------------------
// Pilih bulan & tahun (rentang satu bulan penuh)
// ------------------------------------------------------------
const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const monthOptions = monthNames.map((label, i) => ({ label, value: i + 1 }))

const currentYear = new Date().getFullYear()
const yearOptions = computed(() => {
  const years: number[] = []
  for (let y = currentYear; y >= currentYear - 10; y--) years.push(y)
  const sel = Number(periodStart.value.slice(0, 4))
  if (sel && !years.includes(sel)) years.push(sel)
  return years.sort((a, b) => b - a).map((y) => ({ label: String(y), value: y }))
})

/** Rentang [awal, akhir] untuk satu bulan penuh. */
const monthRange = (year: number, month: number): [string, string] => [
  localDateStr(new Date(year, month - 1, 1)),
  localDateStr(new Date(year, month, 0)),
]

const selectedMonth = computed({
  get: () => Number(periodStart.value.slice(5, 7)) || new Date().getMonth() + 1,
  set: (v) => {
    const year = Number(periodStart.value.slice(0, 4)) || currentYear
    const [s, e] = monthRange(year, Number(v))
    periodStart.value = s
    periodEnd.value = e
  },
})

const selectedYear = computed({
  get: () => Number(periodStart.value.slice(0, 4)) || currentYear,
  set: (v) => {
    const month = Number(periodStart.value.slice(5, 7)) || 1
    const [s, e] = monthRange(Number(v), month)
    periodStart.value = s
    periodEnd.value = e
  },
})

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
const tempMonth = ref(1)
const tempYear = ref(currentYear)
const tempSyncing = ref(false)
useAutoNavigationStack(showPeriodModal, 'financial-statements-period-sheet')

const openPeriodModal = () => {
  // Jangan biarkan sinkronisasi bulan/tahun menimpa rentang yang sedang aktif
  // (mis. preset "Bulan Ini" = 1 s/d hari ini) hanya karena sheet dibuka.
  tempSyncing.value = true
  tempStart.value = periodStart.value
  tempEnd.value = periodEnd.value
  tempPreset.value = activePreset.value
  tempMonth.value = Number(periodStart.value.slice(5, 7)) || new Date().getMonth() + 1
  tempYear.value = Number(periodStart.value.slice(0, 4)) || currentYear
  tempSyncing.value = false
  showPeriodModal.value = true
}

// Pilih bulan/tahun di sheet → set rentang satu bulan penuh (nilai sementara).
// flush 'sync' supaya guard tempSyncing bekerja saat sheet dibuka.
watch(
  [tempMonth, tempYear],
  ([m, y]) => {
    if (tempSyncing.value) return
    const month = Number(m)
    const year = Number(y)
    if (!month || month < 1 || month > 12 || !year) return
    const [s, e] = monthRange(year, month)
    tempStart.value = s
    tempEnd.value = e
    tempPreset.value = ''
  },
  { flush: 'sync' }
)

const applyPresetToTemp = (key: string) => {
  const range = presetRange(key)
  if (!range) return
  tempPreset.value = key
  tempStart.value = range[0]
  tempEnd.value = range[1]
  tempSyncing.value = true
  tempMonth.value = Number(range[0].slice(5, 7)) || 1
  tempYear.value = Number(range[0].slice(0, 4)) || currentYear
  tempSyncing.value = false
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
    // Muat ulang laporan turunan bila sudah pernah dibuka.
    if (realized.value) fetchRealized()
    if (receivables.value) fetchReceivables()
    if (trend.value) fetchTrend()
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

// Laporan Laba Terealisasi dimuat terpisah (query penjualan & pembayaran).
const realized = ref<RealizedProfitStatement | null>(null)
const realizedLoading = ref(false)
const realizedError = ref<string | null>(null)
let realizedSeq = 0

const fetchRealized = async () => {
  if (!periodStart.value || !periodEnd.value) return
  const seq = ++realizedSeq
  realizedLoading.value = true
  realizedError.value = null
  try {
    const result = await store.getRealizedProfitStatement(periodStart.value, periodEnd.value)
    if (seq !== realizedSeq) return
    realized.value = result
  } catch (e: unknown) {
    if (seq !== realizedSeq) return
    realizedError.value = e instanceof Error ? e.message : 'Gagal menyusun laporan laba terealisasi.'
  } finally {
    if (seq === realizedSeq) realizedLoading.value = false
  }
}

// Laporan Piutang: mutasi periode (awal → akhir) + aging per akhir periode.
const receivables = ref<ReceivablesStatement | null>(null)
const receivablesLoading = ref(false)
const receivablesError = ref<string | null>(null)
let receivablesSeq = 0

const fetchReceivables = async () => {
  if (!periodStart.value || !periodEnd.value) return
  const seq = ++receivablesSeq
  receivablesLoading.value = true
  receivablesError.value = null
  try {
    const result = await store.getReceivablesStatement(periodStart.value, periodEnd.value)
    if (seq !== receivablesSeq) return
    receivables.value = result
  } catch (e: unknown) {
    if (seq !== receivablesSeq) return
    receivablesError.value = e instanceof Error ? e.message : 'Gagal menyusun laporan piutang.'
  } finally {
    if (seq === receivablesSeq) receivablesLoading.value = false
  }
}

/** Buka invoice pelanggan (grouped by kecamatan) dari baris piutang. */
const openCustomerInvoice = (row: ReceivableCustomerRow) => {
  if (!row.customer_id) return
  const kec = row.kecamatan && row.kecamatan !== '-' ? row.kecamatan : 'Lainnya'
  router.push(`/customer-invoices/${encodeURIComponent(kec)}/${row.customer_id}`)
}

// Analitik tren keuangan: titik bulanan + perbandingan periode.
const trend = ref<FinancialTrend | null>(null)
const trendLoading = ref(false)
const trendError = ref<string | null>(null)
let trendSeq = 0

const fetchTrend = async () => {
  if (!periodStart.value || !periodEnd.value) return
  const seq = ++trendSeq
  trendLoading.value = true
  trendError.value = null
  try {
    const result = await store.getFinancialTrend(periodStart.value, periodEnd.value, 12)
    if (seq !== trendSeq) return
    trend.value = result
  } catch (e: unknown) {
    if (seq !== trendSeq) return
    trendError.value = e instanceof Error ? e.message : 'Gagal menyusun tren keuangan.'
  } finally {
    if (seq === trendSeq) trendLoading.value = false
  }
}

// ---- Opsi grafik tren (ApexCharts) ----
const trendMonthLabel = (month: string) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })
}

const trendSeries = computed(() => [
  { name: 'Pendapatan', data: (trend.value?.points || []).map((p) => Math.round(p.revenue)) },
  { name: 'Beban', data: (trend.value?.points || []).map((p) => Math.round(p.expenses)) },
  { name: 'Laba Bersih', data: (trend.value?.points || []).map((p) => Math.round(p.net_profit)) },
])

const trendChartOptions = computed(() => ({
  colors: ['#2563eb', '#f59e0b', '#10b981'],
  chart: { fontFamily: 'Outfit, sans-serif', type: 'area', toolbar: { show: false } },
  dataLabels: { enabled: false },
  stroke: { width: 2, curve: 'smooth' },
  fill: {
    type: 'gradient',
    gradient: { shadeIntensity: 1, opacityFrom: 0.25, opacityTo: 0.02, stops: [0, 90, 100] },
  },
  legend: { position: 'top', horizontalAlign: 'left', fontSize: '11px' },
  xaxis: {
    categories: (trend.value?.points || []).map((p) => trendMonthLabel(p.month)),
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { fontSize: '10px' } },
  },
  yaxis: {
    labels: {
      style: { fontSize: '10px' },
      formatter: (v: number) =>
        Math.abs(v) >= 1_000_000
          ? `${(v / 1_000_000).toFixed(1)}jt`
          : Math.abs(v) >= 1_000
            ? `${(v / 1_000).toFixed(0)}rb`
            : String(Math.round(v)),
    },
  },
  grid: { borderColor: '#e5e7eb', strokeDashArray: 4 },
  tooltip: {
    theme: 'light',
    y: { formatter: (v: number) => formatCurrency(v) },
  },
}))

const deltaClass = (v: number) =>
  v > 0 ? 'text-emerald-600 dark:text-emerald-400' : v < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'

const deltaLabel = (v: number) => (v > 0 ? '+' : '') + formatNumber(v)

const pctLabel = (p: number | null) =>
  p === null ? '—' : `${p > 0 ? '+' : ''}${p.toFixed(1)}%`

// ------------------------------------------------------------
// Navigasi mobile: menu laporan -> halaman per laporan
// ------------------------------------------------------------
type MobileReport = 'income' | 'realized' | 'receivables' | 'trend' | 'equity' | 'position' | 'notes'

const mobileScreen = ref<'menu' | 'report'>('menu')
const mobileReport = ref<MobileReport>('income')

const mobileReports: Array<{ key: MobileReport; title: string; desc: string }> = [
  { key: 'income', title: 'Laba Rugi', desc: 'Pendapatan, beban & laba bersih periode' },
  { key: 'realized', title: 'Laba Terealisasi', desc: 'Laba akrual, terealisasi & kas masuk' },
  { key: 'receivables', title: 'Piutang', desc: 'Piutang awal, pembayaran & sisa akhir' },
  { key: 'trend', title: 'Tren Keuangan', desc: 'Perbandingan antar periode bulanan' },
  { key: 'equity', title: 'Perubahan Ekuitas', desc: 'Modal awal sampai modal akhir' },
  { key: 'position', title: 'Posisi Keuangan', desc: 'Aset, kewajiban & ekuitas' },
  { key: 'notes', title: 'Catatan Laporan', desc: 'Metode penyusunan & sumber data' },
]

const mobileReportTitle = computed(
  () => mobileReports.find((r) => r.key === mobileReport.value)?.title || 'Laporan'
)

const mobileSubtitle = computed(() => {
  if (mobileReport.value === 'income') return 'Pendapatan, beban & laba bersih'
  if (mobileReport.value === 'realized') return 'Laba akrual, terealisasi & kas'
  if (mobileReport.value === 'receivables') return 'Piutang awal, pembayaran & sisa akhir'
  if (mobileReport.value === 'trend') return 'Tren & perbandingan periode'
  if (mobileReport.value === 'equity') return 'Modal awal sampai modal akhir'
  if (mobileReport.value === 'position') return 'Aset, kewajiban & ekuitas'
  return 'Cara membaca laporan'
})

const openReport = (key: MobileReport) => {
  mobileReport.value = key
  mobileScreen.value = 'report'
  if (key === 'realized' && !realized.value && !realizedLoading.value) fetchRealized()
  if (key === 'receivables' && !receivables.value && !receivablesLoading.value) fetchReceivables()
  if (key === 'trend' && !trend.value && !trendLoading.value) fetchTrend()
}

const backToMenu = () => {
  mobileScreen.value = 'menu'
}

const amountClass = (value: number) =>
  value < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'

const endingUnclosed = computed(() => {
  const total = equity.value.ending_equity_accounts.reduce((sum, row) => sum + row.amount, 0)
  return Math.round((equity.value.ending_total - total) * 100) / 100
})

const equityBalanced = computed(
  () => Math.abs(equity.value.ending_total - position.value.total_equity) < 0.51
)

const tabNote = computed(() => {
  if (mobileReport.value === 'income') {
    return 'Dihitung dari jurnal umum. Harga pokok dan penyusutan hanya muncul bila dicatat lewat Jurnal Umum. Ketuk akun untuk melihat buku besar.'
  }
  if (mobileReport.value === 'realized') {
    return 'Akrual = laba dari penjualan yang terjadi di periode. Realisasi = bagian laba itu yang sudah dibayar pelanggan. Kas laba = laba dari pembayaran yang masuk selama periode, termasuk pelunasan periode sebelumnya.'
  }
  if (mobileReport.value === 'receivables') {
    return 'Piutang awal + penjualan kredit − pembayaran diterima − retur = sisa akhir. Rincian per pelanggan dikelompokkan menurut umur tagihan. Ketuk pelanggan untuk membuka invoice dan riwayat pembayarannya.'
  }
  if (mobileReport.value === 'trend') {
    return 'Tren 12 bulan terakhir dari jurnal posted (tanpa jurnal penutup). Pembanding periode = rentang sama panjang tepat sebelum periode terpilih.'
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
    // Pastikan laporan turunan tersedia agar ikut tercetak.
    if (!realized.value) {
      try {
        await fetchRealized()
      } catch {
        /* gagal memuat → tetap cetak laporan inti */
      }
    }
    if (!receivables.value) {
      try {
        await fetchReceivables()
      } catch {
        /* gagal memuat → tetap cetak laporan inti */
      }
    }
    if (!trend.value) {
      try {
        await fetchTrend()
      } catch {
        /* gagal memuat → tetap cetak laporan inti */
      }
    }
    const blob = generatePdfBlob(statements.value, {
      storeName: settingsStore.storeName,
      storeAddress: settingsStore.storeAddress,
      storePhone: settingsStore.storePhone,
      periodStart: periodStart.value,
      periodEnd: periodEnd.value,
      realized: realized.value,
      receivables: receivables.value,
      trend: trend.value,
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
