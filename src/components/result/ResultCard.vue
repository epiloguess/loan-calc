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

const variantClasses = {
  default: 'bg-gradient-to-br from-gray-50 to-gray-100',
  success: 'bg-gradient-to-br from-green-50 to-green-100',
  warning: 'bg-gradient-to-br from-orange-50 to-orange-100',
  info: 'bg-gradient-to-br from-blue-50 to-blue-100',
}
</script>

<template>
  <div
    class="rounded-xl p-5 text-center transition-transform hover:-translate-y-1"
    :class="variantClasses[variant]"
  >
    <div class="text-sm text-gray-500 mb-2.5">{{ label }}</div>
    <div
      class="text-2xl font-bold"
      :class="highlight ? 'bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text text-transparent' : 'text-gray-900'"
    >
      <slot name="value">{{ value }}</slot>
    </div>
    <div v-if="subText" class="text-xs text-gray-400 mt-2">
      {{ subText }}
    </div>
  </div>
</template>
