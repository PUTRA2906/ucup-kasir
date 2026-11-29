<template>
  <section class="space-y-2">
    <h2
      v-if="title"
      class="px-1"
      :class="
        strongTitle
          ? 'text-[13px] font-extrabold uppercase leading-[18px] tracking-[0.06em] text-slate-800 dark:text-slate-200'
          : 'text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400'
      "
    >
      {{ title }}
    </h2>

    <!-- Kartu bertumpuk (gaya halaman Keuangan) -->
    <div v-if="stacked" class="relative">
      <div class="flex flex-col">
        <slot />
      </div>

      <!-- Lengkungan selebar layar di bawah tiap grup (gaya mockup Keuangan) -->
      <div
        v-if="curve"
        aria-hidden="true"
        class="pointer-events-none absolute -bottom-4 -left-4 -right-4 h-[60px] text-gray-50 dark:text-gray-900"
        style="filter: drop-shadow(0 -4px 5px rgba(112, 125, 170, 0.22)); clip-path: inset(-12px 0 0 0)"
      >
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" class="h-full w-full">
          <path
            d="M0 16L22 16C36 16 37 28 50 28C63 28 64 16 78 16L100 16L100 60L0 60Z"
            fill="currentColor"
          />
          <path
            d="M0 16L22 16C36 16 37 28 50 28C63 28 64 16 78 16L100 16"
            fill="none"
            class="stroke-slate-300 dark:stroke-slate-700"
            stroke-width="1.5"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>

    <!-- Kartu daftar biasa -->
    <div
      v-else
      class="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-[0_8px_24px_rgba(112,125,170,0.16)] dark:divide-slate-700/60 dark:bg-slate-800 dark:shadow-none"
    >
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { provide } from 'vue'

const props = withDefaults(
  defineProps<{
    title?: string
    /** Baris bertumpuk dengan lengkung (gaya mockup Keuangan). */
    stacked?: boolean
    /** Lengkungan selebar layar di bawah grup kartu. */
    curve?: boolean
    /** Judul grup lebih tebal & gelap (gaya mockup Keuangan). */
    strongTitle?: boolean
  }>(),
  { title: '', stacked: false, curve: false, strongTitle: false }
)

provide('mobileListStacked', props.stacked)
provide('mobileListCurve', props.curve)
</script>
