<template>
  <div
    class="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
  >
    <!-- Garis warna di atas card (konvensi statistik card proyek) -->
    <div class="absolute inset-x-0 top-0 h-1" :class="tone.bar"></div>

    <div class="mb-1 flex items-start justify-between gap-2">
      <p class="text-[10px] font-bold uppercase tracking-wider" :class="tone.text">
        {{ label }}
      </p>
      <div
        v-if="iconPath"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
        :class="tone.tile"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="iconPath" />
        </svg>
      </div>
    </div>

    <p
      class="truncate text-lg font-black leading-none"
      :class="negative ? 'text-rose-600 dark:text-rose-400' : 'text-gray-900 dark:text-white'"
    >
      {{ value }}
    </p>

    <p v-if="hint" class="mt-1 truncate text-[9px] text-gray-500 dark:text-gray-400">
      {{ hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'slate'

const props = withDefaults(
  defineProps<{
    label: string
    value: string
    hint?: string
    tone?: Tone
    iconPath?: string
    negative?: boolean
  }>(),
  {
    hint: '',
    tone: 'blue',
    iconPath: '',
    negative: false,
  },
)

const TONES: Record<Tone, { bar: string; text: string; tile: string }> = {
  blue: {
    bar: 'bg-gradient-to-r from-blue-500 to-blue-600',
    text: 'text-blue-600 dark:text-blue-400',
    tile: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  },
  emerald: {
    bar: 'bg-gradient-to-r from-emerald-500 to-emerald-600',
    text: 'text-emerald-600 dark:text-emerald-400',
    tile: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    bar: 'bg-gradient-to-r from-amber-500 to-amber-600',
    text: 'text-amber-600 dark:text-amber-400',
    tile: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  violet: {
    bar: 'bg-gradient-to-r from-violet-500 to-violet-600',
    text: 'text-violet-600 dark:text-violet-400',
    tile: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  },
  rose: {
    bar: 'bg-gradient-to-r from-rose-500 to-rose-600',
    text: 'text-rose-600 dark:text-rose-400',
    tile: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  },
  slate: {
    bar: 'bg-gradient-to-r from-slate-400 to-slate-500',
    text: 'text-slate-600 dark:text-slate-300',
    tile: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  },
}

const tone = computed(() => TONES[props.tone])
</script>
