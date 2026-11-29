<template>
  <header class="flex items-center gap-3 md:hidden">
    <!-- Tombol kembali bulat (gaya mockup) -->
    <button
      v-if="!hideBackButton"
      type="button"
      :aria-label="iconType === 'close' ? 'Tutup' : 'Kembali'"
      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-[0_2px_10px_rgba(112,125,170,0.22)] transition active:scale-95 dark:bg-slate-800 dark:text-slate-400 dark:shadow-none"
      @click="handleBack"
    >
      <svg
        class="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path :d="iconType === 'close' ? 'M6 18L18 6M6 6l12 12' : 'M15 6l-6 6 6 6'" />
      </svg>
    </button>

    <div class="min-w-0">
      <p v-if="subtitle" class="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {{ subtitle }}
      </p>
      <h1 class="truncate text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {{ title }}
      </h1>
    </div>

    <div v-if="$slots.badge" class="shrink-0">
      <slot name="badge" />
    </div>

    <div v-if="$slots.actions" class="ml-auto flex shrink-0 items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router'

interface Props {
  title: string
  subtitle?: string
  backTo?: string
  fallbackRoute?: string
  iconType?: 'arrow' | 'close'
  hideBackButton?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: '',
  backTo: '',
  fallbackRoute: '',
  iconType: 'arrow',
  hideBackButton: false,
})

const emit = defineEmits<{ (e: 'back'): void }>()

const router = useRouter()

function handleBack() {
  if (props.backTo) {
    router.push(props.backTo)
    return
  }

  emit('back')

  const hasBackListener = !!getCurrentInstance()?.vnode.props?.onBack
  if (hasBackListener) return

  if (window.history.length > 2) {
    router.back()
  } else if (props.fallbackRoute) {
    router.push(props.fallbackRoute)
  } else {
    const currentPath = router.currentRoute.value.path
    router.push(currentPath.split('/').slice(0, -1).join('/') || '/')
  }
}
</script>
