<template>
  <AdminLayout hide-bottom-nav>
    <PageBreadcrumb pageTitle="Transaksi Baru" class="hidden md:block" />

    <!-- Mobile Header -->
    <MobileScreenHeader title="Transaksi Baru" icon-type="close" :subtitle="settingsStore.storeName" fallback-route="/transactions">
      <template #actions>
        <button
          type="button"
          @click="resetForm"
          class="rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-600 transition active:scale-95 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
        >
          Reset
        </button>
      </template>
    </MobileScreenHeader>

    <form @submit.prevent="handleSubmit">
      <!-- Mobile Layout -->
      <div class="mt-4 space-y-3 pb-8 md:hidden">
        <!-- Tanggal transaksi -->
        <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <label class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tanggal transaksi</span>
            <button
              type="button"
              @click="showDatePicker = true"
              class="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <span class="flex min-w-0 items-center gap-2">
                <svg class="h-4 w-4 shrink-0 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span class="truncate">{{ formatDateDisplay(transactionDate) }}</span>
              </span>
              <svg class="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </label>
        </div>

        <!-- Customer -->
        <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Customer</h2>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="showCustomerPicker = true"
              class="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left transition active:scale-[0.99] focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
            >
              <span
                class="min-w-0 truncate"
                :class="selectedCustomer ? 'font-bold text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'"
              >
                {{ selectedCustomer ? selectedCustomer.name : 'Pilih customer' }}
              </span>
              <svg class="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M9 6l6 6-6 6" />
              </svg>
            </button>
            <button
              v-if="selectedCustomer"
              type="button"
              aria-label="Hapus customer"
              @click="selectedCustomerId = ''"
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition active:scale-95 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p class="rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">
            {{ customerInfoText }}
          </p>

          <p v-if="customersStore.customers.length === 0" class="text-[11px] text-warning-600 dark:text-warning-400">
            Belum ada customer.
            <button type="button" @click="router.push('/customers/add')" class="underline hover:no-underline">Tambah baru</button>
          </p>
        </div>

        <!-- Keranjang -->
        <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">
              Keranjang <span class="font-semibold text-slate-400 dark:text-slate-500">· {{ cartItems.length }} item</span>
            </h2>
            <button
              type="button"
              @click="showProductPicker = true"
              class="shrink-0 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-bold text-white transition active:scale-95 hover:bg-blue-500"
            >
              + Tambah Produk
            </button>
          </div>

          <p v-if="cartItems.length === 0" class="rounded-xl bg-slate-50 p-3 text-center text-[11px] text-slate-500 dark:bg-slate-700/40 dark:text-slate-400">
            Keranjang kosong. Ketuk Tambah Produk.
          </p>

          <div v-else class="divide-y divide-slate-100 dark:divide-slate-700">
            <div v-for="item in cartItems" :key="item.product_id" class="py-2">
              <div class="grid grid-cols-[minmax(0,1fr)_3.5rem_auto_auto_auto] items-center gap-1.5">
                <div class="min-w-0">
                  <span :title="item.name" class="block truncate text-[11px] font-bold leading-snug text-slate-900 dark:text-white">{{ item.name }}</span>
                  <span
                    class="mt-0.5 block truncate text-[9px]"
                    :class="item.quantity > item.stock ? 'font-bold text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'"
                  >
                    stok {{ item.stock }}<template v-if="item.quantity > item.stock">, kurang {{ item.quantity - item.stock }}</template>
                  </span>
                </div>

                <input
                  type="text"
                  inputmode="numeric"
                  aria-label="Harga satuan"
                  :value="formatNumber(item.price)"
                  @input="updatePrice(item, ($event.target as HTMLInputElement).value)"
                  class="w-full rounded-lg border border-slate-200 bg-slate-50 px-1 py-1.5 text-right text-[10px] font-bold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

                <div class="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    @click="decrementQuantity(item)"
                    class="flex h-7 w-5 items-center justify-center text-sm font-extrabold text-slate-600 transition active:bg-slate-200 dark:text-slate-300 dark:active:bg-slate-700"
                  >
                    −
                  </button>
                  <input
                    type="text"
                    inputmode="numeric"
                    autocomplete="off"
                    aria-label="Jumlah"
                    :value="getQtyDisplay(item)"
                    @input="updateQuantity(item, ($event.target as HTMLInputElement).value)"
                    @blur="validateQuantity(item)"
                    class="w-6 bg-transparent text-center text-[11px] font-bold text-slate-900 outline-none dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    @click="incrementQuantity(item)"
                    class="flex h-7 w-5 items-center justify-center text-sm font-extrabold text-slate-600 transition active:bg-slate-200 dark:text-slate-300 dark:active:bg-slate-700"
                  >
                    +
                  </button>
                </div>

                <span class="whitespace-nowrap text-right text-[10px] font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(item.subtotal) }}</span>

                <button
                  type="button"
                  aria-label="Hapus item"
                  @click="removeFromCart(item.product_id)"
                  class="flex h-7 w-6 shrink-0 items-center justify-center rounded-md text-rose-500 transition active:scale-95 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div v-if="item.priceLabel || item.priceOverridden" class="mt-1 flex items-center justify-end gap-1">
                <span
                  v-if="item.priceLabel"
                  class="inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-px text-[9px] font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                >{{ item.priceLabel }}</span>
                <button
                  v-if="item.priceOverridden"
                  type="button"
                  @click="resetItemPrice(item)"
                  class="text-[9px] font-medium text-brand-600 underline decoration-dotted underline-offset-2 dark:text-brand-400"
                  title="Kembalikan ke harga otomatis"
                >↺ reset harga</button>
              </div>
            </div>
          </div>

          <div
            v-if="cartItems.length > 0"
            class="flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-700"
          >
            <span class="font-semibold text-slate-500 dark:text-slate-400">Subtotal ({{ totalQty }} pcs)</span>
            <span class="text-sm font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(subtotal) }}</span>
          </div>

          <!-- Return Items -->
          <div v-if="returnItems.length > 0" class="space-y-2 rounded-xl border border-error-200 bg-error-50 p-3 dark:border-error-500/30 dark:bg-error-500/10">
            <div class="flex items-center justify-between">
              <h4 class="flex items-center gap-1.5 text-xs font-semibold text-error-700 dark:text-error-400">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Item Retur ({{ returnItems.length }})
              </h4>
              <button
                type="button"
                @click="returnItems = []"
                class="text-xs font-medium text-error-600 hover:text-error-700 dark:text-error-400"
              >
                Hapus
              </button>
            </div>
            <div
              v-for="item in returnItems"
              :key="`${item.transaction_id}_${item.product_id}`"
              class="flex items-center justify-between text-xs"
            >
              <span class="text-error-700 dark:text-error-300">
                {{ item.product_name }} × {{ item.quantity }}
                <span class="text-[10px] text-error-500 dark:text-error-400">({{ item.transaction_number }})</span>
              </span>
              <span class="font-medium text-error-600 dark:text-error-400">- {{ formatCurrency(item.subtotal) }}</span>
            </div>
          </div>

          <!-- Button Klaim Retur -->
          <button
            v-if="selectedCustomerId && returnItems.length === 0"
            type="button"
            @click="showReturnPicker = true"
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-error-400 bg-transparent py-2.5 text-xs font-bold text-error-600 transition active:scale-[0.99] hover:bg-error-50 dark:border-error-500/50 dark:text-error-400 dark:hover:bg-error-500/15"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
            Klaim Retur
          </button>
        </div>

        <!-- Ringkasan Pembayaran -->
        <div class="space-y-3 rounded-3xl bg-white p-4 text-xs shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:bg-slate-800 dark:shadow-none">
          <h2 class="text-xs font-extrabold text-slate-900 dark:text-white">Ringkasan Pembayaran</h2>

          <label class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Diskon (Rp, opsional)</span>
            <input
              :value="discountInput ? formatNumber(parseInt(discountInput)) : ''"
              @input="discountInput = ($event.target as HTMLInputElement).value.replace(/\D/g, '')"
              type="text"
              inputmode="numeric"
              placeholder="0"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>

          <label class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Ongkir (Rp, opsional)</span>
            <input
              :value="shippingInput ? formatNumber(parseInt(shippingInput)) : ''"
              @input="shippingInput = ($event.target as HTMLInputElement).value.replace(/\D/g, '')"
              type="text"
              inputmode="numeric"
              placeholder="0"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>

          <div>
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Status pembayaran</span>
            <div class="grid grid-cols-3 gap-2">
              <button
                type="button"
                @click="mobileStatus = 'lunas'"
                :class="[
                  'rounded-xl border py-2 text-center text-[11px] font-semibold transition active:scale-95',
                  mobileStatus === 'lunas'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                ]"
              >
                Lunas
              </button>
              <button
                type="button"
                @click="mobileStatus = 'tempo'"
                :class="[
                  'rounded-xl border py-2 text-center text-[11px] font-semibold transition active:scale-95',
                  mobileStatus === 'tempo'
                    ? 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                ]"
              >
                Tempo
              </button>
              <button
                type="button"
                @click="mobileStatus = 'dp'"
                :class="[
                  'rounded-xl border py-2 text-center text-[11px] font-semibold transition active:scale-95',
                  mobileStatus === 'dp'
                    ? 'border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                ]"
              >
                DP
              </button>
            </div>
          </div>

          <label v-if="mobileStatus === 'dp'" class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Jumlah DP (Rp)</span>
            <input
              v-model="mobileDpInput"
              type="text"
              inputmode="numeric"
              placeholder="Nominal DP dibayar sekarang"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </label>

          <div v-if="mobileStatus !== 'tempo'">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Metode pembayaran{{ mobileStatus === 'dp' ? ' DP' : '' }}
            </span>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                @click="mobileMethod = 'tunai'"
                :class="[
                  'rounded-xl border py-2 text-center text-[11px] font-semibold transition active:scale-95',
                  mobileMethod === 'tunai'
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                ]"
              >
                Cash
              </button>
              <button
                type="button"
                @click="mobileMethod = 'transfer'"
                :class="[
                  'rounded-xl border py-2 text-center text-[11px] font-semibold transition active:scale-95',
                  mobileMethod === 'transfer'
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                ]"
              >
                Transfer
              </button>
            </div>
          </div>

          <label v-if="mobileStatus !== 'tempo' && mobileMethod === 'tunai'" class="block">
            <span class="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Uang diterima (Rp, opsional)</span>
            <input
              v-model="mobileReceivedInput"
              type="text"
              inputmode="numeric"
              placeholder="0"
              class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <span
              v-if="mobileReceivedInput !== ''"
              class="mt-1 block text-[11px] font-semibold"
              :class="mobileChange >= 0 ? 'text-slate-600 dark:text-slate-300' : 'text-rose-600 dark:text-rose-400'"
            >
              {{ mobileChange >= 0 ? 'Kembalian' : 'Kurang' }}: {{ formatCurrency(Math.abs(mobileChange)) }}
            </span>
          </label>

          <div class="space-y-1 border-t border-slate-100 pt-3 text-[11px] dark:border-slate-700">
            <div class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Barang ({{ totalQty }} pcs)</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">{{ formatCurrency(subtotal) }}</span>
            </div>
            <div v-if="discount > 0" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Diskon</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">- {{ formatCurrency(discount) }}</span>
            </div>
            <div v-if="totalReturnAmount > 0" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Retur</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">- {{ formatCurrency(totalReturnAmount) }}</span>
            </div>
            <div v-if="shipping > 0" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Ongkir</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">+ {{ formatCurrency(shipping) }}</span>
            </div>
            <div v-if="taxResult.tax > 0" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>PPN {{ settingsStore.taxRate }}%{{ settingsStore.taxMode === 'inclusive' ? ' (termasuk)' : '' }}</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">{{ formatCurrency(taxResult.tax) }}</span>
            </div>
            <label
              v-if="!settingsStore.taxEnabled && settingsStore.taxRate > 0"
              class="flex cursor-pointer items-center gap-2 pt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              <input
                v-model="applyTax"
                type="checkbox"
                class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
              />
              Kenakan PPN {{ settingsStore.taxRate }}%
            </label>
            <div class="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-extrabold text-slate-900 dark:border-slate-700 dark:text-white">
              <span>Total</span>
              <span>{{ formatCurrency(netTotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Pembayaran</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">{{ mobilePaymentLabel }}</span>
            </div>
            <div v-if="mobileStatus === 'dp'" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>DP dibayar sekarang</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">{{ formatCurrency(mobilePaidNow) }}</span>
            </div>
            <div v-if="mobileDebt > 0" class="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Sisa piutang</span>
              <span class="font-bold text-amber-700 dark:text-amber-400">{{ formatCurrency(mobileDebt) }}</span>
            </div>
          </div>

          <p
            v-if="mobileWarnings.length > 0"
            class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            {{ mobileWarnings.join(' · ') }}
          </p>

          <label class="flex cursor-pointer items-center gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-700">
            <input
              v-model="isDelivered"
              type="checkbox"
              class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700"
            />
            <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Barang sudah dikirim</span>
          </label>

          <button
            type="submit"
            :disabled="isSubmitting || !selectedCustomerId || cartItems.length === 0 || mobileWarnings.length > 0"
            class="w-full rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white transition active:scale-95 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi' }}
          </button>
        </div>
      </div>

      <!-- Desktop Layout -->
      <div class="hidden space-y-6 md:block">
        <!-- 1. Data Customer (Kepala Dokumen) -->
        <ComponentCard title="Data Customer" desc="Pilih customer untuk transaksi ini">
          <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Nama Customer
              </label>
              <!-- Pilihan customer yang sudah dipilih -->
              <div v-if="selectedCustomer" class="flex items-center gap-3 rounded-lg border border-brand-500 bg-brand-50/50 p-3 dark:bg-brand-500/10">
                <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  {{ selectedCustomer.name.charAt(0).toUpperCase() }}
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-900 dark:text-white">{{ selectedCustomer.name }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                    <span v-if="selectedCustomer.store_name">{{ selectedCustomer.store_name }} · </span>
                    {{ selectedCustomer.kecamatan || '-' }}
                  </p>
                </div>
                <button
                  type="button"
                  @click="selectedCustomerId = ''"
                  class="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-error-600 dark:hover:bg-white/[0.03] dark:hover:text-error-500"
                  title="Hapus pilihan"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                @click="showCustomerPicker = true"
                class="h-11 w-full rounded-lg border border-dashed border-gray-300 bg-transparent px-4 py-2.5 text-left text-sm text-gray-500 hover:border-brand-400 hover:text-brand-600 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:text-gray-400 dark:hover:border-brand-500 dark:hover:text-brand-400"
              >
                <span v-if="!selectedCustomer">+ Pilih Customer dari Daftar</span>
                <span v-else>Ganti Customer</span>
              </button>

              <p v-if="!selectedCustomerId" class="mt-1.5 text-xs text-error-500 dark:text-error-400">
                Customer harus dipilih dari daftar yang tersedia
              </p>
              <p v-if="customersStore.customers.length === 0" class="mt-1.5 text-xs text-warning-600 dark:text-warning-400">
                Belum ada customer. <button type="button" @click="showCustomerPicker = false; router.push('/customers/add')" class="underline hover:no-underline">Tambah customer baru</button>
              </p>
            </div>

            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Tanggal Transaksi
              </label>
              <button
                type="button"
                @click="showDatePicker = true"
                class="flex h-11 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <span class="flex items-center gap-2">
                  <svg class="h-4 w-4 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {{ formatDateDisplay(transactionDate) }}
                </span>
                <svg class="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </ComponentCard>

        <!-- 2. Rincian Item (Dokumen Penjualan) -->
        <ComponentCard title="Rincian Item" :desc="`${cartItems.length} item dalam transaksi`">
          <div class="mb-4 flex items-center justify-between">
            <p v-if="cartItems.length === 0" class="hidden text-sm text-gray-500 dark:text-gray-400 md:block">
              Belum ada item, tambahkan produk di bawah ini.
            </p>
            <p v-else class="text-sm text-gray-500 dark:text-gray-400">
              Total item: {{ cartItems.length }}
            </p>
            <div class="flex items-center gap-2">
              <button
                v-if="selectedCustomerId"
                type="button"
                @click="showReturnPicker = true"
                class="inline-flex items-center gap-2 rounded-lg border border-error-500 bg-transparent px-4 py-2.5 text-sm font-medium text-error-600 hover:bg-error-50 focus:outline-hidden focus:ring-3 focus:ring-error-500/30 dark:text-error-400 dark:hover:bg-error-500/15"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Klaim Retur
              </button>
              <button
                type="button"
                @click="showProductPicker = true"
                class="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Tambah Produk
              </button>
            </div>
          </div>

          <!-- Table - Desktop -->
          <div v-if="cartItems.length > 0" class="overflow-x-auto">
            <table class="w-full min-w-[640px] text-left">
              <thead>
                <tr class="border-b border-gray-200 dark:border-gray-700">
                  <th class="w-12 px-4 py-3 text-xs font-medium text-gray-500 uppercase dark:text-gray-400">No</th>
                  <th class="px-4 py-3 text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Produk</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Jumlah</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Harga</th>
                  <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Subtotal</th>
                  <th class="w-12 px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, index) in cartItems"
                  :key="item.product_id"
                  class="border-b border-gray-100 dark:border-gray-800"
                >
                  <td class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{{ index + 1 }}</td>
                  <td class="px-4 py-3">
                    <p class="text-sm font-medium text-gray-900 dark:text-white">{{ item.name }}</p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">Stok: {{ item.stock }}</p>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-center">
                      <input
                        type="text"
                        inputmode="numeric"
                        autocomplete="off"
                        :value="getQtyDisplay(item)"
                        @input="updateQuantity(item, ($event.target as HTMLInputElement).value)"
                        @blur="() => validateQuantity(item)"
                        class="w-16 rounded-lg border border-gray-300 bg-transparent px-2 py-1.5 text-center text-sm text-gray-800 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-end gap-1">
                      <span class="text-xs text-gray-400 dark:text-gray-600">Rp</span>
                      <input
                        type="text"
                        inputmode="numeric"
                        :value="formatNumber(item.price)"
                        @input="updatePrice(item, ($event.target as HTMLInputElement).value)"
                        class="w-24 rounded-lg border border-gray-300 bg-transparent px-2 py-1.5 text-right text-sm text-gray-800 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                      <button
                        v-if="item.priceOverridden"
                        type="button"
                        @click="resetItemPrice(item)"
                        title="Kembalikan ke harga otomatis"
                        class="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800"
                      >
                        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                      </button>
                    </div>
                    <span v-if="item.priceLabel" class="mt-1 block rounded bg-brand-50 px-1.5 py-0.5 text-right text-[9px] font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">{{ item.priceLabel }}</span>
                  </td>
                  <td class="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">
                    {{ formatCurrency(item.subtotal) }}
                  </td>
                  <td class="px-4 py-3 text-right">
                    <button
                      type="button"
                      @click="removeFromCart(item.product_id)"
                      class="text-error-600 hover:text-error-500 dark:text-error-500"
                      title="Hapus"
                    >
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile: stacked items -->
          <div v-else-if="cartItems.length === 0" class="rounded-lg border border-dashed border-gray-300 py-8 text-center dark:border-gray-700">
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Keranjang masih kosong. Klik "Tambah Produk" untuk mulai.
            </p>
          </div>

          <!-- Return Items Summary -->
          <div v-if="returnItems.length > 0" class="mt-4 rounded-lg border border-error-200 bg-error-50 p-4 dark:border-error-500/30 dark:bg-error-500/10">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-semibold text-error-700 dark:text-error-400">
                <span class="inline-flex items-center gap-1.5">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  Item Retur ({{ returnItems.length }})
                </span>
              </h4>
              <button
                type="button"
                @click="returnItems = []"
                class="text-xs font-medium text-error-600 hover:text-error-700 dark:text-error-400 dark:hover:text-error-300"
              >
                Hapus Semua
              </button>
            </div>
            <div class="space-y-2">
              <div
                v-for="item in returnItems"
                :key="`${item.transaction_id}_${item.product_id}`"
                class="flex items-center justify-between text-sm"
              >
                <span class="text-error-700 dark:text-error-300">
                  {{ item.product_name }} × {{ item.quantity }}
                  <span class="text-xs text-error-500 dark:text-error-400">
                    ({{ item.transaction_number }})
                  </span>
                </span>
                <span class="font-medium text-error-600 dark:text-error-400">
                  - {{ formatCurrency(item.subtotal) }}
                </span>
              </div>
            </div>
          </div>
        </ComponentCard>

        <!-- 3. Ringkasan & Pembayaran -->
        <ComponentCard title="Ringkasan & Pembayaran">
          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <!-- Summary -->
            <div class="space-y-4">
              <div class="space-y-2 rounded-lg bg-gray-50 p-4 dark:bg-gray-900/50">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ formatCurrency(subtotal) }}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm text-gray-600 dark:text-gray-400">Diskon</span>
                  <div class="flex items-center gap-1">
                    <span class="text-xs text-gray-400 dark:text-gray-600">Rp</span>
                    <input
                      :value="discountInput ? formatNumber(parseInt(discountInput)) : ''"
                      @input="discountInput = ($event.target as HTMLInputElement).value.replace(/\D/g, '')"
                      type="text"
                      inputmode="numeric"
                      placeholder="0"
                      class="w-28 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-right text-sm text-gray-900 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm text-gray-600 dark:text-gray-400">Ongkir</span>
                  <div class="flex items-center gap-1">
                    <span class="text-xs text-gray-400 dark:text-gray-600">Rp</span>
                    <input
                      :value="shippingInput ? formatNumber(parseInt(shippingInput)) : ''"
                      @input="shippingInput = ($event.target as HTMLInputElement).value.replace(/\D/g, '')"
                      type="text"
                      inputmode="numeric"
                      placeholder="0"
                      class="w-28 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-right text-sm text-gray-900 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                <div v-if="totalReturnAmount > 0" class="flex justify-between text-sm">
                  <span class="text-error-600 dark:text-error-400">Potongan Retur</span>
                  <span class="font-medium text-error-600 dark:text-error-400">- {{ formatCurrency(totalReturnAmount) }}</span>
                </div>
                <div v-if="taxResult.tax > 0" class="flex justify-between text-sm">
                  <span class="text-gray-600 dark:text-gray-400">PPN {{ settingsStore.taxRate }}%{{ settingsStore.taxMode === 'inclusive' ? ' (termasuk)' : '' }}</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ formatCurrency(taxResult.tax) }}</span>
                </div>
                <label
                  v-if="!settingsStore.taxEnabled && settingsStore.taxRate > 0"
                  class="flex cursor-pointer items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                >
                  <input
                    v-model="applyTax"
                    type="checkbox"
                    class="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-2 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-700"
                  />
                  Kenakan PPN {{ settingsStore.taxRate }}%
                </label>
                <div class="flex justify-between border-t border-gray-200 pt-2 dark:border-gray-700">
                  <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Total Bersih</span>
                  <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(netTotal) }}</span>
                </div>
              </div>

            </div>

            <!-- Payment details -->
            <div class="space-y-4">
              <!-- Payment Button / Summary -->
              <div>
                <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Pembayaran
                </label>

                <!-- Belum ada pembayaran -->
                <div v-if="!payment" class="rounded-lg border border-dashed border-gray-300 p-4 text-center dark:border-gray-700">
                  <p class="mb-3 text-sm text-gray-500 dark:text-gray-400">
                    Belum ada pembayaran. Bisa dibayar lunas atau dicicil.
                  </p>
                  <button
                    type="button"
                    @click="showPaymentModal = true"
                    class="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Tambah Pembayaran
                  </button>
                </div>

                <!-- Pembayaran sudah dicatat -->
                <div v-else class="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                  <div class="flex items-center justify-between">
                    <div class="space-y-1">
                      <p class="text-sm font-semibold text-gray-900 dark:text-white">
                        {{ formatCurrency(payment.amount) }}
                      </p>
                      <p class="text-xs text-gray-500 dark:text-gray-400">
                        {{ formatPaymentMethod(payment.payment_method) }}
                        <span v-if="payment.notes"> · {{ payment.notes }}</span>
                      </p>
                    </div>
                    <div class="flex gap-2">
                      <button
                        type="button"
                        @click="showPaymentModal = true"
                        class="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.03]"
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        @click="payment = null"
                        class="rounded-lg border border-error-500 bg-transparent px-3 py-1.5 text-xs font-medium text-error-600 hover:bg-error-50 dark:text-error-500 dark:hover:bg-error-500/15"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <p v-if="payment.amount < total" class="mt-2 text-xs text-warning-600 dark:text-warning-500">
                    Pembayaran sebagian — sisa cicilan: {{ formatCurrency(total - payment.amount) }}
                  </p>
                  <p v-else-if="payment.amount > total" class="mt-2 text-xs text-success-600 dark:text-success-400">
                    Kembalian: {{ formatCurrency(payment.amount - total) }}
                  </p>
                </div>
              </div>

              <div>
                <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                  Catatan
                </label>
                <textarea
                  v-model="notes"
                  rows="3"
                  placeholder="Catatan transaksi (opsional)"
                  class="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                ></textarea>
              </div>

              <!-- Checkbox Barang Sudah Dikirim (Desktop) -->
              <div class="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                <label class="flex items-center gap-3 cursor-pointer">
                  <input
                    v-model="isDelivered"
                    type="checkbox"
                    class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
                  />
                  <div>
                    <span class="text-sm font-semibold text-gray-900 dark:text-white">
                      Barang Sudah Dikirim
                    </span>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                      Centang jika pesanan sudah dikirim/diserahkan ke customer
                    </p>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                :disabled="isSubmitting || !selectedCustomerId || cartItems.length === 0"
                class="w-full rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-600 focus:outline-hidden focus:ring-3 focus:ring-brand-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi' }}
              </button>
            </div>
          </div>
        </ComponentCard>
      </div>
    </form>

    <!-- Product Picker Modal -->
    <ProductPickerModal
      v-model="showProductPicker"
      :products="productsStore.products"
      :cart-quantities="cartQuantities"
      @add="handleAddProduct"
    />

    <!-- Payment Modal -->
    <PaymentModal
      v-model="showPaymentModal"
      :transaction-number="'Transaksi Baru'"
      :remaining="netTotal"
      @submit="handlePaymentSubmit"
    />

    <!-- Customer Picker Modal -->
    <CustomerPickerModal
      v-model="showCustomerPicker"
      :customers="customersStore.customers"
      :selected-id="selectedCustomerId"
      @update:selected-id="selectedCustomerId = $event"
    />

    <!-- Return Picker Modal -->
    <ReturnPickerModal
      v-model="showReturnPicker"
      :customer-id="selectedCustomerId"
      @confirm="handleReturnConfirm"
    />

    <!-- Date Picker Modal -->
    <DatePickerModal
      v-model="showDatePicker"
      :value="transactionDate"
      :max-date="maxDate"
      :show-time="false"
      @update:value="transactionDate = $event"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MobileScreenHeader from '@/components/mobile/MobileScreenHeader.vue'
import ComponentCard from '@/components/common/ComponentCard.vue'
import ProductPickerModal from '@/components/common/ProductPickerModal.vue'
import PaymentModal from '@/components/common/PaymentModal.vue'
import CustomerPickerModal from '@/components/common/CustomerPickerModal.vue'
import ReturnPickerModal from '@/components/common/ReturnPickerModal.vue'
import DatePickerModal from '@/components/common/DatePickerModal.vue'
import { useProductsStore } from '@/stores/products'
import { useCustomersStore } from '@/stores/customers'
import { useTransactionsStore } from '@/stores/transactions'
import { useStoreSettingsStore } from '@/stores/storeSettings'
import { useReturnsStore } from '@/stores/returns'
import { usePriceMatrixStore, type PriceSource } from '@/stores/priceMatrix'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'
import { useSalesTax } from '@/composables/useSalesTax'

const router = useRouter()
const route = useRoute()
const productsStore = useProductsStore()
const customersStore = useCustomersStore()
const transactionsStore = useTransactionsStore()
const settingsStore = useStoreSettingsStore()
const returnsStore = useReturnsStore()
const priceMatrixStore = usePriceMatrixStore()
const toast = useToast()
const { confirm } = useConfirm()
const { computeSalesTax } = useSalesTax()

const selectedCustomerId = ref((route.query.customer as string) || '')
const discountInput = ref('')
const shippingInput = ref('')
const applyTax = ref(false)
const notes = ref('')
const isSubmitting = ref(false)
const isDelivered = ref(false) // Checkbox barang sudah dikirim
const showProductPicker = ref(false)
const showPaymentModal = ref(false)
const showCustomerPicker = ref(false)
const showReturnPicker = ref(false)
const showDatePicker = ref(false)

// Format date value dari Date (YYYY-MM-DD) - date only, tanpa time
const formatDateTimeLocal = (date: Date) => {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// P2 FIX: Computed property untuk max date (today) - mencegah pilih tanggal masa depan
const maxDate = computed(() => formatDateTimeLocal(new Date()))

// Tampilan tanggal custom (id-ID) dari nilai datetime-local
const formatDateDisplay = (value: string) => {
  const d = new Date(value)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const transactionDate = ref(formatDateTimeLocal(new Date()))

const selectedCustomer = computed(() =>
  customersStore.customers.find((c) => c.id === selectedCustomerId.value) || null
)

interface ReturnSelection {
  transaction_id: string
  transaction_number: string
  product_id: string
  product_name: string
  price: number
  quantity: number
  subtotal: number
}

const returnItems = ref<ReturnSelection[]>([])

const totalReturnAmount = computed(() =>
  returnItems.value.reduce((sum, item) => sum + item.subtotal, 0)
)

const shipping = computed(() => parseInt(shippingInput.value.replace(/\D/g, '')) || 0)

// PPN aktif bila setting global menyalakan PPN, atau kasir mengaktifkan
// toggle per-transaksi (hanya tersedia saat global nonaktif).
const taxActive = computed(
  () => (settingsStore.taxEnabled || applyTax.value) && settingsStore.taxRate > 0
)

const taxResult = computed(() =>
  computeSalesTax({
    gross: subtotal.value,
    discount: discount.value,
    returnAmount: totalReturnAmount.value,
    shipping: shipping.value,
    enabled: taxActive.value,
    rate: settingsStore.taxRate,
    mode: settingsStore.taxMode,
    base: settingsStore.taxBase,
  })
)

// Total yang harus dibayar (termasuk PPN) — dipakai semua alur pembayaran.
const netTotal = computed(() => taxResult.value.total)

interface Payment {
  amount: number
  payment_method: string
  notes?: string
}

const payment = ref<Payment | null>(null)

// ============================================================
// Mobile POS (layout baru) — status & metode pembayaran
// ============================================================
type MobileStatus = 'lunas' | 'tempo' | 'dp'
const mobileStatus = ref<MobileStatus>('lunas')
const mobileMethod = ref<'tunai' | 'transfer'>('tunai')
const mobileDpInput = ref('')
const mobileReceivedInput = ref('')
const customerDebt = ref(0)

const isMobileViewport = () =>
  typeof window !== 'undefined' && !window.matchMedia('(min-width: 768px)').matches

const totalQty = computed(() =>
  cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
)

const mobileDp = computed(() => parseInt(mobileDpInput.value.replace(/\D/g, '')) || 0)

const mobilePaidNow = computed(() => {
  if (mobileStatus.value === 'lunas') return netTotal.value
  if (mobileStatus.value === 'dp') return Math.min(mobileDp.value, netTotal.value)
  return 0
})

const mobileDebt = computed(() => Math.max(netTotal.value - mobilePaidNow.value, 0))
const mobileReceived = computed(
  () => parseInt(mobileReceivedInput.value.replace(/\D/g, '')) || 0
)
const mobileChange = computed(() => mobileReceived.value - mobilePaidNow.value)
const mobileMethodLabel = computed(() =>
  mobileMethod.value === 'transfer' ? 'Transfer' : 'Tunai'
)

const mobilePaymentLabel = computed(() => {
  if (mobileStatus.value === 'tempo') return 'Tempo'
  if (mobileStatus.value === 'dp') return `DP (${mobileMethodLabel.value})`
  return mobileMethodLabel.value
})

const effectiveCreditLimit = computed(() => {
  const own = selectedCustomer.value?.credit_limit || 0
  return own || settingsStore.settings.default_credit_limit || 0
})

const mobileWarnings = computed<string[]>(() => {
  const out: string[] = []
  cartItems.forEach((item) => {
    if (item.quantity > item.stock) out.push(`Stok ${item.name} hanya ${item.stock}`)
  })
  if (discount.value > subtotal.value) out.push('Diskon melebihi total barang')
  if (mobileStatus.value === 'dp') {
    if (mobileDp.value <= 0) out.push('Isi jumlah DP')
    else if (mobileDp.value >= netTotal.value) {
      out.push('DP harus lebih kecil dari total (pilih Lunas bila dibayar penuh)')
    }
  }
  if (
    mobileStatus.value === 'lunas' &&
    mobileMethod.value === 'tunai' &&
    mobileReceivedInput.value !== '' &&
    mobileReceived.value < mobilePaidNow.value
  ) {
    out.push('Uang diterima kurang dari yang harus dibayar')
  }
  if (mobileDebt.value > 0 && selectedCustomer.value) {
    const limit = effectiveCreditLimit.value
    if (limit > 0 && customerDebt.value + mobileDebt.value > limit) {
      out.push('Melebihi limit kredit customer')
    }
  }
  return out
})

const customerInfoText = computed(() => {
  if (!selectedCustomer.value) return 'Pilih customer untuk melihat piutang & limit kredit.'
  const debt = formatCurrency(customerDebt.value)
  const limit = effectiveCreditLimit.value
  return limit > 0
    ? `Piutang tempo ${debt} · sisa limit ${formatCurrency(Math.max(0, limit - customerDebt.value))}`
    : `Piutang tempo ${debt} · tanpa limit kredit`
})

const refreshCustomerDebt = async (customerId: string) => {
  if (!customerId) {
    customerDebt.value = 0
    return
  }
  try {
    const txs = await transactionsStore.getTransactionsByCustomer(customerId)
    customerDebt.value = txs
      .filter((t) => t.status !== 'batal')
      .reduce((sum, t) => sum + (t.remaining_amount || 0), 0)
  } catch (error) {
    console.warn('Gagal memuat piutang customer:', error)
    customerDebt.value = 0
  }
}

watch(selectedCustomerId, (id) => {
  refreshCustomerDebt(id)
})

/** Nilai pembayaran efektif: layout mobile vs modal desktop. */
const resolveEffectivePayment = () => {
  if (!isMobileViewport()) {
    return {
      amount: payment.value?.amount || 0,
      payment_method: payment.value?.payment_method || 'tunai',
    }
  }
  return {
    amount: mobilePaidNow.value,
    payment_method: mobileStatus.value === 'tempo' ? 'tempo' : mobileMethod.value,
  }
}

interface CartItem {
  product_id: string
  name: string
  price: number
  stock: number
  quantity: number
  subtotal: number
  /** harga normal produk (price_sell) — fallback matriks */
  normalPrice: number
  /** true bila kasir mengedit harga manual — tidak akan di-re-resolve */
  priceOverridden: boolean
  priceSource: PriceSource
  /** label kecil indikator sumber harga ("Harga khusus", "Tier: Grosir", …) */
  priceLabel: string | null
}

const cartItems = reactive<CartItem[]>([])

const subtotal = computed(() =>
  cartItems.reduce((sum, item) => sum + item.subtotal, 0)
)

/** Peta product_id → quantity untuk menandai produk yang sudah ada di keranjang di ProductPickerModal. */
const cartQuantities = computed<Record<string, number>>(() =>
  cartItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.product_id] = (acc[item.product_id] || 0) + item.quantity
    return acc
  }, {})
)

const discount = computed(() => {
  return parseInt(discountInput.value.replace(/\D/g, '')) || 0
})

// Dipakai teks ringkasan pembayaran desktop (sisa / kembalian).
const total = computed(() => netTotal.value)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value || 0)

const formatNumber = (value: number) =>
  (value || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')

const parseNumber = (value: string) => parseInt(value.replace(/\D/g, '')) || 0

const updatePrice = (item: CartItem, rawValue: string) => {
  item.price = parseNumber(rawValue)
  item.priceOverridden = true
  item.subtotal = item.price * item.quantity
}

// ============================================================
// Integrasi price matrix — resolusi harga otomatis (harga customer
// → harga grup → tier kuantitas → harga normal). Edit manual kasir
// ditandai dan tidak pernah ditimpa ulang.
// ============================================================
const applyMatrixPrice = (item: CartItem) => {
  if (item.priceOverridden) return
  const r = priceMatrixStore.resolvePrice(
    item.product_id,
    item.quantity,
    selectedCustomerId.value,
    item.normalPrice
  )
  item.price = r.price
  item.priceSource = r.source
  item.priceLabel =
    r.source === 'custom' ? 'Harga khusus'
    : r.source === 'group' ? 'Harga grup'
    : r.source === 'tier' ? `Tier: ${r.tier_name || 'harga jumlah'}`
    : null
}

const repriceAllItems = () => {
  cartItems.forEach((item) => {
    applyMatrixPrice(item)
    item.subtotal = item.price * item.quantity
  })
}

const resetItemPrice = (item: CartItem) => {
  item.priceOverridden = false
  applyMatrixPrice(item)
  item.subtotal = item.price * item.quantity
}

// Ganti customer → semua item non-override ikut harga customer baru
watch(selectedCustomerId, (newId, oldId) => {
  if (oldId && cartItems.length > 0) {
    const overriddenCount = cartItems.filter(i => i.priceOverridden).length
    repriceAllItems()
    if (overriddenCount > 0) {
      toast.info('Customer Diganti', `${overriddenCount} item tetap pakai harga manual override`)
    } else if (cartItems.length > 0) {
      toast.success('Harga Diperbarui', 'Harga item disesuaikan dengan customer baru')
    }
  } else {
    repriceAllItems()
  }
})

// P1 FIX: Warning jika diskon berlebihan (> 50% subtotal atau > subtotal)
let discountWarningTimeout: ReturnType<typeof setTimeout> | null = null
watch(discount, (newDiscount) => {
  if (discountWarningTimeout) clearTimeout(discountWarningTimeout)
  
  if (newDiscount > 0 && subtotal.value > 0) {
    const discountPercent = (newDiscount / subtotal.value) * 100
    
    // Debounce 800ms untuk tidak spam toast saat user mengetik
    discountWarningTimeout = setTimeout(() => {
      if (newDiscount > subtotal.value) {
        toast.warning(
          'Diskon Melebihi Subtotal', 
          `Diskon Rp ${formatNumber(newDiscount)} > Subtotal Rp ${formatNumber(subtotal.value)}`
        )
      } else if (discountPercent > 50) {
        toast.warning(
          'Diskon Besar', 
          `Diskon ${discountPercent.toFixed(0)}% dari subtotal. Pastikan sudah benar.`
        )
      }
    }, 800)
  }
})

const resetForm = async () => {
  if (await confirm('Reset data transaksi ini?')) {
    selectedCustomerId.value = ''
    cartItems.splice(0, cartItems.length)
    discountInput.value = ''
    notes.value = ''
    payment.value = null
    returnItems.value = []
    mobileStatus.value = 'lunas'
    mobileMethod.value = 'tunai'
    mobileDpInput.value = ''
    mobileReceivedInput.value = ''
    isDelivered.value = false // Reset checkbox
    transactionDate.value = formatDateTimeLocal(new Date())
  }
}

const formatPaymentMethod = (value: string) => {
  const methods: Record<string, string> = {
    tunai: 'Tunai',
    transfer: 'Transfer',
    qris: 'QRIS',
  }
  return methods[value] || value
}

const handlePaymentSubmit = (payload: {
  amount: number
  payment_method: string
  notes?: string
}) => {
  payment.value = { ...payload }
  toast.success('Berhasil!', 'Pembayaran dicatat')
  showPaymentModal.value = false
}

const handleReturnConfirm = (items: ReturnSelection[]) => {
  returnItems.value = items
  showReturnPicker.value = false
  if (items.length > 0) {
    toast.success('Retur Dipilih', `${items.length} item akan diretur (-${formatCurrency(totalReturnAmount.value)})`)
  }
}

// ============================================================
// Quantity handlers — pakai draft non-reaktif agar di Android
// WebView input tidak ter-override Vue re-render saat user
// mengetik multi-digit.
// ============================================================
const quantityDrafts = new Map<CartItem, string>()

const getQtyDisplay = (item: CartItem) => quantityDrafts.get(item) ?? item.quantity

const decrementQuantity = (item: CartItem) => {
  quantityDrafts.delete(item)
  item.quantity = Math.max(1, item.quantity - 1)
  applyMatrixPrice(item)
  item.subtotal = item.quantity * item.price
}

const incrementQuantity = (item: CartItem) => {
  quantityDrafts.delete(item)
  item.quantity = Math.min(item.stock, item.quantity + 1)
  applyMatrixPrice(item)
  item.subtotal = item.quantity * item.price
}

const updateQuantity = (item: CartItem, value: string) => {
  // Simpan draft mentah — jangan update item.quantity dulu
  if (value === '') {
    quantityDrafts.set(item, '')
    return
  }
  const filtered = value.replace(/\D/g, '')
  if (filtered === '') return
  quantityDrafts.set(item, filtered)
}

const validateQuantity = (item: CartItem) => {
  const draft = quantityDrafts.get(item)
  if (draft !== undefined) {
    quantityDrafts.delete(item)
    const parsed = parseInt(draft)
    if (!isNaN(parsed) && parsed > 0) {
      item.quantity = Math.min(parsed, item.stock)
    } else {
      item.quantity = 1
    }
  }
  // Ensure quantity is valid
  if (!item.quantity || item.quantity < 1) {
    item.quantity = 1
  } else if (item.quantity > item.stock) {
    item.quantity = item.stock
    toast.warning('Perhatian', `Stok maksimal: ${item.stock}`)
  }
  applyMatrixPrice(item)
  item.subtotal = item.quantity * item.price
}

const handleAddProduct = ({ products, quantity }: { products: any[]; quantity: number }) => {
  let addedCount = 0
  products.forEach((product) => {
    const existing = cartItems.find((item) => item.product_id === product.id)
    if (existing) {
      const newQty = Math.min(existing.quantity + quantity, existing.stock)
      existing.quantity = newQty
      applyMatrixPrice(existing)
      existing.subtotal = newQty * existing.price
    } else {
      const newItem: CartItem = {
        product_id: product.id,
        name: product.name,
        price: product.price_sell,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
        subtotal: 0,
        normalPrice: product.price_sell,
        priceOverridden: false,
        priceSource: 'default',
        priceLabel: null,
      }
      applyMatrixPrice(newItem)
      newItem.subtotal = newItem.price * newItem.quantity
      cartItems.push(newItem)
    }
    addedCount += 1
  })
  toast.success('Ditambahkan', `${addedCount} produk masuk keranjang`)
}

const removeFromCart = (productId: string) => {
  const index = cartItems.findIndex((i) => i.product_id === productId)
  if (index !== -1) cartItems.splice(index, 1)
}

const handleSubmit = async () => {
  if (isSubmitting.value) return

  if (!selectedCustomerId.value) {
    toast.error('Gagal!', 'Customer harus dipilih dari daftar yang tersedia')
    return
  }

  if (cartItems.length === 0) {
    toast.error('Gagal!', 'Belum ada produk di keranjang')
    return
  }

  // P2 FIX: Validasi tanggal transaksi tidak boleh masa depan
  // Bandingkan sebagai string YYYY-MM-DD — hindari bug timezone:
  // `new Date('YYYY-MM-DD')` di-parse sebagai UTC midnight, bukan tengah malam lokal,
  // sehingga transaksi "hari ini" bisa salah ditolak sebelum jam 07:00 WIB.
  const todayStr = formatDateTimeLocal(new Date())
  if (transactionDate.value > todayStr) {
    toast.error('Gagal!', 'Tanggal transaksi tidak boleh di masa depan. Maksimal hari ini.')
    return
  }

  // CRITICAL FIX: Validasi semua quantity sebelum submit
  // Pastikan semua draft quantity ter-commit ke item.quantity
  cartItems.forEach(item => validateQuantity(item))

  // Cek apakah ada item dengan quantity invalid (0 atau negatif)
  const invalidItems = cartItems.filter(item => !item.quantity || item.quantity <= 0)
  if (invalidItems.length > 0) {
    toast.error('Gagal!', 'Ada item dengan jumlah tidak valid. Pastikan semua quantity > 0')
    return
  }

  // Cek apakah ada item dengan quantity melebihi stok
  const overStockItems = cartItems.filter(item => item.quantity > item.stock)
  if (overStockItems.length > 0) {
    const itemNames = overStockItems.map(item => `${item.name} (stok: ${item.stock})`).join(', ')
    toast.error('Gagal!', `Quantity melebihi stok untuk: ${itemNames}`)
    return
  }

  // Mobile POS: status/metode/DP/uang diterima dari layout mobile
  if (isMobileViewport() && mobileWarnings.value.length > 0) {
    toast.error('Gagal!', mobileWarnings.value[0])
    return
  }

  const effectivePayment = resolveEffectivePayment()

  // P1 FIX: Validasi limit kredit di frontend (jika ada sisa pembayaran)
  const remaining = Math.max(netTotal.value - (effectivePayment.amount || 0), 0)
  if (selectedCustomer.value && remaining > 0) {
    try {
      // Ambil total hutang customer saat ini
      const customerTransactions = await transactionsStore.getTransactionsByCustomer(selectedCustomer.value.id)
      const currentDebt = customerTransactions
        .filter(t => t.status !== 'batal')
        .reduce((sum, t) => sum + (t.remaining_amount || 0), 0)

      // Tentukan limit kredit efektif
      const creditLimit = selectedCustomer.value.credit_limit || 0

      // Jika limit customer = 0, cek default dari settings (asumsi ada di localStorage atau fetch)
      // Untuk sementara kita skip default settings check, langsung 0 = unlimited

      // Validasi limit (jika > 0 berarti ada batasan)
      if (creditLimit > 0) {
        const totalDebtAfter = currentDebt + remaining

        if (totalDebtAfter > creditLimit) {
          toast.error(
            'Limit Kredit Terlampaui',
            `Hutang saat ini: Rp ${currentDebt.toLocaleString('id-ID')}, ` +
            `Sisa transaksi ini: Rp ${remaining.toLocaleString('id-ID')}, ` +
            `Limit: Rp ${creditLimit.toLocaleString('id-ID')}`
          )
          return
        }

        // Warning jika mendekati limit (> 80%)
        const usagePercent = (totalDebtAfter / creditLimit) * 100
        if (usagePercent > 80 && usagePercent <= 100) {
          toast.warning(
            'Mendekati Limit',
            `Penggunaan kredit: ${usagePercent.toFixed(0)}% dari limit`
          )
        }
      }
    } catch (error) {
      console.warn('Gagal validasi limit kredit:', error)
      // Lanjut saja, jangan blokir transaksi jika gagal fetch
    }
  }

  isSubmitting.value = true
  try {
    const selectedCustomer = customersStore.customers.find(
      (c) => c.id === selectedCustomerId.value
    )

    // Debug: Log nilai checkbox dan status yang akan dikirim
    console.log('🔍 Debug Create Transaction:')
    console.log('- isDelivered checkbox:', isDelivered.value)
    console.log('- transaction_status akan di-set:', isDelivered.value ? 'selesai' : 'disiapkan')

    const transactionId = await transactionsStore.createTransaction({
      customer_id: selectedCustomer?.id || undefined,
      customer_name: selectedCustomer?.name,
      payment_method: effectivePayment.payment_method,
      paid_amount: effectivePayment.amount,
      discount: discount.value,
      return_amount: totalReturnAmount.value,
      shipping_cost: shipping.value,
      apply_tax: taxActive.value,
      notes: notes.value.trim() || undefined,
      transaction_status: isDelivered.value ? 'selesai' : 'disiapkan', // Set status berdasarkan checkbox
      transaction_date: (() => {
        const today = formatDateTimeLocal(new Date())
        // Jika user memilih hari ini, pakai timestamp aktual (bukan midnight UTC)
        // supaya transaksi baru muncul paling atas saat diurutkan by created_at DESC
        if (transactionDate.value === today) return new Date().toISOString()
        // Tanggal historis: gunakan tengah hari (12:00 lokal) agar tidak kena shift timezone
        return new Date(transactionDate.value + 'T12:00:00').toISOString()
      })(),
      items: cartItems.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      })),
    })

    // Process returns if any
    if (returnItems.value.length > 0) {
      // Group returns by transaction_id
      const returnsByTx = new Map<string, { product_id: string; quantity: number }[]>()
      returnItems.value.forEach((item) => {
        if (!returnsByTx.has(item.transaction_id)) {
          returnsByTx.set(item.transaction_id, [])
        }
        returnsByTx.get(item.transaction_id)!.push({
          product_id: item.product_id,
          quantity: item.quantity,
        })
      })

      // Create returns for each transaction
      for (const [txId, items] of returnsByTx) {
        await returnsStore.createReturn(txId, items, `Retur gabungan dengan transaksi baru`)
      }
    }

    toast.success('Berhasil!', 'Transaksi berhasil disimpan')
    router.replace(`/transactions/${transactionId}`)
  } catch (error: any) {
    console.error('Error creating transaction:', error)
    toast.error('Gagal!', error.message || 'Gagal menyimpan transaksi')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      productsStore.fetchProducts(),
      customersStore.fetchCustomers(),
    ])
  } catch (error) {
    console.error('Error loading data:', error)
    toast.error('Gagal!', 'Gagal memuat data produk/customer')
  }
  // Pengaturan toko: untuk limit kredit default & info customer
  if (!settingsStore.loaded) await settingsStore.fetchSettings()
  // Matriks harga: muat tanpa memblokir — fallback price_sell bila gagal
  await priceMatrixStore.load()
  if (priceMatrixStore.loaded && cartItems.length) repriceAllItems()
  // Piutang customer awal (dari query ?customer=)
  if (selectedCustomerId.value) await refreshCustomerDebt(selectedCustomerId.value)
})
</script>
