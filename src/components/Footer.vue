<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const currentYear = computed(() => new Date().getFullYear())
</script>

<template>
  <footer class="border-t border-gray-200 pt-4 mt-6">
    <div class="flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-gray-500">
      <div class="flex flex-wrap justify-center sm:justify-start gap-4">
        <a href="/about" class="hover:text-purple-600 transition-colors">{{ t('footer.about') }}</a>
        <a href="/privacy" class="hover:text-purple-600 transition-colors">{{ t('footer.privacy') }}</a>
        <a href="/terms" class="hover:text-purple-600 transition-colors">{{ t('footer.terms') }}</a>
      </div>
      <div class="text-center sm:text-right">
        <p>&copy; {{ currentYear }} loan.jokerscript.com. {{ t('footer.rights') }}</p>
        <p class="text-xs mt-1">{{ t('footer.disclaimer') }}</p>
      </div>
    </div>
  </footer>
</template>
