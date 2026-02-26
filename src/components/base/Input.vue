<script setup lang="ts">
interface Props {
  modelValue: number | string
  type?: string
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'number',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
}>()
</script>

<template>
  <input
    :type
    :value="modelValue"
    :min
    :max
    :step
    :placeholder
    :disabled
    class="px-2.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
    :class="props.class"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
