<template>
  <div class="-mx-1 overflow-x-auto px-1 pb-1">
    <div class="flex min-w-max gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
      <router-link
        to="/shipping/deliveries"
        class="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="
          active === 'deliveries'
            ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        Surat Jalan
      </router-link>
      <router-link
        to="/shipping/pending-shipments"
        class="flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="
          active === 'pending'
            ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        Perlu Dikirim
        <span
          v-if="pendingCount > 0"
          class="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white"
        >
          {{ pendingCount > 99 ? '99+' : pendingCount }}
        </span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    active: 'deliveries' | 'pending'
    pendingCount?: number
  }>(),
  { pendingCount: 0 },
)
</script>
