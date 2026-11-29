<template>
  <component
    :is="to ? RouterLink : 'button'"
    v-bind="to ? { to } : { type: 'button' }"
    :class="[baseClass, stacked ? stackedClass : plainClass, lastRowPad && 'last:!pb-[38px]']"
    @click="to ? undefined : $emit('click')"
  >
    <span
      class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
      :class="toneClass"
    >
      <svg
        class="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path :d="iconPath" />
      </svg>
    </span>

    <span class="min-w-0 flex-1">
      <span
        class="block text-sm font-bold"
        :class="danger ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'"
      >
        {{ label }}
      </span>
      <span v-if="description" class="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
        {{ description }}
      </span>
    </span>

    <span v-if="value" class="max-w-[7rem] shrink-0 truncate text-xs font-bold text-blue-600 dark:text-blue-400">
      {{ value }}
    </span>

    <slot name="trailing">
      <svg
        v-if="to || chevron"
        class="h-4 w-4 shrink-0 text-slate-400"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </slot>
  </component>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { RouterLink } from 'vue-router'

const props = withDefaults(
  defineProps<{
    label: string
    description?: string
    iconPath: string
    to?: string
    tone?: 'blue' | 'emerald' | 'amber' | 'violet' | 'rose'
    value?: string
    chevron?: boolean
    danger?: boolean
    stacked?: boolean
  }>(),
  {
    description: '',
    to: '',
    tone: 'blue',
    value: '',
    chevron: false,
    danger: false,
    stacked: undefined,
  }
)

defineEmits<{ (e: 'click'): void }>()

const injectedStacked = inject<boolean>('mobileListStacked', false)
const injectedCurve = inject<boolean>('mobileListCurve', false)
const stacked = computed(() => props.stacked ?? injectedStacked)
// Saat grup memakai lengkungan, baris terakhir butuh ruang ekstra di bawah
const lastRowPad = computed(() => injectedCurve && !props.stacked)

const toneClass = computed(() => {
  const map = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  }
  return map[props.tone]
})

const baseClass =
  'flex w-full items-center gap-3.5 p-3.5 text-left transition hover:bg-slate-50 active:bg-slate-100 dark:hover:bg-slate-700/40 dark:active:bg-slate-700/60'

const plainClass = ''

const stackedClass =
  'relative rounded-t-3xl border border-slate-100 bg-white px-3.5 pb-7 pt-3.5 shadow-[0_-4px_14px_rgba(112,125,170,0.18)] [&:not(:first-child)]:-mt-4 last:pb-3.5 hover:bg-slate-50 active:-translate-y-1 dark:border-slate-700/60 dark:bg-slate-800 dark:shadow-none dark:hover:bg-slate-700/60'
</script>
