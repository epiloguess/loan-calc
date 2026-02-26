<script setup lang="ts">
interface Props {
  modelValue: number | string
  label: string
  type?: string
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  hint?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'number',
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
}>()

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  const value = target.value
  // 当 type 为 number 时，将值转换为数字
  if (props.type === 'number') {
    emit('update:modelValue', value === '' ? 0 : Number(value))
  } else {
    emit('update:modelValue', value)
  }
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label class="text-sm text-gray-500 font-medium">{{ label }}</label>
    <input
      :type
      :value="modelValue"
      :min
      :max
      :step
      :placeholder
      :disabled
      class="px-2.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
      @input="handleInput"
    />
    <span v-if="hint" class="text-xs text-gray-400">{{ hint }}</span>
  </div>
</template>
