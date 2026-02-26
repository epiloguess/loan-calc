<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import type { CalcResult, PrepaymentPlan } from '../utils/loanCalculator'
import {
  RepaymentMethod,
  PrepaymentStrategy,
  calculateLoan,
  calculateMonthlyPayment,
  calculateFirstMonthPayment,
  calculateMonthlyDecrease,
  formatCurrency,
  formatYearsMonths,
} from '../utils/loanCalculator'
import { getRouter } from '../utils/router'

import { Input, Select, Button, Card, InputField } from './base'
import { WarningCard, ResultCard } from './result'
import { MonthDetailList } from './detail'

// 使用全局 i18n
const { t, locale } = useI18n()

// 客户端初始化 router
const router = getRouter()
let unsubscribeRouter: (() => void) | null = null
let isUpdatingFromURL = false

onMounted(() => {
  // 从 URL 加载参数
  loadParamsFromURL()
  // 监听路由变化（如浏览器后退/前进）
  unsubscribeRouter = router.subscribe((route) => {
    isUpdatingFromURL = true
    loadParamsFromURL()
    isUpdatingFromURL = false
  })
})

// 组件卸载时取消订阅
onUnmounted(() => {
  unsubscribeRouter?.()
})

interface UrlParams {
  loanAmount: number
  loanYears: number
  annualRate: number
  repaymentMethod: RepaymentMethod
  prepaymentStrategy: PrepaymentStrategy
  firstMonth: number
  interval: number
  totalTimes: number
  amount: number
  timing: 'beginning' | 'end'
}

function parseParams(): UrlParams {
  const query = router.getCurrentRoute().query
  return {
    loanAmount: Number(query.loanAmount) || 1000000,
    loanYears: Number(query.loanYears) || 30,
    annualRate: Number(query.annualRate) || 4.2,
    repaymentMethod: (query.repaymentMethod as RepaymentMethod) || RepaymentMethod.EqualPrincipalInterest,
    prepaymentStrategy: (query.prepaymentStrategy as PrepaymentStrategy) || PrepaymentStrategy.KeepPaymentReduceTerm,
    firstMonth: Number(query.firstMonth) || 12,
    interval: Number(query.interval) || 12,
    totalTimes: Number(query.totalTimes) ?? 0,
    amount: Number(query.amount) || 100000,
    timing: (query.timing as 'beginning' | 'end') || 'end',
  }
}

function updateParams(params: Partial<UrlParams>) {
  router.replace({
    query: { ...router.getCurrentRoute().query, ...params },
  })
}

// 响应式状态
const loanAmount = ref<number>(1000000)
const loanYears = ref<number>(30)
const annualRate = ref<number>(4.2)
const repaymentMethod = ref<RepaymentMethod>(RepaymentMethod.EqualPrincipalInterest)
const prepaymentStrategy = ref<PrepaymentStrategy>(PrepaymentStrategy.KeepPaymentReduceTerm)
const prepaymentPlan = ref<PrepaymentPlan>({
  firstMonth: 12,
  interval: 12,
  amount: 100000,
  totalTimes: 0,
  timing: 'end' as const,
})

// 从 URL 加载参数
function loadParamsFromURL() {
  const params = parseParams()
  loanAmount.value = params.loanAmount
  loanYears.value = params.loanYears
  annualRate.value = params.annualRate
  repaymentMethod.value = params.repaymentMethod
  prepaymentStrategy.value = params.prepaymentStrategy
  prepaymentPlan.value = {
    firstMonth: params.firstMonth,
    interval: params.interval,
    amount: params.amount,
    totalTimes: params.totalTimes,
    timing: params.timing,
  }
}

const monthlyRate = computed(() => annualRate.value / 100 / 12)
const totalMonths = computed(() => loanYears.value * 12)

const monthlyPaymentEqualPI = computed(() => {
  return calculateMonthlyPayment(loanAmount.value, monthlyRate.value, totalMonths.value).toNumber()
})

const firstMonthPaymentEqualP = computed(() => {
  return calculateFirstMonthPayment(loanAmount.value, monthlyRate.value, totalMonths.value)
})

const monthlyDecrease = computed(() => {
  return calculateMonthlyDecrease(loanAmount.value, monthlyRate.value, totalMonths.value)
})

const result = computed<CalcResult | null>(() => {
  return calculateLoan({
    loanAmount: loanAmount.value,
    loanYears: loanYears.value,
    annualRate: annualRate.value,
    repaymentMethod: repaymentMethod.value,
    prepaymentStrategy: prepaymentStrategy.value,
    prepaymentPlan: prepaymentPlan.value,
  })
})

// 使用防抖更新 URL，避免频繁调用 History API
let updateTimer: ReturnType<typeof setTimeout> | null = null

function updateURLDebounced() {
  if (isUpdatingFromURL) return
  
  if (updateTimer) {
    clearTimeout(updateTimer)
  }
  
  updateTimer = setTimeout(() => {
    updateParams({
      loanAmount: loanAmount.value,
      loanYears: loanYears.value,
      annualRate: annualRate.value,
      repaymentMethod: repaymentMethod.value,
      prepaymentStrategy: prepaymentStrategy.value,
      firstMonth: prepaymentPlan.value.firstMonth,
      interval: prepaymentPlan.value.interval,
      totalTimes: prepaymentPlan.value.totalTimes ?? 0,
      amount: prepaymentPlan.value.amount,
      timing: prepaymentPlan.value.timing ?? 'end',
    })
    updateTimer = null
  }, 300) // 300ms 防抖
}

watch([loanAmount, loanYears, annualRate, repaymentMethod, prepaymentStrategy, prepaymentPlan], updateURLDebounced, { deep: true })

const showDetails = ref(false)
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-800 via-purple-900 to-slate-800 p-5">
    <div class="grid grid-cols-[380px_1fr] gap-5 max-w-[1600px] mx-auto h-[calc(100vh-40px)]">
      <!-- 侧边栏：输入区域 -->
      <aside class="bg-white rounded-2xl p-6 overflow-y-auto shadow-xl">
        <h1 class="text-2xl text-gray-900 mb-6 pb-4 border-b-2 border-gray-100">{{ t('calculator.title') }}</h1>

        <!-- 贷款信息 -->
        <Card variant="default" padding="default" class="mb-6 !p-0 bg-transparent shadow-none">
          <h2 class="text-gray-800 text-lg mb-4">{{ t('loan.info.title') }}</h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-sm text-gray-500 font-medium">{{ t('loan.amount') }}</label>
              <Input v-model.number="loanAmount" min="0" step="10000" />
            </div>
            <InputField
              :label="t('loan.years')"
              v-model="loanYears"
              :min="1"
              :max="30"
              :step="1"
            />
            <InputField
              :label="t('loan.rate')"
              v-model="annualRate"
              :min="0"
              :max="20"
              step="0.01"
            />
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-sm text-gray-500 font-medium">{{ t('loan.method') }}</label>
              <Select v-model="repaymentMethod">
                <option :value="RepaymentMethod.EqualPrincipalInterest">{{ t('loan.method.equalPI') }}</option>
                <option :value="RepaymentMethod.EqualPrincipal">{{ t('loan.method.equalP') }}</option>
              </Select>
            </div>
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-sm text-gray-500 font-medium">{{ t('loan.prepaymentMethod') }}</label>
              <Select v-model="prepaymentStrategy">
                <option :value="PrepaymentStrategy.KeepPaymentReduceTerm">{{ t('loan.prepaymentMethod.keepPayment') }}</option>
                <option :value="PrepaymentStrategy.KeepTermReducePayment">{{ t('loan.prepaymentMethod.keepTerm') }}</option>
              </Select>
            </div>
          </div>

          <!-- 月供信息 -->
          <Card variant="success" padding="sm" class="mt-4">
            <span v-if="repaymentMethod === RepaymentMethod.EqualPrincipalInterest">
              {{ t('loan.monthlyPayment') }}：<strong class="text-base">{{ formatCurrency(monthlyPaymentEqualPI) }}</strong>
            </span>
            <span v-else>
              {{ t('loan.firstMonthPayment') }}：<strong class="text-base">{{ formatCurrency(firstMonthPaymentEqualP) }}</strong>
              <span class="text-xs text-gray-500 ml-2.5">（{{ t('loan.monthlyDecrease') }} {{ formatCurrency(monthlyDecrease) }}）</span>
            </span>
          </Card>
        </Card>

        <!-- 提前还款计划 -->
        <Card variant="default" padding="default" class="!p-0 bg-transparent shadow-none">
          <h2 class="text-gray-800 text-lg mb-4">{{ t('prepayment.title') }}</h2>
          <Card padding="sm" class="bg-gray-50">
            <div class="flex gap-3 mb-3">
              <InputField
                :label="t('prepayment.firstMonth')"
                v-model="prepaymentPlan.firstMonth"
                :min="1"
                :max="totalMonths"
                :placeholder="t('prepayment.placeholder.month')"
              />
              <InputField
                :label="t('prepayment.interval')"
                v-model="prepaymentPlan.interval"
                :min="0"
                :max="totalMonths"
                :placeholder="t('prepayment.placeholder.interval')"
              />
            </div>
            <div class="flex gap-3 mb-3">
              <InputField
                :label="t('prepayment.totalTimes')"
                v-model.number="prepaymentPlan.totalTimes"
                min="0"
                :placeholder="t('prepayment.placeholder.times')"
                :hint="t('prepayment.hint.times')"
                class="w-32"
              />
              <InputField
                :label="t('prepayment.amount')"
                v-model.number="prepaymentPlan.amount"
                min="0"
                step="10000"
                :placeholder="t('prepayment.placeholder.amount')"
                class="flex-1"
              />
            </div>
            <div class="flex gap-3">
              <div class="flex flex-col gap-1.5 flex-1 min-w-0">
                <label class="text-sm text-gray-500 font-medium">{{ t('prepayment.timing') }}</label>
                <Select v-model="prepaymentPlan.timing">
                  <option value="end">{{ t('prepayment.timing.end') }}</option>
                  <option value="beginning">{{ t('prepayment.timing.beginning') }}</option>
                </Select>
                <span class="text-xs text-gray-400 mt-1">{{ t('prepayment.timing.hint') }}</span>
              </div>
            </div>

            <!-- 计划摘要 -->
            <Card v-if="prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0" variant="primary" padding="sm" class="mt-4">
              <span class="font-semibold mr-2 whitespace-nowrap">{{ t('prepayment.summary') }}</span>
              <span class="text-blue-800">
                {{ t('prepayment.summary.start') }} {{ prepaymentPlan.firstMonth }} {{ t('prepayment.summary.period') }}
                <span v-if="prepaymentPlan.interval > 0">{{ t('prepayment.summary.every') }} {{ prepaymentPlan.interval }} {{ t('prepayment.summary.interval') }}</span>
                <span v-else>{{ t('prepayment.summary.once') }}</span>
                <span v-if="prepaymentPlan.totalTimes && prepaymentPlan.totalTimes > 0">{{ t('prepayment.summary.total') }} {{ prepaymentPlan.totalTimes }} {{ t('prepayment.summary.times') }}</span>
                <span v-else-if="prepaymentPlan.interval > 0">{{ t('prepayment.summary.until') }}</span>
                {{ t('prepayment.summary.amount') }} {{ formatCurrency(prepaymentPlan.amount) }}
              </span>
            </Card>
          </Card>
        </Card>
      </aside>

      <!-- 主内容：结果区域 -->
      <main class="bg-white rounded-2xl p-6 overflow-y-auto shadow-xl">
        <div v-if="result" class="h-full">
          <h2 class="text-gray-800 text-lg mb-6">{{ t('result.title') }}</h2>

          <!-- 警告信息 -->
          <div v-if="result.warnings && result.warnings.length > 0" class="mb-5 flex flex-col gap-2.5">
            <WarningCard
              v-for="(warning, index) in result.warnings"
              :key="index"
              :message="warning"
            />
          </div>

          <!-- 结果卡片 -->
          <div class="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
            <ResultCard
              :label="t('result.actualMonths')"
              :highlight="true"
              :sub-text="prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0
                ? `${t('result.shortened')} ${formatYearsMonths(result.shortenedMonths, locale as 'zh' | 'en')}`
                : `${t('result.original')} ${formatYearsMonths(totalMonths, locale as 'zh' | 'en')}`"
            >
              <template #value>{{ formatYearsMonths(result.actualMonths, locale as 'zh' | 'en') }}</template>
            </ResultCard>

            <ResultCard
              v-if="prepaymentStrategy === PrepaymentStrategy.KeepTermReducePayment && prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0"
              :label="t('result.monthlyPayment')"
            >
              <template #value>
                {{ result.monthDetails.length > 0
                   ? formatCurrency(result.monthDetails[result.monthDetails.length - 1]?.payment || monthlyPaymentEqualPI)
                   : formatCurrency(monthlyPaymentEqualPI) }}
              </template>
            </ResultCard>

            <ResultCard :label="t('result.totalInterest')">
              <template #value>{{ formatCurrency(result.totalInterest) }}</template>
            </ResultCard>

            <ResultCard :label="t('result.totalExtra')">
              <template #value>{{ formatCurrency(result.totalExtraPayment) }}</template>
            </ResultCard>

            <ResultCard
              v-if="prepaymentPlan && prepaymentPlan.amount > 0 && prepaymentPlan.firstMonth > 0"
              :label="t('result.savedInterest')"
              variant="success"
              :highlight="true"
            >
              <template #value>{{ formatCurrency(result.savedInterest) }}</template>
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
          </div>

          <!-- 明细切换按钮 -->
          <div class="text-center mb-5">
            <Button variant="outline" size="lg" @click="showDetails = !showDetails">
              {{ showDetails ? '▼' : '▶' }} {{ showDetails ? t('result.hideDetails') : t('result.toggleDetails') }} ({{ result.monthDetails.length }}{{ t('detail.month') }})
            </Button>
          </div>

          <!-- 每月明细 -->
          <MonthDetailList v-if="showDetails" :details="result.monthDetails" />
        </div>

        <!-- 空状态 -->
        <div v-else class="h-full flex flex-col items-center justify-center text-gray-400">
          <div class="text-5xl mb-5 opacity-50">📊</div>
          <p class="text-lg">{{ t('result.empty') }}</p>
        </div>
      </main>
    </div>
  </div>
</template>
