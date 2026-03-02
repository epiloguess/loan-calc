<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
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

// 分享功能
const showShareMenu = ref(false)
const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://loan.jokerscript.com'

function copyLink() {
  navigator.clipboard.writeText(shareUrl)
  showShareMenu.value = false
}

function shareToWechat() {
  showShareMenu.value = false
}

function shareToTwitter() {
  const text = encodeURIComponent(`${t('meta.title')} - ${t('meta.description')}`)
  const url = encodeURIComponent(shareUrl)
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank')
  showShareMenu.value = false
}

// 防止路由循环更新
let isRouterUpdating = false

onMounted(() => {
  // 从 URL 加载参数
  loadParamsFromURL()
  // 监听路由变化（如浏览器后退/前进）
  unsubscribeRouter = router.subscribe((route) => {
    if (!isRouterUpdating) {
      isRouterUpdating = true
      loadParamsFromURL()
      nextTick(() => {
        isRouterUpdating = false
      })
    }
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
  inflationRate: number
  repaymentMethod: RepaymentMethod
  prepaymentStrategy: PrepaymentStrategy
  firstMonth: number
  interval: number
  totalTimes: number
  amount: number
  timing: 'beginning' | 'end'
  enablePrepayment: number // 1 = 启用，0 = 禁用
}

function parseParams(): UrlParams {
  const query = router.getCurrentRoute().query
  return {
    loanAmount: Number(query.loanAmount) || 1000000,
    loanYears: Number(query.loanYears) || 30,
    annualRate: Number(query.annualRate) || 4.2,
    inflationRate: Number(query.inflationRate) || 0,
    repaymentMethod: (query.repaymentMethod as RepaymentMethod) || RepaymentMethod.EqualPrincipalInterest,
    prepaymentStrategy: (query.prepaymentStrategy as PrepaymentStrategy) || PrepaymentStrategy.KeepPaymentReduceTerm,
    firstMonth: Number(query.firstMonth) || 12,
    interval: Number(query.interval) || 12,
    totalTimes: Number(query.totalTimes) ?? 0,
    amount: Number(query.amount) || 100000,
    timing: (query.timing as 'beginning' | 'end') || 'end',
    enablePrepayment: Number(query.enablePrepayment) ?? 1, // 默认启用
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
const inflationRate = ref<number>(0)
const repaymentMethod = ref<RepaymentMethod>(RepaymentMethod.EqualPrincipalInterest)
const enablePrepayment = ref<boolean>(false) // 是否启用提前还款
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
  isUpdatingFromURL = true
  const params = parseParams()

  loanAmount.value = params.loanAmount
  loanYears.value = params.loanYears
  annualRate.value = params.annualRate
  inflationRate.value = params.inflationRate
  repaymentMethod.value = params.repaymentMethod

  // 使用独立的 enablePrepayment 参数控制开关状态
  const shouldEnable = params.enablePrepayment !== 0
  enablePrepayment.value = shouldEnable

  prepaymentStrategy.value = params.prepaymentStrategy

  // 仅在启用提前还款时更新计划（保留用户输入的数据）
  if (shouldEnable) {
    prepaymentPlan.value = {
      firstMonth: params.firstMonth,
      interval: params.interval,
      amount: params.amount > 0 ? params.amount : prepaymentPlan.value.amount,
      totalTimes: params.totalTimes,
      timing: params.timing,
    }
  }
  // 从启用切换到禁用：不更新 prepaymentPlan，保持原有数据方便再次启用

  nextTick(() => {
    isUpdatingFromURL = false
  })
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
    inflationRate: inflationRate.value,
    repaymentMethod: repaymentMethod.value,
    prepaymentStrategy: prepaymentStrategy.value,
    prepaymentPlan: enablePrepayment.value ? prepaymentPlan.value : null,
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
      inflationRate: inflationRate.value,
      repaymentMethod: repaymentMethod.value,
      prepaymentStrategy: prepaymentStrategy.value,
      firstMonth: prepaymentPlan.value.firstMonth,
      interval: prepaymentPlan.value.interval,
      totalTimes: prepaymentPlan.value.totalTimes ?? 0,
      amount: prepaymentPlan.value.amount,
      timing: prepaymentPlan.value.timing ?? 'end',
      enablePrepayment: enablePrepayment.value ? 1 : 0,
    })
    updateTimer = null
  }, 300) // 300ms 防抖
}

watch([loanAmount, loanYears, annualRate, inflationRate, repaymentMethod, enablePrepayment, prepaymentStrategy, prepaymentPlan], updateURLDebounced, { deep: true })

const showDetails = ref(false)

// 格式化警告信息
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
  <div class="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-3 sm:gap-5">
      <!-- 侧边栏：输入区域 -->
      <aside class="bg-white rounded-2xl p-4 sm:p-6 overflow-y-auto shadow-xl max-h-[calc(100vh-180px)] lg:max-h-[calc(100vh-100px)]">
        <div class="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
          <h1 class="text-2xl text-gray-900">{{ t('calculator.title') }}</h1>
          
          <!-- 分享按钮 -->
          <div class="relative">
            <button
              @click="showShareMenu = !showShareMenu"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              :title="t('share.title')"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>

            <!-- 分享菜单 -->
            <div v-if="showShareMenu" class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-50 overflow-hidden">
              <button @click="copyLink" class="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                {{ t('share.copyLink') }}
              </button>
              <button @click="shareToTwitter" class="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                {{ t('share.twitter') }}
              </button>
            </div>
          </div>
        </div>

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
            <InputField
              :label="t('loan.inflationRate')"
              v-model="inflationRate"
              :min="0"
              :max="20"
              step="0.1"
            />
            <div class="flex flex-col gap-1.5 col-span-2">
              <label class="text-sm text-gray-500 font-medium">{{ t('loan.method') }}</label>
              <Select v-model="repaymentMethod">
                <option :value="RepaymentMethod.EqualPrincipalInterest">{{ t('loan.method.equalPI') }}</option>
                <option :value="RepaymentMethod.EqualPrincipal">{{ t('loan.method.equalP') }}</option>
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
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-gray-800 text-lg">{{ t('prepayment.title') }}</h2>
            <!-- 提前还款开关 -->
            <label class="flex items-center gap-2 cursor-pointer">
              <span class="text-sm text-gray-600">{{ t('prepayment.enable') }}</span>
              <input 
                v-model="enablePrepayment" 
                type="checkbox" 
                class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
          </div>
          
          <!-- 提前还款输入区域（仅当启用时显示） -->
          <div v-if="enablePrepayment">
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

            <!-- 提前还款策略选择（仅当启用提前还款时显示） -->
            <div class="flex flex-col gap-1.5 mt-4">
              <label class="text-sm text-gray-500 font-medium">{{ t('loan.prepaymentMethod') }}</label>
              <Select v-model="prepaymentStrategy">
                <option :value="PrepaymentStrategy.KeepPaymentReduceTerm">{{ t('loan.prepaymentMethod.keepPayment') }}</option>
                <option :value="PrepaymentStrategy.KeepTermReducePayment">{{ t('loan.prepaymentMethod.keepTerm') }}</option>
              </Select>
            </div>
          </div>
          
          <!-- 未启用提示 -->
          <Card v-else padding="sm" class="bg-gray-50 text-gray-500 text-sm">
            {{ t('prepayment.disabled') }}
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
              v-for="(warning, index) in formatWarnings(result.warnings)"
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

            <ResultCard
              v-if="inflationRate > 0"
              :label="t('result.realRate')"
              variant="primary"
              :sub-text="t('result.realRate.sub')"
            >
              <template #value>{{ result.realRate.toFixed(2) }}%</template>
            </ResultCard>

            <ResultCard
              v-if="inflationRate > 0"
              :label="t('result.purchasingPowerLoss')"
              variant="warning"
              :sub-text="t('result.purchasingPowerLoss.sub')"
            >
              <template #value>{{ result.purchasingPowerLoss.toFixed(2) }}%</template>
            </ResultCard>

            <ResultCard
              v-if="inflationRate > 0"
              :label="t('result.discountedTotal')"
              variant="info"
              :sub-text="t('result.discountedTotal.sub')"
            >
              <template #value>{{ formatCurrency(result.discountedTotalPayment) }}</template>
            </ResultCard>

            <ResultCard
              v-if="inflationRate > 0"
              :label="t('result.discountedInterest')"
              :sub-text="t('result.discountedInterest.sub')"
            >
              <template #value>{{ formatCurrency(result.discountedTotalInterest) }}</template>
            </ResultCard>

            <ResultCard
              v-if="inflationRate > 0"
              :label="t('result.inflationImpact')"
              :sub-text="t('result.inflationImpact.sub')"
            >
              <template #value>{{ formatCurrency(result.totalPayment - result.discountedTotalPayment) }}</template>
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
</template>
