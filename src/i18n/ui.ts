export const languages = {
  zh: '中文',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'zh';

export const ui = {
  zh: {
    // 通用
    'meta.title': '提前还款计算器',
    'meta.description': '在线计算提前还款节省利息，支持等额本息/等额本金两种还款方式，帮您计算最优提前还款方案',
    'meta.keywords': '提前还款计算器，房贷计算器，贷款计算器，等额本息，等额本金，节省利息，提前还款',
    'meta.siteName': '提前还款计算器 - loan.jokerscript.com',

    // 计算器标题
    'calculator.title': '💰 提前还款计算器',
    
    // 贷款信息
    'loan.info.title': '贷款信息',
    'loan.amount': '贷款金额 (元)',
    'loan.years': '贷款年限 (年)',
    'loan.rate': '年利率 (%)',
    'loan.method': '还款方式',
    'loan.method.equalPI': '等额本息',
    'loan.method.equalP': '等额本金',
    'loan.prepaymentMethod': '提前还款方式',
    'loan.prepaymentMethod.keepPayment': '月供不变，缩短年限',
    'loan.prepaymentMethod.keepTerm': '期限不变，减少月供',
    
    // 月供显示
    'loan.monthlyPayment': '每月还款',
    'loan.firstMonthPayment': '首月还款',
    'loan.monthlyDecrease': '每月递减',
    
    // 提前还款计划
    'prepayment.title': '提前还款计划',
    'prepayment.firstMonth': '首次还款期数',
    'prepayment.interval': '间隔期数',
    'prepayment.totalTimes': '还款次数',
    'prepayment.amount': '每次金额 (元)',
    'prepayment.timing': '提前还款时点',
    'prepayment.timing.end': '月末扣款（先算利息，再扣本金）',
    'prepayment.timing.beginning': '月初扣款（先扣本金，再算利息）',
    'prepayment.timing.hint': '月初扣款可节省当月部分利息',
    'prepayment.placeholder.month': '第几期',
    'prepayment.placeholder.interval': '0=只还一次',
    'prepayment.placeholder.times': '0=不限次数',
    'prepayment.placeholder.amount': '提前还款金额',
    'prepayment.hint.times': '0 表示按间隔一直还款',
    
    // 计划摘要
    'prepayment.summary': '提前还款计划：',
    'prepayment.summary.start': '第',
    'prepayment.summary.period': '期开始，',
    'prepayment.summary.every': '每',
    'prepayment.summary.interval': '期',
    'prepayment.summary.once': '一次性',
    'prepayment.summary.total': '，共',
    'prepayment.summary.times': '次',
    'prepayment.summary.until': '，直至还清',
    'prepayment.summary.amount': '提前还款',
    
    // 计算结果
    'result.title': '计算结果',
    'result.empty': '请输入贷款信息查看计算结果',
    
    // 结果卡片
    'result.actualMonths': '实际还款期数',
    'result.shortened': '比原计划缩短',
    'result.original': '原计划',
    'result.monthlyPayment': '后期月供',
    'result.totalInterest': '总利息',
    'result.totalExtra': '提前还款总额',
    'result.savedInterest': '节省利息',
    'result.savingRatio': '节省利息/提前还款',
    'result.savingRatio.sub': '每提前还款 1 元，节省利息',
    
    // 明细
    'result.toggleDetails': '查看每月明细',
    'result.hideDetails': '收起明细',
    
    // 明细表头
    'detail.month': '期数',
    'detail.payment': '月供',
    'detail.principal': '本金',
    'detail.interest': '利息',
    'detail.balance': '剩余本金',
    'detail.extra': '提前还款',
    'detail.interestCumulative': '利息（累计）',
    
    // 警告
    'warning.negativeBalance': '警告：账户余额不足，请检查提前还款计划',
    'warning.overpaid': '警告：已超额还款',
  },
  en: {
    // 通用
    'meta.title': 'Early Repayment Calculator',
    'meta.description': 'Calculate interest savings from early loan repayment, supports equal principal & interest and equal principal methods',
    'meta.keywords': 'early repayment calculator, loan calculator, mortgage calculator, interest savings, prepayment',
    'meta.siteName': 'Early Repayment Calculator - loan.jokerscript.com',

    // 计算器标题
    'calculator.title': '💰 Early Repayment Calculator',
    
    // 贷款信息
    'loan.info.title': 'Loan Information',
    'loan.amount': 'Loan Amount (¥)',
    'loan.years': 'Loan Term (Years)',
    'loan.rate': 'Annual Interest Rate (%)',
    'loan.method': 'Repayment Method',
    'loan.method.equalPI': 'Equal Principal & Interest',
    'loan.method.equalP': 'Equal Principal',
    'loan.prepaymentMethod': 'Early Repayment Strategy',
    'loan.prepaymentMethod.keepPayment': 'Keep payment, reduce term',
    'loan.prepaymentMethod.keepTerm': 'Keep term, reduce payment',
    
    // 月供显示
    'loan.monthlyPayment': 'Monthly Payment',
    'loan.firstMonthPayment': 'First Month Payment',
    'loan.monthlyDecrease': 'Monthly Decrease',
    
    // 提前还款计划
    'prepayment.title': 'Early Repayment Plan',
    'prepayment.firstMonth': 'First Repayment Month',
    'prepayment.interval': 'Interval (Months)',
    'prepayment.totalTimes': 'Number of Times',
    'prepayment.amount': 'Amount per Time (¥)',
    'prepayment.timing': 'Payment Timing',
    'prepayment.timing.end': 'End of month (interest first, then principal)',
    'prepayment.timing.beginning': 'Beginning of month (principal first, then interest)',
    'prepayment.timing.hint': 'Beginning timing saves interest for current month',
    'prepayment.placeholder.month': 'Month number',
    'prepayment.placeholder.interval': '0=once only',
    'prepayment.placeholder.times': '0=unlimited',
    'prepayment.placeholder.amount': 'Early repayment amount',
    'prepayment.hint.times': '0 means repay by interval until paid off',
    
    // 计划摘要
    'prepayment.summary': 'Repayment Plan:',
    'prepayment.summary.start': 'Starting from month',
    'prepayment.summary.period': ', ',
    'prepayment.summary.every': 'every',
    'prepayment.summary.interval': 'months',
    'prepayment.summary.once': 'one-time',
    'prepayment.summary.total': ', total',
    'prepayment.summary.times': 'times',
    'prepayment.summary.until': ', until paid off',
    'prepayment.summary.amount': 'early repayment of',
    
    // 计算结果
    'result.title': 'Calculation Results',
    'result.empty': 'Please enter loan information to see results',
    
    // 结果卡片
    'result.actualMonths': 'Actual Repayment Term',
    'result.shortened': 'Shortened by',
    'result.original': 'Original',
    'result.monthlyPayment': 'Later Monthly Payment',
    'result.totalInterest': 'Total Interest',
    'result.totalExtra': 'Total Early Repayment',
    'result.savedInterest': 'Interest Saved',
    'result.savingRatio': 'Interest Saved / Early Repayment',
    'result.savingRatio.sub': 'Interest saved per ¥1 early repaid',
    
    // 明细
    'result.toggleDetails': 'View Monthly Details',
    'result.hideDetails': 'Hide Details',
    
    // 明细表头
    'detail.month': 'Month',
    'detail.payment': 'Payment',
    'detail.principal': 'Principal',
    'detail.interest': 'Interest',
    'detail.balance': 'Balance',
    'detail.extra': 'Early Repayment',
    'detail.interestCumulative': 'Interest (Cumulative)',
    
    // 警告
    'warning.negativeBalance': 'Warning: Insufficient balance, please check early repayment plan',
    'warning.overpaid': 'Warning: Overpaid',
  },
} as const;
