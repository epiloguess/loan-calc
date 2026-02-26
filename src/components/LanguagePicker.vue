<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { getRouter } from '../utils/router'

const { locale } = useI18n()
const router = getRouter()
let unsubscribeRouter: (() => void) | null = null
let isInternalChange = false

const languages = {
  zh: '中文',
  en: 'English',
}

// 同步路由语言到 i18n
const syncLocale = () => {
  const route = router.getCurrentRoute()
  if (route.locale !== locale.value) {
    isInternalChange = true
    locale.value = route.locale
  }
}

onMounted(() => {
  // 设置初始语言
  syncLocale()
  // 监听路由变化
  unsubscribeRouter = router.subscribe(syncLocale)
})

onUnmounted(() => {
  unsubscribeRouter?.()
})

// 监听 i18n locale 变化，同步到路由（仅当不是内部变化时）
watch(locale, (newLocale) => {
  if (!isInternalChange) {
    router.push({ locale: newLocale })
  }
  isInternalChange = false
})

const currentLang = computed({
  get: () => locale.value,
  set: (newLang: string) => {
    if (newLang !== locale.value) {
      locale.value = newLang
    }
  },
})
</script>

<template>
  <div class="language-picker">
    <select v-model="currentLang" aria-label="Select Language">
      <option v-for="(name, code) in languages" :key="code" :value="code">
        {{ name }}
      </option>
    </select>
  </div>
</template>

<style>
.language-picker {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 1000;
}

.language-picker select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.9);
  color: #111827;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.language-picker select:hover {
  background: rgba(255, 255, 255, 1);
  border-color: rgba(255, 255, 255, 0.4);
}

@media screen and (max-width: 768px) {
  .language-picker {
    top: 8px;
    right: 8px;
  }

  .language-picker select {
    padding: 6px 10px;
    font-size: 13px;
  }
}
</style>
