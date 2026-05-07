import { computed, ref, watch, nextTick } from 'vue'
import type { CalcResult, PrepaymentPlan } from '../utils/loanCalculator'
import {
  RepaymentMethod,
  PrepaymentStrategy,
  calculateLoan,
  calculateMonthlyPayment,
  calculateFirstMonthPayment,
  calculateMonthlyDecrease,
} from '../utils/loanCalculator'
import { getRouter } from '../utils/router'

export function useLoanState() {
  const router = getRouter()
  let unsubscribeRouter: (() => void) | null = null
  let isUpdatingFromURL = false
  let isRouterUpdating = false
  let updateTimer: ReturnType<typeof setTimeout> | null = null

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
    enablePrepayment: number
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
      enablePrepayment: Number(query.enablePrepayment) ?? 1,
    }
  }

  function updateParams(params: Partial<UrlParams>) {
    router.replace({
      query: { ...router.getCurrentRoute().query, ...params },
    })
  }

  const loanAmount = ref<number>(1000000)
  const loanYears = ref<number>(30)
  const annualRate = ref<number>(4.2)
  const inflationRate = ref<number>(0)
  const repaymentMethod = ref<RepaymentMethod>(RepaymentMethod.EqualPrincipalInterest)
  const enablePrepayment = ref<boolean>(false)
  const prepaymentStrategy = ref<PrepaymentStrategy>(PrepaymentStrategy.KeepPaymentReduceTerm)
  const prepaymentPlan = ref<PrepaymentPlan>({
    firstMonth: 12,
    interval: 12,
    amount: 100000,
    totalTimes: 0,
    timing: 'end' as const,
  })

  const showDetails = ref(false)

  function loadParamsFromURL() {
    isUpdatingFromURL = true
    const params = parseParams()

    loanAmount.value = params.loanAmount
    loanYears.value = params.loanYears
    annualRate.value = params.annualRate
    inflationRate.value = params.inflationRate
    repaymentMethod.value = params.repaymentMethod

    const shouldEnable = params.enablePrepayment !== 0
    enablePrepayment.value = shouldEnable
    prepaymentStrategy.value = params.prepaymentStrategy

    if (shouldEnable) {
      prepaymentPlan.value = {
        firstMonth: params.firstMonth,
        interval: params.interval,
        amount: params.amount > 0 ? params.amount : prepaymentPlan.value.amount,
        totalTimes: params.totalTimes,
        timing: params.timing,
      }
    }

    nextTick(() => {
      isUpdatingFromURL = false
    })
  }

  function updateURLDebounced() {
    if (isUpdatingFromURL) return
    if (updateTimer) clearTimeout(updateTimer)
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
    }, 300)
  }

  function init() {
    loadParamsFromURL()
    unsubscribeRouter = router.subscribe(() => {
      if (!isRouterUpdating) {
        isRouterUpdating = true
        loadParamsFromURL()
        nextTick(() => {
          isRouterUpdating = false
        })
      }
    })
    watch(
      [loanAmount, loanYears, annualRate, inflationRate, repaymentMethod, enablePrepayment, prepaymentStrategy, prepaymentPlan],
      updateURLDebounced,
      { deep: true }
    )
  }

  function destroy() {
    unsubscribeRouter?.()
  }

  const monthlyRate = computed(() => annualRate.value / 100 / 12)
  const totalMonths = computed(() => loanYears.value * 12)

  const monthlyPaymentEqualPI = computed(() =>
    calculateMonthlyPayment(loanAmount.value, monthlyRate.value, totalMonths.value).toNumber()
  )

  const firstMonthPaymentEqualP = computed(() =>
    calculateFirstMonthPayment(loanAmount.value, monthlyRate.value, totalMonths.value)
  )

  const monthlyDecrease = computed(() =>
    calculateMonthlyDecrease(loanAmount.value, monthlyRate.value, totalMonths.value)
  )

  const result = computed<CalcResult | null>(() =>
    calculateLoan({
      loanAmount: loanAmount.value,
      loanYears: loanYears.value,
      annualRate: annualRate.value,
      inflationRate: inflationRate.value,
      repaymentMethod: repaymentMethod.value,
      prepaymentStrategy: prepaymentStrategy.value,
      prepaymentPlan: enablePrepayment.value ? prepaymentPlan.value : null,
    })
  )

  return {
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
  }
}
