<script setup lang="ts">
interface Props {
  label: string
  value?: string
  highlight?: boolean
  subText?: string
  variant?: 'default' | 'success' | 'warning' | 'info'
}

withDefaults(defineProps<Props>(), {
  highlight: false,
  variant: 'default',
})

const borderColors: Record<string, string> = {
  default: 'border-t-gray-200',
  success: 'border-t-accent-500',
  warning: 'border-t-amber-500',
  info: 'border-t-sky-500',
}
</script>

<template>
  <div
    class="rounded-xl border border-gray-100/80 border-t-2 bg-white/60 backdrop-blur-sm px-4 py-3.5"
    :class="borderColors[variant]"
  >
    <div class="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">{{ label }}</div>
    <div
      class="text-xl font-bold tabular-nums"
      :class="highlight ? 'bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent' : 'text-gray-900'"
    >
      <slot name="value">{{ value }}</slot>
    </div>
    <div v-if="subText" class="text-[11px] text-gray-400 mt-1">
      {{ subText }}
    </div>
  </div>
</template>
