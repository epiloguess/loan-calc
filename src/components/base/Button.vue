<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
  loading: false,
})

const variantClasses = {
  primary: 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white hover:opacity-90',
  secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  outline: 'border-2 border-indigo-500 text-indigo-500 hover:bg-gradient-to-br hover:from-indigo-500 hover:to-purple-600 hover:text-white',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-base',
}
</script>

<template>
  <button
    :disabled="disabled || loading"
    class="rounded-xl font-medium transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed"
    :class="[variantClasses[variant], sizeClasses[size], props.class]"
  >
    <span v-if="loading" class="inline-block animate-spin mr-2">⟳</span>
    <slot />
  </button>
</template>
