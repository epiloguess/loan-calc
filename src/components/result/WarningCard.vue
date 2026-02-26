<script setup lang="ts">
interface Props {
  message: string
}

defineProps<Props>()
</script>

<template>
  <div class="flex items-start gap-2.5 p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border-l-4 border-orange-500 text-sm text-orange-800">
    <span class="flex-shrink-0 text-base">⚠️</span>
    <span class="leading-relaxed">{{ message }}</span>
  </div>
</template>
