import Decimal from 'decimal.js'

// 精度配置
const CURRENCY_SCALE = 2 // 金额保留 2 位小数（分位）

/**
 * 将数字转换为 Decimal 实例
 */
function toDecimal(value: number): Decimal {
  return new Decimal(value)
}

/**
 * 四舍五入到分位（银行惯例）
 */
function roundToCurrency(value: Decimal): Decimal {
  return value.toDecimalPlaces(CURRENCY_SCALE, Decimal.ROUND_HALF_UP)
}

/**
 * 判断 Decimal 是否为零
 */
function isZero(value: Decimal): boolean {
  return value.abs().lt(new Decimal(1).div(new Decimal(10).pow(CURRENCY_SCALE)))
}

export const RepaymentMethod = {
  EqualPrincipalInterest: 'epi', // 等额本息
  EqualPrincipal: 'ep', // 等额本金
} as const

export type RepaymentMethod = typeof RepaymentMethod[keyof typeof RepaymentMethod]

export const PrepaymentStrategy = {
  KeepPaymentReduceTerm: 'kprt', // 月供不变，缩短年限
  KeepTermReducePayment: 'ktrp', // 期限不变，减少月供
} as const

export type PrepaymentStrategy = typeof PrepaymentStrategy[keyof typeof PrepaymentStrategy]

export interface RepaymentRecord {
  id: number
  month: number
  amount: number
}

export interface PrepaymentPlan {
  firstMonth: number // 首次提前还款期数
  interval: number // 间隔期数（0 表示只还一次）
  amount: number // 每次提前还款金额
  totalTimes?: number // 可选：总次数（0 或空表示不限次数，直到贷款还清）
  timing?: 'beginning' | 'end' // 提前还款时点：月初或月末扣款（影响当月利息计算）
}

export interface MonthDetail {
  month: number
  payment: number
  principal: number
  interest: number
  extraPayment: number
  remainingBalance: number
  totalInterest: number
}

export interface CalcResult {
  totalPayment: number
  totalInterest: number
  totalPrincipal: number
  totalExtraPayment: number
  actualMonths: number
  savedInterest: number
  monthDetails: MonthDetail[]
  interestSavingRatio: number // 节省利息/提前还款总额的比值，反映提前还款的性价比
  shortenedMonths: number // 缩短的期数
  warnings: string[] // 业务警告信息
  // 通胀相关字段
  inflationRate: number // 年化通胀率
  realRate: number // 实际利率（费雪公式：(1+名义利率)/(1+通胀率)-1）
  discountedTotalPayment: number // 折现后的总还款额（考虑通胀）
  discountedTotalInterest: number // 折现后的总利息
  purchasingPowerLoss: number // 货币购买力损失百分比（期末相对期初）
}

export interface LoanParams {
  loanAmount: number // 元
  loanYears: number // 年
  annualRate: number // 百分比 (如 4.9 表示 4.9%)
  repaymentMethod: RepaymentMethod
  prepaymentStrategy: PrepaymentStrategy
  prepaymentPlan: PrepaymentPlan | null
  inflationRate?: number // 年化通胀率百分比（如 3 表示 3%）
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

/**
 * 校验贷款参数（银行专业版）
 */
export function validateLoanParams(params: LoanParams): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!params.loanAmount || params.loanAmount <= 0) {
    errors.push('贷款金额必须大于 0')
  }
  if (!params.loanYears || params.loanYears <= 0) {
    errors.push('贷款年限必须大于 0')
  }
  // 监管要求：个人住房贷款最长不超过 30 年
  if (params.loanYears > 30) {
    errors.push('贷款年限超过 30 年，不符合监管要求')
  }
  if (params.annualRate === undefined || params.annualRate === null || params.annualRate < 0) {
    errors.push('年利率不能为负数')
  }
  if (params.annualRate > 100) {
    errors.push('年利率输入异常（超过 100%）')
  }
  // 零利率警告（商业贷款中几乎不存在）
  if (params.annualRate === 0) {
    warnings.push('年利率为 0，请确认是否为特殊优惠政策')
  }
  // 高利率警告（参考司法保护上限）
  if (params.annualRate > 24) {
    warnings.push('年利率超过 24%，可能超出司法保护上限')
  }

  // 校验提前还款计划
  if (params.prepaymentPlan) {
    const { firstMonth, amount, interval, totalTimes } = params.prepaymentPlan
    const totalMonths = params.loanYears * 12

    if (firstMonth < 1) {
      errors.push('首次提前还款期数必须大于 0')
    }
    if (firstMonth > totalMonths) {
      errors.push('首次提前还款期数超过贷款期限')
    }
    // 银行惯例：通常要求还款满一定期限后方可提前还款
    if (firstMonth < 12) {
      warnings.push('部分银行要求还款满 1 年后方可提前还款，请确认贷款合同约定')
    }
    if (amount < 0) {
      errors.push('提前还款金额不能为负数')
    }
    if (interval < 0) {
      errors.push('提前还款间隔不能为负数')
    }
    if (totalTimes !== undefined && totalTimes < 0) {
      errors.push('提前还款次数不能为负数')
    }
    // 银行通常有最低提前还款金额要求
    if (amount > 0 && amount < 10000) {
      warnings.push('提前还款金额低于 1 万元，部分银行可能有最低还款额要求')
    }
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * 计算月供（等额本息）
 * 公式：月供 = [贷款本金 × 月利率 × (1+ 月利率)^还款月数] ÷ [(1+ 月利率)^还款月数 - 1]
 */
export function calculateMonthlyPayment(
  loanAmount: number | Decimal,
  monthlyRate: number | Decimal,
  totalMonths: number
): Decimal {
  const principal = typeof loanAmount === 'number' ? toDecimal(loanAmount) : loanAmount
  const rate = typeof monthlyRate === 'number' ? toDecimal(monthlyRate) : monthlyRate
  if (rate.isZero()) {
    return roundToCurrency(principal.div(totalMonths))
  }
  const factor = new Decimal(1).plus(rate).pow(totalMonths)
  const numerator = principal.times(rate).times(factor)
  const denominator = factor.minus(1)
  return roundToCurrency(numerator.div(denominator))
}

/**
 * 计算首月还款（等额本金）
 * 公式：首月还款 = (贷款本金 ÷ 还款月数) + (贷款本金 × 月利率)
 */
export function calculateFirstMonthPayment(
  loanAmount: number,
  monthlyRate: number,
  totalMonths: number
): number {
  const principal = toDecimal(loanAmount)
  const rate = toDecimal(monthlyRate)
  const monthlyPrincipal = roundToCurrency(principal.div(totalMonths))
  const interest = roundToCurrency(principal.times(rate))
  return monthlyPrincipal.plus(interest).toNumber()
}

/**
 * 计算每月递减金额（等额本金）
 * 公式：每月递减 = (贷款本金 ÷ 还款月数) × 月利率
 */
export function calculateMonthlyDecrease(
  loanAmount: number,
  monthlyRate: number,
  totalMonths: number
): number {
  const principal = toDecimal(loanAmount)
  const rate = toDecimal(monthlyRate)
  const monthlyPrincipal = principal.div(totalMonths)
  return roundToCurrency(monthlyPrincipal.times(rate)).toNumber()
}

/**
 * 计算原计划总利息（无提前还款的情况）- 通过空跑明细累加保证一致性
 */
export function calculateOriginalTotalInterest(
  loanAmount: number,
  monthlyRate: number,
  totalMonths: number,
  repaymentMethod: RepaymentMethod
): number {
  const principal = toDecimal(loanAmount)
  const rate = toDecimal(monthlyRate)
  
  if (repaymentMethod === RepaymentMethod.EqualPrincipalInterest) {
    // 等额本息：先计算月供，然后累加利息
    const monthlyPayment = calculateMonthlyPayment(principal, rate, totalMonths)
    let balance = principal
    let totalInterest = new Decimal(0)
    
    for (let month = 1; month <= totalMonths; month++) {
      const monthInterest = roundToCurrency(balance.times(rate))
      let monthPrincipal = roundToCurrency(monthlyPayment.minus(monthInterest))
      
      // 最后一期强制平账，确保本金全部还清
      if (month === totalMonths || monthPrincipal.greaterThan(balance)) {
        monthPrincipal = balance
      }
      
      balance = balance.minus(monthPrincipal)
      totalInterest = totalInterest.plus(monthInterest)
      
      if (balance.lte(0)) break
    }
    
    return totalInterest.toNumber()
  } else {
    // 等额本金：累加每月利息
    const monthlyPrincipal = roundToCurrency(principal.div(totalMonths))
    let balance = principal
    let totalInterest = new Decimal(0)
    
    for (let month = 1; month <= totalMonths; month++) {
      const monthInterest = roundToCurrency(balance.times(rate))
      balance = balance.minus(monthlyPrincipal)
      totalInterest = totalInterest.plus(monthInterest)
      
      if (balance.lte(0)) break
    }
    
    return totalInterest.toNumber()
  }
}

/**
 * 核心计算函数：带提前还款的贷款计算（银行专业版）
 */
export function calculateLoan(params: LoanParams): CalcResult | null {
  const { loanAmount, loanYears, annualRate, repaymentMethod, prepaymentStrategy, prepaymentPlan } = params

  // 参数校验
  const validation = validateLoanParams(params)
  if (!validation.valid) {
    console.error('贷款参数校验失败:', validation.errors)
    return null
  }

  const warnings = [...validation.warnings]

  // 使用 Decimal 进行高精度计算
  const principal = toDecimal(loanAmount)
  const monthlyRateDecimal = toDecimal(annualRate).div(100).div(12)
  const totalMonths = loanYears * 12

  // 计算等额本息月供（使用 Decimal 保持精度）
  const monthlyPaymentDecimal = calculateMonthlyPayment(principal, monthlyRateDecimal, totalMonths)

  // 计算原计划总利息（无提前还款的情况）- 通过空跑明细累加
  const originalTotalInterest = calculateOriginalTotalInterest(
    loanAmount,
    annualRate / 100 / 12,
    totalMonths,
    repaymentMethod
  )

  // 生成提前还款计划
  const prepaymentSchedule: { month: number; amount: Decimal; timing?: 'beginning' | 'end' }[] = []
  if (prepaymentPlan && prepaymentPlan.firstMonth > 0 && prepaymentPlan.amount > 0) {
    const { firstMonth, interval, amount, totalTimes, timing } = prepaymentPlan
    let count = 0
    let month = firstMonth

    while (month <= totalMonths) {
      prepaymentSchedule.push({ month, amount: toDecimal(amount), timing })
      count++

      if (totalTimes && totalTimes > 0 && count >= totalTimes) break
      // interval = 0 表示只还一次（在 firstMonth 当月）
      if (interval === 0) break

      month += interval
    }
  }

  // 排序提前还款记录
  const sortedRecords = [...prepaymentSchedule].sort((a, b) => a.month - b.month)

  // 合并后的单一核心循环：支持有无提前还款的统一处理
  let balance = principal
  let totalInterest = new Decimal(0)
  let totalPrincipal = new Decimal(0)
  let totalExtraPayment = new Decimal(0)
  const monthDetails: MonthDetail[] = []

  let recordIndex = 0
  let actualMonths = 0
  
  // 跟踪上次提前还款的月份，用于在次月触发重算
  let lastPrepaymentMonth = 0
  
  // 缓存的月供和等额本金每月本金，避免每月重算导致漂移
  let cachedMonthlyPayment = monthlyPaymentDecimal
  let adjustedMonthlyPrincipal = roundToCurrency(principal.div(totalMonths))
  const fixedMonthlyPrincipal = roundToCurrency(principal.div(totalMonths)) // 等额本金的固定每月本金

  // 循环终止条件：贷款还清或超过原期限 +12 个月（给一定缓冲）
  const maxMonths = totalMonths + 12

  while (!isZero(balance) && actualMonths < maxMonths) {
    actualMonths++

    // 动态计算剩余期数（从当前期到原计划结束）
    const dynamicRemainingMonths = totalMonths - actualMonths + 1

    // 检查本月是否有提前还款
    const nextRecord = sortedRecords[recordIndex]
    const isPrepaymentMonth = nextRecord && actualMonths === nextRecord.month
    
    // 获取提前还款时点配置（默认月末）
    const prepaymentTiming = nextRecord?.timing ?? 'end'

    // === 核心逻辑：月供漂移修复 ===
    // 在提前还款后的第一个月重算月供（期限不变，减少月供策略）
    const shouldRecalculatePayment = (lastPrepaymentMonth > 0 && actualMonths === lastPrepaymentMonth + 1)
    
    if (shouldRecalculatePayment && prepaymentStrategy === PrepaymentStrategy.KeepTermReducePayment) {
      const usedRemainingMonths = Math.max(1, dynamicRemainingMonths)
      
      if (repaymentMethod === RepaymentMethod.EqualPrincipalInterest) {
        cachedMonthlyPayment = calculateMonthlyPayment(balance, monthlyRateDecimal, usedRemainingMonths)
      } else {
        // 等额本金：重新计算每月应还本金
        adjustedMonthlyPrincipal = roundToCurrency(balance.div(usedRemainingMonths))
      }
    }

    // === 提前还款时点处理（问题 3）===
    // 如果提前还款在月初（beginning），则先扣提前还款，再算当月利息
    // 如果提前还款在月末（end），则先算当月利息，再扣提前还款
    let extraPayment = new Decimal(0)
    
    if (isPrepaymentMonth && prepaymentTiming === 'beginning') {
      // 月初提前还款：先扣本金，再算当月利息
      const requestedExtraPayment = nextRecord.amount
      const maxExtraPayment = balance

      if (requestedExtraPayment.greaterThan(maxExtraPayment)) {
        extraPayment = maxExtraPayment
        const truncatedAmount = requestedExtraPayment.minus(extraPayment)
        if (truncatedAmount.greaterThan(0)) {
          warnings.push(JSON.stringify({
            type: 'insufficientBalance',
            month: actualMonths,
            requested: roundToCurrency(requestedExtraPayment).toNumber(),
            actual: roundToCurrency(extraPayment).toNumber()
          }))
        }
      } else {
        extraPayment = requestedExtraPayment
      }
      
      // 月初已扣提前还款，更新余额后再算当月利息
      balance = balance.minus(extraPayment)
      recordIndex++
      lastPrepaymentMonth = actualMonths
    }

    // 计算当月利息（基于当前余额）
    const monthInterest = roundToCurrency(balance.times(monthlyRateDecimal))

    let monthPrincipal: Decimal
    let currentMonthlyPayment: Decimal

    // === 计算当月还款（区分等额本息/等额本金）===
    if (repaymentMethod === RepaymentMethod.EqualPrincipalInterest) {
      // 等额本息
      if (prepaymentStrategy === PrepaymentStrategy.KeepPaymentReduceTerm) {
        // 月供不变，缩短年限：使用原始月供
        currentMonthlyPayment = monthlyPaymentDecimal
      } else {
        // 期限不变，减少月供：使用重算后的月供（在提前还款次月已更新 cachedMonthlyPayment）
        currentMonthlyPayment = cachedMonthlyPayment
      }
      monthPrincipal = roundToCurrency(currentMonthlyPayment.minus(monthInterest))
    } else {
      // 等额本金（问题 2 修复）
      // 对于等额本金，"月供不变，缩短年限"应理解为：保持每月固定本金不变，通过提前还款缩短期限
      // "期限不变，减少月供"应理解为：提前还款后重新计算每月固定本金
      if (prepaymentStrategy === PrepaymentStrategy.KeepTermReducePayment && lastPrepaymentMonth > 0) {
        // 期限不变，减少月供：使用重算后的每月本金
        monthPrincipal = adjustedMonthlyPrincipal
      } else {
        // 月供不变，缩短年限 OR 尚未提前还款：保持原固定本金
        monthPrincipal = fixedMonthlyPrincipal
      }
      currentMonthlyPayment = roundToCurrency(monthPrincipal.plus(monthInterest))
    }

    // === 尾期余额丢失修复（问题 6）：最后一期强制平账 ===
    // 注意：这里的判断基于当前余额（已扣除月初提前还款）
    // 提前还款是额外扣款，正常月供本金不应超过当前剩余余额
    const isFinalMonth = (actualMonths >= totalMonths) || monthPrincipal.greaterThan(balance)
    if (isFinalMonth) {
      // 最后一期：正常月供的本金部分 = 当前剩余本金
      monthPrincipal = balance
      currentMonthlyPayment = roundToCurrency(monthPrincipal.plus(monthInterest))
    }

    // 防止本金为零或负数（极端情况兜底）
    if (monthPrincipal.lte(0)) {
      monthPrincipal = balance
      currentMonthlyPayment = roundToCurrency(monthPrincipal.plus(monthInterest))
    }

    // === 月末提前还款处理（问题 3）===
    if (isPrepaymentMonth && prepaymentTiming === 'end') {
      const requestedExtraPayment = nextRecord.amount
      const maxExtraPayment = balance.minus(monthPrincipal)

      if (requestedExtraPayment.greaterThan(maxExtraPayment)) {
        extraPayment = maxExtraPayment
        const truncatedAmount = requestedExtraPayment.minus(extraPayment)
        if (truncatedAmount.greaterThan(0)) {
          warnings.push(JSON.stringify({
            type: 'insufficientBalance',
            month: actualMonths,
            requested: roundToCurrency(requestedExtraPayment).toNumber(),
            actual: roundToCurrency(extraPayment).toNumber()
          }))
        }
      } else {
        extraPayment = requestedExtraPayment
      }
      
      recordIndex++
      lastPrepaymentMonth = actualMonths // 记录提前还款月份，次月触发重算
    }

    // 更新剩余本金
    // 注意：月初提前还款已在上面扣过，这里只扣正常月供本金
    if (isPrepaymentMonth && prepaymentTiming === 'beginning') {
      // 月初已扣提前还款，这里只扣正常月供本金
      balance = balance.minus(monthPrincipal)
    } else {
      // 月末扣款或无提前还款：扣正常月供本金 + 提前还款（如果有）
      balance = balance.minus(monthPrincipal).minus(extraPayment)
    }
    if (balance.lt(0)) balance = new Decimal(0)

    // 累计统计
    totalInterest = totalInterest.plus(monthInterest)
    totalPrincipal = totalPrincipal.plus(monthPrincipal)
    totalExtraPayment = totalExtraPayment.plus(extraPayment)

    // 记录每月详情
    monthDetails.push({
      month: actualMonths,
      payment: roundToCurrency(monthPrincipal.plus(monthInterest)).toNumber(),
      principal: roundToCurrency(monthPrincipal).toNumber(),
      interest: roundToCurrency(monthInterest).toNumber(),
      extraPayment: roundToCurrency(extraPayment).toNumber(),
      remainingBalance: roundToCurrency(balance).toNumber(),
      totalInterest: roundToCurrency(totalInterest).toNumber(),
    })

    if (isZero(balance)) break
  }

  // 计算节省的利息（相比原计划）
  const hasPrepayment = totalExtraPayment.greaterThan(0)
  const savedInterest = hasPrepayment
    ? toDecimal(originalTotalInterest).minus(totalInterest)
    : new Decimal(0)
  const savedInterestPositive = savedInterest.greaterThan(0) ? savedInterest : new Decimal(0)

  // 计算缩短的期数
  const shortenedMonths = totalMonths - actualMonths

  // 计算性价比：节省利息 / 提前还款总额
  const interestSavingRatio = totalExtraPayment.greaterThan(0)
    ? roundToCurrency(savedInterest.div(totalExtraPayment)).toNumber()
    : 0

  // 通胀相关计算
  const inflationRate = params.inflationRate ?? 0
  // 验证通胀率范围
  if (inflationRate < 0 || inflationRate > 20) {
    warnings.push('通胀率应在 0-20% 之间')
  }
  const inflationRateDecimal = toDecimal(inflationRate).div(100)

  // 实际利率计算（精确费雪公式）：(1 + 名义利率) / (1 + 通胀率) - 1
  // 参考：Fisher Equation, https://en.wikipedia.org/wiki/Fisher_equation
  const nominalRateDecimal = toDecimal(annualRate).div(100)
  const realRate = inflationRate === 0
    ? annualRate
    : nominalRateDecimal.minus(inflationRateDecimal).div(new Decimal(1).plus(inflationRateDecimal)).times(100).toNumber()

  // 计算折现后的还款金额（考虑通胀）
  // 折现公式：PV = CF / (1 + inflation)^n，将未来现金流折现为当前购买力
  let discountedTotalPayment = new Decimal(0)
  let discountedTotalInterest = new Decimal(0)
  const monthlyInflationRate = inflationRate / 100 / 12

  for (let i = 0; i < monthDetails.length; i++) {
    const discountFactor = new Decimal(1).plus(monthlyInflationRate).pow(i + 1)
    discountedTotalPayment = discountedTotalPayment.plus(
      toDecimal(monthDetails[i].payment).plus(monthDetails[i].extraPayment).div(discountFactor)
    )
    discountedTotalInterest = discountedTotalInterest.plus(
      toDecimal(monthDetails[i].interest).div(discountFactor)
    )
  }

  // 通胀对购买力的影响：计算货币贬值比例
  // 公式：贬值比例 = 1 - 1/(1+ 通胀率)^年数
  const monthsPerYear = 12
  const yearsDecimal = new Decimal(actualMonths).div(monthsPerYear)
  const purchasingPowerLoss = inflationRate > 0
    ? new Decimal(1).minus(new Decimal(1).plus(inflationRateDecimal).pow(yearsDecimal).pow(-1)).times(100)
    : new Decimal(0)

  return {
    totalPayment: roundToCurrency(totalPrincipal.plus(totalInterest).plus(totalExtraPayment)).toNumber(),
    totalInterest: roundToCurrency(totalInterest).toNumber(),
    totalPrincipal: roundToCurrency(totalPrincipal).toNumber(),
    totalExtraPayment: roundToCurrency(totalExtraPayment).toNumber(),
    actualMonths,
    savedInterest: roundToCurrency(savedInterestPositive).toNumber(),
    monthDetails,
    interestSavingRatio,
    shortenedMonths,
    warnings,
    inflationRate,
    realRate,
    discountedTotalPayment: roundToCurrency(discountedTotalPayment).toNumber(),
    discountedTotalInterest: roundToCurrency(discountedTotalInterest).toNumber(),
    purchasingPowerLoss: roundToCurrency(purchasingPowerLoss).toNumber(),
  }
}

/**
 * 格式化金额（人民币元）
 */
export function formatCurrency(value: number, locale: 'zh' | 'en' = 'zh'): string {
  if (locale === 'en') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * 格式化年月
 * @param months - 月数
 * @param locale - 语言环境，'zh' 或 'en'
 */
export function formatYearsMonths(months: number, locale: 'zh' | 'en' = 'zh'): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  
  if (locale === 'en') {
    if (y === 0) return `${m} month${m !== 1 ? 's' : ''}`
    if (m === 0) return `${y} year${y !== 1 ? 's' : ''}`
    return `${y} year${y !== 1 ? 's' : ''} ${m} month${m !== 1 ? 's' : ''}`
  }
  
  // 中文
  if (y === 0) return `${m} 个月`
  if (m === 0) return `${y} 年`
  return `${y} 年 ${m} 个月`
}
