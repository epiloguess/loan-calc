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
    class="rounded-lg border border-gray-200 border-t-2 bg-white px-4 py-3.5"
    :class="borderColors[variant]"
  >
    <div class="text-xs font-medium text-gray-500 mb-1">{{ label }}</div>
    <div
      class="text-xl font-bold tabular-nums"
      :class="highlight ? 'text-brand-700' : 'text-gray-900'"
    >
      <slot name="value">{{ value }}</slot>
    </div>
    <div v-if="subText" class="text-[11px] text-gray-400 mt-1">
      {{ subText }}
    </div>
  </div>
</template>
