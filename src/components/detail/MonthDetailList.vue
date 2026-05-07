<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { MonthDetail } from '../../utils/loanCalculator'
import { formatCurrency } from '../../utils/loanCalculator'
import { ui } from '../../i18n/ui'

interface Props {
  details: MonthDetail[]
}

const props = defineProps<Props>()

function getCurrentLang(): keyof typeof ui {
  if (typeof window === 'undefined') return 'zh'
  const [, lang] = window.location.pathname.split('/')
  return (lang === 'en') ? 'en' : 'zh'
}

const lang = getCurrentLang()
const { t } = useI18n({
  legacy: false,
  locale: lang,
  messages: ui,
})

const fc = (v: number) => formatCurrency(v, lang)

const pageSize = ref(50)
const visibleDetails = computed(() => props.details.slice(0, pageSize.value))
const hasMore = computed(() => pageSize.value < props.details.length)

function loadMore() {
  pageSize.value += 50
}

const columns = computed(() => [
  { key: 'month', label: t('detail.month'), class: 'text-center' },
  { key: 'payment', label: t('detail.payment'), format: fc },
  { key: 'principal', label: t('detail.principal'), format: fc },
  { key: 'interest', label: t('detail.interest'), format: fc },
  { key: 'extraPayment', label: t('detail.extra'), format: (v: number) => v > 0 ? fc(v) : '-', class: 'text-orange-500 font-semibold' },
  { key: 'remainingBalance', label: t('detail.balance'), format: fc },
  { key: 'totalInterest', label: t('detail.interestCumulative'), format: fc },
])

const cardFields = computed(() => [
  { key: 'payment', label: t('detail.payment'), format: fc },
  { key: 'principal', label: t('detail.principal'), format: fc },
  { key: 'interest', label: t('detail.interest'), format: fc },
  { key: 'extraPayment', label: t('detail.extra'), format: (v: number) => v > 0 ? fc(v) : '-' },
  { key: 'remainingBalance', label: t('detail.balance'), format: fc },
  { key: 'totalInterest', label: t('detail.interestCumulative'), format: fc },
])
</script>

<template>
  <div>
    <div class="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
      <div class="grid grid-cols-7 table-min-width bg-brand-600 text-white text-xs font-semibold sticky top-0">
        <div
          v-for="col in columns"
          :key="col.key"
          class="py-3 px-2 text-right whitespace-nowrap first:text-center"
          :class="col.class"
        >
          {{ col.label }}
        </div>
      </div>

      <div class="divide-y divide-gray-100 bg-white">
        <div
          v-for="detail in visibleDetails"
          :key="detail.month"
          class="grid grid-cols-7 table-min-width text-sm transition-colors"
          :class="detail.extraPayment > 0 ? 'bg-orange-50 hover:bg-orange-100' : 'hover:bg-gray-50'"
        >
          <div
            v-for="col in columns"
            :key="col.key"
            class="py-2.5 px-2 text-right whitespace-nowrap first:text-center"
            :class="[col.class, detail.extraPayment > 0 && col.key === 'extraPayment' ? 'text-orange-500 font-semibold' : '']"
          >
            {{ col.format ? col.format(detail[col.key as keyof MonthDetail] as number) : detail[col.key as keyof MonthDetail] }}
          </div>
        </div>
      </div>
    </div>

    <div class="md:hidden flex flex-col gap-3">
      <div
        v-for="detail in visibleDetails"
        :key="detail.month"
        class="rounded-xl border p-4 text-sm transition-colors"
        :class="detail.extraPayment > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'"
      >
        <div class="flex items-center justify-between mb-3">
          <span class="font-semibold text-gray-900">{{ t('detail.month') }} {{ detail.month }}</span>
          <span v-if="detail.extraPayment > 0" class="text-xs font-medium text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
            {{ fc(detail.extraPayment) }}
          </span>
        </div>
        <div class="grid grid-cols-2 gap-x-4 gap-y-1.5">
          <div v-for="field in cardFields" :key="field.key" class="flex justify-between">
            <span class="text-gray-500">{{ field.label }}</span>
            <span :class="field.key === 'extraPayment' && detail.extraPayment > 0 ? 'text-orange-500 font-semibold' : 'text-gray-900'">
              {{ field.format ? field.format(detail[field.key as keyof MonthDetail] as number) : detail[field.key as keyof MonthDetail] }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="text-center mt-4">
      <button
        v-if="hasMore"
        @click="loadMore"
        class="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        {{ t('detail.loadMore') }}
      </button>
      <p v-else class="text-sm text-gray-400">
        {{ t('detail.showingAll', { total: details.length }) }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.table-min-width {
  min-width: 700px;
}
</style>
