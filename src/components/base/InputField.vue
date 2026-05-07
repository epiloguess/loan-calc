<script setup lang="ts">
import Input from './Input.vue'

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
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label class="text-sm text-gray-500 font-medium">{{ label }}</label>
    <Input
      :type
      :model-value="modelValue"
      :min
      :max
      :step
      :placeholder
      :disabled
      @update:model-value="emit('update:modelValue', $event)"
    />
    <span v-if="hint" class="text-xs text-gray-400">{{ hint }}</span>
  </div>
</template>
