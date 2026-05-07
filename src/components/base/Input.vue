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

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value
  if (props.type === 'number') {
    emit('update:modelValue', val === '' ? '' : Number(val))
  } else {
    emit('update:modelValue', val)
  }
}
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
    class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all disabled:bg-gray-50 disabled:text-gray-400"
    :class="props.class"
    @input="onInput"
  />
</template>
