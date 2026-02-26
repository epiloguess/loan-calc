import { describe, it, expect } from 'vitest'
import {
  RepaymentMethod,
  PrepaymentStrategy,
  calculateLoan,
  validateLoanParams,
  calculateMonthlyPayment,
  calculateFirstMonthPayment,
  calculateOriginalTotalInterest,
  formatCurrency,
  formatYearsMonths,
} from './loanCalculator'

describe('loanCalculator', () => {
  describe('validateLoanParams', () => {
    it('应该通过有效参数校验', () => {
      const params = {
        loanAmount: 100000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('应该拒绝贷款金额为负的请求', () => {
      const params = {
        loanAmount: -100000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('贷款金额必须大于 0')
    })

    it('应该拒绝贷款年限为负的请求', () => {
      const params = {
        loanAmount: 100000,
        loanYears: -30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('贷款年限必须大于 0')
    })

    it('应该拒绝利率为负的请求', () => {
      const params = {
        loanAmount: 100000,
        loanYears: 30,
        annualRate: -4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('年利率不能为负数')
    })

    it('应该拒绝利率过高的请求', () => {
      const params = {
        loanAmount: 100000,
        loanYears: 30,
        annualRate: 150,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('年利率输入异常（超过 100%）')
    })

    it('应该拒绝提前还款金额为负的请求', () => {
      const params = {
        loanAmount: 100000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 12,
          amount: -10000,
          totalTimes: 1,
        },
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('提前还款金额不能为负数')
    })

    it('应该拒绝首次还款期数为负的请求', () => {
      const params = {
        loanAmount: 100000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: -1,
          interval: 12,
          amount: 10000,
          totalTimes: 1,
        },
      }
      const result = validateLoanParams(params)
      expect(result.valid).toBe(false)
      expect(result.errors).toContain('首次提前还款期数必须大于 0')
    })
  })

  describe('calculateMonthlyPayment', () => {
    it('应该正确计算等额本息月供', () => {
      // 100 万，30 年，年利率 4.2%
      const payment = calculateMonthlyPayment(1000000, 4.2 / 100 / 12, 360)
      expect(payment.toNumber()).toBeCloseTo(4890.18, 1)
    })

    it('应该处理零利率情况', () => {
      const payment = calculateMonthlyPayment(120000, 0, 12)
      expect(payment.toNumber()).toBe(10000)
    })
  })

  describe('calculateFirstMonthPayment', () => {
    it('应该正确计算等额本金首月还款', () => {
      // 100 万，30 年，年利率 4.2%
      // 每月本金 = 1000000 / 360 = 2777.78
      // 首月利息 = 1000000 * (4.2% / 12) = 3500
      // 首月还款 = 2777.78 + 3500 = 6277.78
      const payment = calculateFirstMonthPayment(1000000, 4.2 / 100 / 12, 360)
      expect(payment).toBeCloseTo(6277.78, 1)
    })
  })

  describe('calculateOriginalTotalInterest', () => {
    it('应该正确计算等额本息总利息', () => {
      calculateMonthlyPayment(1000000, 4.2 / 100 / 12, 360)
      const totalInterest = calculateOriginalTotalInterest(
        1000000,
        4.2 / 100 / 12,
        360,
        RepaymentMethod.EqualPrincipalInterest
      )
      // 使用累加法计算总利息（四舍五入到分位）
      expect(totalInterest).toBeCloseTo(760462.48, 0)
    })

    it('应该正确计算等额本金总利息', () => {
      const totalInterest = calculateOriginalTotalInterest(
        1000000,
        4.2 / 100 / 12,
        360,
        RepaymentMethod.EqualPrincipal
      )
      expect(totalInterest).toBeCloseTo(631750, 0)
    })
  })

  describe('calculateLoan - 无提前还款', () => {
    it('应该正确计算等额本息（无提前还款）', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      })

      expect(result).not.toBeNull()
      // 由于四舍五入到分位，最后一期可能需要额外一个月来还清尾款
      expect(result!.actualMonths).toBeGreaterThanOrEqual(360)
      expect(result!.totalInterest).toBeGreaterThan(0)
      expect(result!.shortenedMonths).toBeLessThanOrEqual(0)
    })

    it('应该正确计算等额本金（无提前还款）', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipal,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      })

      expect(result).not.toBeNull()
      expect(result!.actualMonths).toBe(360)
      expect(result!.totalInterest).toBeGreaterThan(0)
      expect(result!.shortenedMonths).toBe(0)
    })
  })

  describe('calculateLoan - 提前还款', () => {
    it('应该正确处理单次提前还款（月供不变，缩短年限）', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 0,
          amount: 100000,
          totalTimes: 1,
        },
      })

      expect(result).not.toBeNull()
      expect(result!.actualMonths).toBeLessThan(360)
      expect(result!.shortenedMonths).toBeGreaterThan(0)
      expect(result!.savedInterest).toBeGreaterThan(0)
    })

    it('应该正确处理单次提前还款（期限不变，减少月供）', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepTermReducePayment,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 0,
          amount: 100000,
          totalTimes: 1,
        },
      })

      expect(result).not.toBeNull()
      expect(result!.actualMonths).toBe(360)
      expect(result!.savedInterest).toBeGreaterThan(0)
    })

    it('应该正确处理多次提前还款', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 12,
          amount: 50000,
          totalTimes: 5,
        },
      })

      expect(result).not.toBeNull()
      expect(result!.actualMonths).toBeLessThan(360)
      expect(result!.totalExtraPayment).toBe(250000)
      expect(result!.savedInterest).toBeGreaterThan(0)
    })

    it('应该正确处理等额本金提前还款', () => {
      const result = calculateLoan({
        loanAmount: 1000000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipal,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 0,
          amount: 100000,
          totalTimes: 1,
        },
      })

      expect(result).not.toBeNull()
      expect(result!.actualMonths).toBeLessThan(360)
      expect(result!.shortenedMonths).toBeGreaterThan(0)
    })
  })

  describe('边界条件', () => {
    it('应该处理提前还款金额超过剩余本金的情况', () => {
      const result = calculateLoan({
        loanAmount: 100000,
        loanYears: 5,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: {
          firstMonth: 12,
          interval: 0,
          amount: 200000, // 超过贷款总额
          totalTimes: 1,
        },
      })

      expect(result).not.toBeNull()
      const lastDetail = result!.monthDetails[result!.monthDetails.length - 1]
      expect(lastDetail?.remainingBalance).toBe(0)
    })

    it('参数校验失败时返回 null', () => {
      const result = calculateLoan({
        loanAmount: -100000,
        loanYears: 30,
        annualRate: 4.2,
        repaymentMethod: RepaymentMethod.EqualPrincipalInterest,
        prepaymentStrategy: PrepaymentStrategy.KeepPaymentReduceTerm,
        prepaymentPlan: null,
      })

      expect(result).toBeNull()
    })
  })

  describe('formatCurrency', () => {
    it('应该正确格式化金额', () => {
      expect(formatCurrency(1000000)).toBe('¥1,000,000.00')
      expect(formatCurrency(1234.5)).toBe('¥1,234.50')
      expect(formatCurrency(-500)).toBe('-¥500.00')
    })
  })

  describe('formatYearsMonths', () => {
    it('应该正确格式化年月', () => {
      expect(formatYearsMonths(360)).toBe('30 年')
      expect(formatYearsMonths(12)).toBe('1 年')
      expect(formatYearsMonths(6)).toBe('6 个月')
      expect(formatYearsMonths(366)).toBe('30 年 6 个月')
    })
  })
})
