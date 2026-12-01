<template>
  <div class="-mx-1 overflow-x-auto px-1 pb-1 md:hidden">
    <div class="flex min-w-max gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
      <router-link
        to="/hr/employees"
        class="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="
          active === 'employees'
            ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        Karyawan
      </router-link>
      <router-link
        to="/hr/loans"
        class="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="
          active === 'loans'
            ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        Kasbon
      </router-link>
      <router-link
        to="/hr/payroll"
        class="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95"
        :class="
          active === 'payroll'
            ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
            : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        Payroll
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  active: 'employees' | 'loans' | 'payroll'
}>()
</script>
