<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()

const languages = {
  zh: '中文',
  en: 'English',
}

// 从 URL 初始化语言
onMounted(() => {
  const path = window.location.pathname
  const pathParts = path.split('/').filter(Boolean)
  const urlLocale = (pathParts[0] === 'zh' || pathParts[0] === 'en') ? pathParts[0] : 'zh'
  locale.value = urlLocale
})

// 直接跳转到新语言页面
function switchLanguage(newLang: string) {
  const path = window.location.pathname
  const search = window.location.search
  
  // 解析当前路径
  const pathParts = path.split('/').filter(Boolean)
  const currentLocale = (pathParts[0] === 'zh' || pathParts[0] === 'en') ? pathParts[0] : 'zh'
  const pathname = currentLocale === 'zh' ? path : pathParts.slice(1).join('/') || '/'
  
  // 构建新 URL
  const prefix = newLang === 'zh' ? '' : `/${newLang}`
  const newPath = prefix + pathname + search
  
  // 直接跳转
  window.location.href = newPath
}

const currentLang = computed({
  get: () => locale.value,
  set: (newLang: string) => {
    if (newLang !== locale.value) {
      switchLanguage(newLang)
    }
  },
})
</script>

<template>
  <div class="inline-flex items-center">
    <select v-model="currentLang" aria-label="Select Language" class="px-3 py-1.5 rounded-lg border border-white/20 bg-white/90 text-gray-900 text-sm font-medium cursor-pointer hover:bg-white transition-colors">
      <option v-for="(name, code) in languages" :key="code" :value="code">
        {{ name }}
      </option>
    </select>
  </div>
</template>
