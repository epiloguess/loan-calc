<script setup lang="ts">
interface Props {
  variant?: 'default' | 'primary' | 'success' | 'warning'
  padding?: 'sm' | 'md' | 'lg'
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
  primary: 'bg-gradient-to-br from-indigo-50 to-indigo-100',
  success: 'bg-gradient-to-br from-green-50 to-green-100',
  warning: 'bg-gradient-to-br from-orange-50 to-orange-100',
}

const paddingClasses = {
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-6',
}
</script>

<template>
  <div
    class="rounded-2xl"
    :class="[
      variantClasses[variant],
      paddingClasses[padding],
      { 'transition-transform hover:-translate-y-1': hoverable },
      props.class,
    ]"
  >
    <slot />
  </div>
</template>
