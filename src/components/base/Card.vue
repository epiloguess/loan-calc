<script setup lang="ts">
interface Props {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'info' | 'subtle'
  padding?: 'sm' | 'md' | 'lg' | 'none'
  hoverable?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  padding: 'md',
  hoverable: false,
})

const variantClasses = {
  default: 'bg-white',
  primary: 'bg-brand-50 border border-brand-100',
  success: 'bg-accent-50 border-l-[3px] border-l-accent-500',
  warning: 'bg-amber-50 border-l-[3px] border-l-amber-500',
  info: 'bg-sky-50 border-l-[3px] border-l-sky-500',
  subtle: 'bg-gray-50',
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}
</script>

<template>
  <div
    class="rounded-xl"
    :class="[
      variantClasses[variant],
      paddingClasses[padding],
      { 'transition-shadow hover:shadow-md': hoverable },
      props.class,
    ]"
  >
    <slot />
  </div>
</template>
