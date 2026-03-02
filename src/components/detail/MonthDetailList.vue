<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { MonthDetail } from '../../utils/loanCalculator'
import { formatCurrency } from '../../utils/loanCalculator'
import { ui } from '../../i18n/ui'

interface Props {
  details: MonthDetail[]
}

defineProps<Props>()

// 获取当前语言
function getCurrentLang(): keyof typeof ui {
  if (typeof window === 'undefined') return 'zh'
  const [, lang] = window.location.pathname.split('/')
  return (lang === 'en') ? 'en' : 'zh'
}

const { t } = useI18n({
  legacy: false,
  locale: getCurrentLang(),
  messages: ui,
})

const columns = computed(() => [
  { key: 'month', label: t('detail.month'), class: 'text-center', mobileClass: 'text-center' },
  { key: 'payment', label: t('detail.payment'), format: formatCurrency, mobileClass: 'text-xs' },
  { key: 'principal', label: t('detail.principal'), format: formatCurrency, mobileClass: 'text-xs' },
  { key: 'interest', label: t('detail.interest'), format: formatCurrency, mobileClass: 'text-xs' },
  { key: 'extraPayment', label: t('detail.extra'), format: (v: number) => v > 0 ? formatCurrency(v) : '-', class: 'text-orange-500 font-semibold', mobileClass: 'text-xs' },
  { key: 'remainingBalance', label: t('detail.balance'), format: formatCurrency, mobileClass: 'text-xs' },
  { key: 'totalInterest', label: t('detail.interestCumulative'), format: formatCurrency, mobileClass: 'text-xs' },
])
</script>

<template>
  <div class="overflow-x-auto rounded-xl border border-gray-200">
    <!-- 表头 -->
    <div class="grid grid-cols-7 table-min-width bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-semibold sticky top-0">
      <div
        v-for="col in columns"
        :key="col.key"
        class="py-3 px-2 text-right whitespace-nowrap first:text-center"
        :class="col.class"
      >
        {{ col.label }}
      </div>
    </div>

    <!-- 数据行 -->
    <div class="divide-y divide-gray-100 bg-white">
      <div
        v-for="detail in details"
        :key="detail.month"
        class="grid grid-cols-7 table-min-width text-sm transition-colors"
        :class="detail.extraPayment > 0 ? 'bg-orange-50 hover:bg-orange-100' : 'hover:bg-gray-50'"
      >
        <div
          v-for="col in columns"
          :key="col.key"
          class="py-2.5 px-2 text-right whitespace-nowrap first:text-center"
          :class="[col.class, col.mobileClass, detail.extraPayment > 0 && col.key === 'extraPayment' ? 'text-orange-500 font-semibold' : '']"
        >
          {{ col.format ? col.format(detail[col.key as keyof MonthDetail] as number) : detail[col.key as keyof MonthDetail] }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.table-min-width {
  min-width: 700px;
}
</style>
