<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  RepaymentMethod,
  PrepaymentStrategy,
  formatCurrency,
  formatYearsMonths,
} from '../utils/loanCalculator'
import { useLoanState } from '../composables/useLoanState'

import { Input, Select, Button, Card, InputField } from './base'
import { WarningCard, ResultCard } from './result'
import { MonthDetailList } from './detail'

const { t, locale } = useI18n()

const {
  loanAmount,
  loanYears,
  annualRate,
  inflationRate,
  repaymentMethod,
  enablePrepayment,
  prepaymentStrategy,
  prepaymentPlan,
  showDetails,
  totalMonths,
  monthlyPaymentEqualPI,
  firstMonthPaymentEqualP,
  monthlyDecrease,
  result,
  init,
  destroy,
} = useLoanState()

const showShareMenu = ref(false)
const shareUrl = ref(typeof window !== 'undefined' ? window.location.href : 'https://loan.jokerscript.com')

function copyLink() {
  navigator.clipboard.writeText(shareUrl.value)
  showShareMenu.value = false
}

function shareToTwitter() {
  const text = encodeURIComponent(`${t('meta.title')} - ${t('meta.description')}`)
  const url = encodeURIComponent(shareUrl.value)
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank')
  showShareMenu.value = false
}

function handleClickOutside(e: MouseEvent) {
  if (showShareMenu.value) {
    const target = e.target as HTMLElement
    if (!target.closest('.share-menu-container')) {
      showShareMenu.value = false
    }
  }
}

onMounted(() => {
  shareUrl.value = window.location.href
  init()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  destroy()
  document.removeEventListener('click', handleClickOutside)
})

const currentLocale = computed(() => locale.value as 'zh' | 'en')

const fc = (value: number) => formatCurrency(value, currentLocale.value)
const fym = (months: number) => formatYearsMonths(months, currentLocale.value)

function formatWarnings(warnings: string[]): string[] {
  return warnings.map(w => {
    try {
      const parsed = JSON.parse(w)
      if (parsed.type === 'insufficientBalance') {
        return t('warning.insufficientBalance', {
          month: parsed.month,
          requested: parsed.requested,
          actual: parsed.actual
        })
      }
      return w
    } catch {
      return w
    }
  })
}
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4 sm:gap-5">
      <aside class="glass rounded-2xl p-5 sm:p-6 shadow-xl lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto ring-1 ring-white/40">
        <h1 class="text-lg font-bold text-gray-900 mb-5">{{ t('calculator.title') }}</h1>

        <section class="mb-5">
          <h2 class="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">{{ t('loan.info.title') }}</h2>
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-xs text-gray-700 font-medium">{{ t('loan.amount') }}</label>
              <Input v-model.number="loanAmount" min="0" step="10000" />
            </div>
            <InputField :label="t('loan.years')" v-model="loanYears" :min="1" :max="30" :step="1" />
            <InputField :label="t('loan.rate')" v-model="annualRate" :min="0" :max="20" step="0.01" />
            <InputField :label="t('loan.inflationRate')" v-model="inflationRate" :min="0" :max="20" step="0.1" />
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-xs text-gray-700 font-medium">{{ t('loan.method') }}</label>
              <Select v-model="repaymentMethod">
                <option :value="RepaymentMethod.EqualPrincipalInterest">{{ t('loan.method.equalPI') }}</option>
                <option :value="RepaymentMethod.EqualPrincipal">{{ t('loan.method.equalP') }}</option>
              </Select>
            </div>
          </div>
          <div class="mt-3 bg-accent-50/80 border-l-[3px] border-l-accent-500 rounded-r-lg px-3 py-2.5 text-sm">
            <span v-if="repaymentMethod === RepaymentMethod.EqualPrincipalInterest">
              {{ t('loan.monthlyPayment') }}：<strong class="text-accent-700">{{ fc(monthlyPaymentEqualPI) }}</strong>
            </span>
            <span v-else>
              {{ t('loan.firstMonthPayment') }}：<strong class="text-accent-700">{{ fc(firstMonthPaymentEqualP) }}</strong>
              <span class="text-xs text-gray-600 ml-2">({{ t('loan.monthlyDecrease') }} {{ fc(monthlyDecrease) }})</span>
            </span>
          </div>
        </section>

        <hr class="border-gray-200/50 mb-5" />

        <section>
          <div class="flex justify-between items-center mb-3">
            <h2 class="text-xs font-semibold text-gray-600 uppercase tracking-wider">{{ t('prepayment.title') }}</h2>
            <label class="flex items-center gap-2 cursor-pointer select-none">
              <span class="text-xs text-gray-600">{{ t('prepayment.enable') }}</span>
              <button
                type="button"
                role="switch"
                :aria-checked="enablePrepayment"
                @click="enablePrepayment = !enablePrepayment"
                class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1"
                :class="enablePrepayment ? 'bg-brand-600' : 'bg-gray-300'"
              >
                <span
                  class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ease-in-out"
                  :class="enablePrepayment ? 'translate-x-4' : 'translate-x-0.5'"
                />
              </button>
            </label>
          </div>

          <Transition name="slide">
            <div v-if="enablePrepayment">
              <div class="bg-gray-50/80 rounded-lg p-3 space-y-3">
                <div class="flex gap-3">
                  <InputField :label="t('prepayment.firstMonth')" v-model="prepaymentPlan.firstMonth" :min="1" :max="totalMonths" :placeholder="t('prepayment.placeholder.month')" />
                  <InputField :label="t('prepayment.interval')" v-model="prepaymentPlan.interval" :min="0" :max="totalMonths" :placeholder="t('prepayment.placeholder.interval')" />
                </div>
                <div class="flex gap-3">
                  <InputField :label="t('prepayment.totalTimes')" v-model.number="prepaymentPlan.totalTimes" min="0" :placeholder="t('prepayment.placeholder.times')" :hint="t('prepayment.hint.times')" class="w-28" />
                  <InputField :label="t('prepayment.amount')" v-model.number="prepaymentPlan.amount" min="0" step="10000" :placeholder="t('prepayment.placeholder.amount')" class="flex-1" />
                </div>
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs text-gray-700 font-medium">{{ t('prepayment.timing') }}</label>
                  <Select v-model="prepaymentPlan.timing">
                    <option value="end">{{ t('prepayment.timing.end') }}</option>
                    <option value="beginning">{{ t('prepayment.timing.beginning') }}</option>
                  </Select>
                  <span class="text-xs text-gray-500">{{ t('prepayment.timing.hint') }}</span>
                </div>
                <div v-if="prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0" class="bg-brand-50/80 border-l-[3px] border-l-brand-500 rounded-r-lg px-3 py-2 text-xs text-brand-700">
                  <span class="font-semibold">{{ t('prepayment.summary') }}</span>
                  {{ t('prepayment.summary.start') }} {{ prepaymentPlan.firstMonth }} {{ t('prepayment.summary.period') }}
                  <span v-if="prepaymentPlan.interval > 0">{{ t('prepayment.summary.every') }} {{ prepaymentPlan.interval }} {{ t('prepayment.summary.interval') }}</span>
                  <span v-else>{{ t('prepayment.summary.once') }}</span>
                  <span v-if="prepaymentPlan.totalTimes && prepaymentPlan.totalTimes > 0">{{ t('prepayment.summary.total') }} {{ prepaymentPlan.totalTimes }} {{ t('prepayment.summary.times') }}</span>
                  <span v-else-if="prepaymentPlan.interval > 0">{{ t('prepayment.summary.until') }}</span>
                  {{ t('prepayment.summary.amount') }} {{ fc(prepaymentPlan.amount) }}
                </div>
              </div>

              <div class="flex flex-col gap-1.5 mt-3">
                 <label class="text-xs text-gray-700 font-medium">{{ t('loan.prepaymentMethod') }}</label>
                <Select v-model="prepaymentStrategy">
                  <option :value="PrepaymentStrategy.KeepPaymentReduceTerm">{{ t('loan.prepaymentMethod.keepPayment') }}</option>
                  <option :value="PrepaymentStrategy.KeepTermReducePayment">{{ t('loan.prepaymentMethod.keepTerm') }}</option>
                </Select>
              </div>
            </div>
          </Transition>

          <div v-if="!enablePrepayment" class="bg-gray-50/80 border-l-[3px] border-l-gray-300 rounded-r-lg px-3 py-2.5 text-sm text-gray-600">
            {{ t('prepayment.disabled') }}
          </div>
        </section>
      </aside>

      <main class="glass rounded-2xl p-5 sm:p-6 shadow-xl ring-1 ring-white/40">
        <div v-if="result">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-xs font-semibold text-gray-600 uppercase tracking-wider">{{ t('result.title') }}</h2>
            <div class="relative share-menu-container">
              <button @click="showShareMenu = !showShareMenu" class="p-1.5 hover:bg-gray-100 rounded-lg transition-colors" :title="t('share.title')">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </button>
              <div v-if="showShareMenu" class="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
                <button @click="copyLink" class="w-full px-3 py-2.5 text-left hover:bg-gray-50 flex items-center gap-2.5 text-sm transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  {{ t('share.copyLink') }}
                </button>
                <button @click="shareToTwitter" class="w-full px-3 py-2.5 text-left hover:bg-gray-50 flex items-center gap-2.5 text-sm transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                  {{ t('share.twitter') }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="result.warnings && result.warnings.length > 0" class="mb-4 flex flex-col gap-2">
            <WarningCard v-for="(warning, index) in formatWarnings(result.warnings)" :key="index" :message="warning" />
          </div>

          <div class="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3 mb-5">
            <ResultCard
              :label="t('result.actualMonths')"
              :highlight="true"
              :sub-text="prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0
                ? `${t('result.shortened')} ${fym(result.shortenedMonths)}`
                : `${t('result.original')} ${fym(totalMonths)}`"
            >
              <template #value>{{ fym(result.actualMonths) }}</template>
            </ResultCard>

            <ResultCard
              v-if="prepaymentStrategy === PrepaymentStrategy.KeepTermReducePayment && prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0"
              :label="t('result.monthlyPayment')"
            >
              <template #value>
                {{ result.monthDetails.length > 0
                   ? fc(result.monthDetails[result.monthDetails.length - 1]?.payment || monthlyPaymentEqualPI)
                   : fc(monthlyPaymentEqualPI) }}
              </template>
            </ResultCard>

            <ResultCard :label="t('result.totalInterest')">
              <template #value>{{ fc(result.totalInterest) }}</template>
            </ResultCard>

            <ResultCard :label="t('result.totalExtra')">
              <template #value>{{ fc(result.totalExtraPayment) }}</template>
            </ResultCard>

            <ResultCard
              v-if="prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0"
              :label="t('result.savedInterest')"
              variant="success"
              :highlight="true"
            >
              <template #value>{{ fc(result.savedInterest) }}</template>
            </ResultCard>

            <ResultCard
              v-if="prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0 && result.totalExtraPayment > 0"
              :label="t('result.savingRatio')"
              variant="warning"
              :highlight="true"
              :sub-text="t('result.savingRatio.sub')"
            >
              <template #value>{{ (result.interestSavingRatio * 100).toFixed(2) }}%</template>
            </ResultCard>

            <ResultCard v-if="inflationRate > 0" :label="t('result.realRate')" variant="info" :sub-text="t('result.realRate.sub')">
              <template #value>{{ result.realRate.toFixed(2) }}%</template>
            </ResultCard>

            <ResultCard v-if="inflationRate > 0" :label="t('result.purchasingPowerLoss')" variant="warning" :sub-text="t('result.purchasingPowerLoss.sub')">
              <template #value>{{ result.purchasingPowerLoss.toFixed(2) }}%</template>
            </ResultCard>

            <ResultCard v-if="inflationRate > 0" :label="t('result.discountedTotal')" variant="info" :sub-text="t('result.discountedTotal.sub')">
              <template #value>{{ fc(result.discountedTotalPayment) }}</template>
            </ResultCard>

            <ResultCard v-if="inflationRate > 0" :label="t('result.discountedInterest')" :sub-text="t('result.discountedInterest.sub')">
              <template #value>{{ fc(result.discountedTotalInterest) }}</template>
            </ResultCard>

            <ResultCard v-if="inflationRate > 0" :label="t('result.inflationImpact')" :sub-text="t('result.inflationImpact.sub')">
              <template #value>{{ fc(result.totalPayment - result.discountedTotalPayment) }}</template>
            </ResultCard>
          </div>

          <div class="text-center mb-4">
            <Button variant="outline" size="sm" @click="showDetails = !showDetails">
              {{ showDetails ? '▼' : '▶' }} {{ showDetails ? t('result.hideDetails') : t('result.toggleDetails') }} ({{ result.monthDetails.length }}{{ t('detail.month') }})
            </Button>
          </div>

          <MonthDetailList v-if="showDetails" :details="result.monthDetails" />
        </div>

        <div v-else class="py-20 flex flex-col items-center justify-center text-gray-400">
          <svg class="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
          <p class="text-sm">{{ t('result.empty') }}</p>
        </div>
      </main>
    </div>
</template>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  max-height: 0;
}
.slide-enter-to, .slide-leave-from {
  opacity: 1;
  max-height: 800px;
}
</style>
