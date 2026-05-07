<script setup lang="ts">
import { ref, onMounted, onUnmounted, onErrorCaptured } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const hasError = ref(false)
const errorMessage = ref('')

onErrorCaptured((err) => {
  hasError.value = true
  errorMessage.value = err instanceof Error ? err.message : 'Unknown error'
  console.error('App error:', err)
  return false
})

function handleUnhandledRejection(event: PromiseRejectionEvent) {
  console.error('Unhandled promise rejection:', event.reason)
}

onMounted(() => {
  window.addEventListener('unhandledrejection', handleUnhandledRejection)
})

onUnmounted(() => {
  window.removeEventListener('unhandledrejection', handleUnhandledRejection)
})

function reload() {
  window.location.reload()
}
</script>

<template>
  <div v-if="hasError" class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-800 via-purple-900 to-slate-800 p-6">
    <div class="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-xl">
      <div class="text-5xl mb-4">⚠️</div>
      <h1 class="text-xl font-bold text-gray-900 mb-3">{{ t('error.title') }}</h1>
      <p class="text-gray-600 mb-4">{{ t('error.message') }}</p>
      <p class="text-sm text-gray-500 mb-6 font-mono bg-gray-50 p-3 rounded">{{ errorMessage }}</p>
      <button 
        @click="reload"
        class="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
      >
        {{ t('error.reload') }}
      </button>
    </div>
  </div>
  <slot v-else />
</template>
