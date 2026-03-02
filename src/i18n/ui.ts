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

    // 关于页面
    'about.title': '关于提前还款计算器',
    'about.intro': '这是一个专业的贷款提前还款计算器，帮助您计算最优提前还款方案，节省利息支出。',
    'about.features.title': '功能特点',
    'about.features.1': '支持两种还款方式：等额本息、等额本金',
    'about.features.2': '支持两种提前还款策略：月供不变缩短年限、期限不变减少月供',
    'about.features.3': '支持自定义提前还款计划：首次还款期数、间隔期数、还款次数',
    'about.features.4': '支持选择提前还款时点：月初扣款或月末扣款',
    'about.features.5': '详细的每月还款明细表',
    'about.features.6': 'URL 参数保存，方便分享和返回',
    'about.algorithm.title': '计算原理',
    'about.algorithm.intro': '本计算器采用标准的贷款计算公式，确保结果准确可靠。',
    'about.algorithm.equalPI': '等额本息：每月还款额 = [贷款本金 × 月利率 × (1+ 月利率)^还款月数] ÷ [(1+ 月利率)^还款月数 - 1]',
    'about.algorithm.equalP': '等额本金：每月还款本金 = 贷款本金 ÷ 还款月数，每月利息 = 剩余本金 × 月利率',
    'about.algorithm.prepayment': '提前还款后，根据选择的策略重新计算剩余期数的还款计划。月初扣款会先扣除本金，再计算当月利息，因此可以节省部分利息。',
    'about.disclaimer.title': '免责声明',
    'about.disclaimer.content': '本计算器的计算结果仅供参考，实际还款金额以银行公布为准。不同银行的贷款产品和提前还款政策可能有所不同，请咨询您的贷款银行获取准确信息。',
    
    // 贷款信息
    'loan.info.title': '贷款信息',
    'loan.amount': '贷款金额 (元)',
    'loan.years': '贷款年限 (年)',
    'loan.rate': '年利率 (%)',
    'loan.inflationRate': '年通胀率 (%)',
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
    'prepayment.enable': '启用',
    'prepayment.disabled': '未启用提前还款，仅计算原计划还款',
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
    'result.realRate': '实际利率',
    'result.realRate.sub': '费雪公式：(1+ 名义利率)/(1+ 通胀率)-1',
    'result.discountedTotal': '折现后总还款',
    'result.discountedTotal.sub': '考虑通胀后的当前购买力',
    'result.discountedInterest': '折现后总利息',
    'result.discountedInterest.sub': '利息的当前购买力',
    'result.purchasingPowerLoss': '货币购买力损失',
    'result.purchasingPowerLoss.sub': '期末相对期初的购买力贬值',
    'result.inflationImpact': '通胀侵蚀金额',
    'result.inflationImpact.sub': '名义还款与折现还款的差额',
    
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
    'warning.insufficientBalance': '第{month}期提前还款：申请{requested}元，实际执行{actual}元（剩余本金不足）',

    // 页脚
    'footer.home': '计算器',
    'footer.about': '关于',
    'footer.privacy': '隐私政策',
    'footer.terms': '使用条款',
    'footer.rights': 'All rights reserved.',
    'footer.disclaimer': '计算结果仅供参考，实际还款金额以银行公布为准',

    // 分享
    'share.title': '分享',
    'share.copyLink': '复制链接',
    'share.twitter': '分享到 Twitter',
    'share.wechat': '分享到微信',

    // 错误
    'error.title': '出错了',
    'error.message': '应用程序遇到错误，请刷新页面重试。',
    'error.reload': '刷新页面',
  },
  en: {
    // 通用
    'meta.title': 'Early Repayment Calculator',
    'meta.description': 'Calculate interest savings from early loan repayment, supports equal principal & interest and equal principal methods',
    'meta.keywords': 'early repayment calculator, loan calculator, mortgage calculator, interest savings, prepayment',
    'meta.siteName': 'Early Repayment Calculator - loan.jokerscript.com',

    // 计算器标题
    'calculator.title': '💰 Early Repayment Calculator',

    // 关于页面
    'about.title': 'About Early Repayment Calculator',
    'about.intro': 'This is a professional loan early repayment calculator that helps you calculate the optimal early repayment plan and save interest expenses.',
    'about.features.title': 'Features',
    'about.features.1': 'Supports two repayment methods: Equal Principal & Interest, Equal Principal',
    'about.features.2': 'Supports two early repayment strategies: Keep payment reduce term, Keep term reduce payment',
    'about.features.3': 'Customizable early repayment plan: first month, interval, number of times',
    'about.features.4': 'Choose payment timing: beginning or end of month',
    'about.features.5': 'Detailed monthly repayment schedule',
    'about.features.6': 'URL parameter saving for easy sharing and return',
    'about.algorithm.title': 'Calculation Method',
    'about.algorithm.intro': 'This calculator uses standard loan calculation formulas to ensure accurate and reliable results.',
    'about.algorithm.equalPI': 'Equal Principal & Interest: Monthly Payment = [P × r × (1+r)^n] ÷ [(1+r)^n - 1], where P=principal, r=monthly rate, n=months',
    'about.algorithm.equalP': 'Equal Principal: Monthly Principal = P ÷ n, Monthly Interest = Remaining Balance × r',
    'about.algorithm.prepayment': 'After early repayment, the remaining payment schedule is recalculated based on the selected strategy. Payment at the beginning of the month deducts principal first, then calculates interest, thus saving some interest.',
    'about.disclaimer.title': 'Disclaimer',
    'about.disclaimer.content': 'The calculation results are for reference only. The actual repayment amount is subject to the bank\'s announcement. Different banks may have different loan products and early repayment policies. Please consult your lending bank for accurate information.',
    
    // 贷款信息
    'loan.info.title': 'Loan Information',
    'loan.amount': 'Loan Amount (¥)',
    'loan.years': 'Loan Term (Years)',
    'loan.rate': 'Annual Interest Rate (%)',
    'loan.inflationRate': 'Annual Inflation Rate (%)',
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
    'prepayment.enable': 'Enable',
    'prepayment.disabled': 'Early repayment is disabled. Calculating original payment schedule only.',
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
    'result.realRate': 'Real Interest Rate',
    'result.realRate.sub': 'Fisher: (1+nominal)/(1+inflation)-1',
    'result.discountedTotal': 'Discounted Total Payment',
    'result.discountedTotal.sub': 'Present value considering inflation',
    'result.discountedInterest': 'Discounted Total Interest',
    'result.discountedInterest.sub': 'Present value of interest',
    'result.purchasingPowerLoss': 'Purchasing Power Loss',
    'result.purchasingPowerLoss.sub': 'Currency depreciation over loan term',
    'result.inflationImpact': 'Inflation Impact',
    'result.inflationImpact.sub': 'Difference between nominal and present value',
    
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
    'warning.insufficientBalance': 'Month {month} early repayment: Requested {requested} yuan, executed {actual} yuan (insufficient balance)',

    // 页脚
    'footer.home': 'Calculator',
    'footer.about': 'About',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Use',
    'footer.rights': 'All rights reserved.',
    'footer.disclaimer': 'Calculation results are for reference only, actual repayment amount is subject to bank announcement',

    // 分享
    'share.title': 'Share',
    'share.copyLink': 'Copy Link',
    'share.twitter': 'Share on Twitter',
    'share.wechat': 'Share on WeChat',

    // 错误
    'error.title': 'Oops!',
    'error.message': 'Something went wrong. Please refresh the page to try again.',
    'error.reload': 'Refresh Page',
  },
} as const;
