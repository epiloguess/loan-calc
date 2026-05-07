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
    
    'detail.loadMore': '加载更多',
    'detail.showingAll': '已显示全部 {total} 条',
    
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

    // Hero
    'hero.tagline': '智能贷款规划，一目了然',
    'hero.title': '提前还款，能省多少？',
    'hero.subtitle': '支持等额本息/等额本金、自定义提前还款计划，精准计算节省利息。所有计算在浏览器本地完成，无需注册，不收集任何数据。',
    'hero.cta': '开始计算',
    'hero.feature.1': '两种还款方式',
    'hero.feature.2': '自定义提前还款',
    'hero.feature.3': '通胀分析',
    'hero.feature.4': '完全免费',

    // 错误
    'error.title': '出错了',
    'error.message': '应用程序遇到错误，请刷新页面重试。',
    'error.reload': '刷新页面',

    // 隐私政策
    'privacy.title': '隐私政策',
    'privacy.lastUpdated': '最后更新日期：2026 年 2 月 26 日',
    'privacy.infoCollection.title': '1. 信息收集',
    'privacy.infoCollection.content1': '本计算器<strong>不收集、存储或传输</strong>您的任何个人信息。所有计算都在您的浏览器本地完成，数据不会发送到任何服务器。',
    'privacy.infoCollection.content2': '我们使用 URL 参数保存您的计算设置，方便您分享和返回。这些数据仅存储在您的浏览器地址栏中。',
    'privacy.cookies.title': '2. Cookie 使用',
    'privacy.cookies.content': '本网站不使用 Cookie 或任何跟踪技术。',
    'privacy.thirdParty.title': '3. 第三方服务',
    'privacy.thirdParty.content': '本网站部署在 Cloudflare Workers 上，Cloudflare 可能会根据其隐私政策收集某些技术数据。详情请参阅 <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener" class="text-purple-600 hover:underline">Cloudflare 隐私政策</a>。',
    'privacy.security.title': '4. 数据安全',
    'privacy.security.content': '由于所有计算都在您的设备本地完成，您的数据始终保持安全，不会被传输或存储。',
    'privacy.changes.title': '5. 隐私政策更新',
    'privacy.changes.content': '我们可能会不时更新本隐私政策。任何更改都将发布在此页面上。',

    // 使用条款
    'terms.title': '使用条款',
    'terms.lastUpdated': '最后更新日期：2026 年 2 月 26 日',
    'terms.service.title': '1. 服务说明',
    'terms.service.content': '本贷款提前还款计算器（以下简称"本服务"）是一个免费在线工具，旨在帮助用户计算贷款提前还款的利息节省情况。',
    'terms.disclaimer.title': '2. 免责声明',
    'terms.disclaimer.important': '重要提示：',
    'terms.disclaimer.intro': '本计算器提供的计算结果仅供参考，不构成财务、法律或专业建议。',
    'terms.disclaimer.item1': '实际还款金额以您与银行签订的贷款合同和银行公布的数据为准',
    'terms.disclaimer.item2': '不同银行的贷款产品、利率政策和提前还款规定可能有所不同',
    'terms.disclaimer.item3': '本计算器不保证计算结果的准确性，不对因使用或依赖计算结果造成的任何损失负责',
    'terms.disclaimer.item4': '在进行任何财务决策前，建议咨询专业的财务顾问或您的贷款银行',
    'terms.restrictions.title': '3. 使用限制',
    'terms.restrictions.intro': '您同意在使用本服务时：',
    'terms.restrictions.item1': '不将本服务用于任何非法目的',
    'terms.restrictions.item2': '不尝试干扰或破坏本服务的正常运行',
    'terms.restrictions.item3': '不提供虚假或误导性的贷款信息',
    'terms.ip.title': '4. 知识产权',
    'terms.ip.content': '本服务的代码、设计、内容等知识产权归作者所有。未经授权，不得用于商业用途。',
    'terms.serviceChanges.title': '5. 服务变更',
    'terms.serviceChanges.content': '我们保留随时修改、暂停或终止本服务的权利，恕不另行通知。',
    'terms.contact.title': '6. 联系方式',
    'terms.contact.content': '如有任何问题或建议，请通过网站反馈功能联系我们。',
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
    
    'detail.loadMore': 'Load More',
    'detail.showingAll': 'Showing all {total} entries',
    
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

    // Hero
    'hero.tagline': 'Smart Loan Planning, At a Glance',
    'hero.title': 'How Much Can You Save?',
    'hero.subtitle': 'Supports equal principal & interest, custom prepayment plans, and precise interest savings calculations. All computed locally in your browser. No sign-up, no data collected.',
    'hero.cta': 'Start Calculating',
    'hero.feature.1': 'Two Repayment Methods',
    'hero.feature.2': 'Custom Prepayment',
    'hero.feature.3': 'Inflation Analysis',
    'hero.feature.4': 'Completely Free',

    // 错误
    'error.title': 'Oops!',
    'error.message': 'Something went wrong. Please refresh the page to try again.',
    'error.reload': 'Refresh Page',

    // Privacy Policy
    'privacy.title': 'Privacy Policy',
    'privacy.lastUpdated': 'Last updated: February 26, 2026',
    'privacy.infoCollection.title': '1. Information Collection',
    'privacy.infoCollection.content1': 'This calculator <strong>does not collect, store, or transmit</strong> any of your personal information. All calculations are performed locally in your browser, and data is not sent to any server.',
    'privacy.infoCollection.content2': 'We use URL parameters to save your calculation settings for easy sharing and return. This data is stored only in your browser address bar.',
    'privacy.cookies.title': '2. Cookie Usage',
    'privacy.cookies.content': 'This website does not use cookies or any tracking technologies.',
    'privacy.thirdParty.title': '3. Third-Party Services',
    'privacy.thirdParty.content': 'This website is deployed on Cloudflare Workers. Cloudflare may collect certain technical data according to its privacy policy. For details, please refer to the <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener" class="text-purple-600 hover:underline">Cloudflare Privacy Policy</a>.',
    'privacy.security.title': '4. Data Security',
    'privacy.security.content': 'Since all calculations are performed locally on your device, your data remains secure and is never transmitted or stored.',
    'privacy.changes.title': '5. Privacy Policy Changes',
    'privacy.changes.content': 'We may update this privacy policy from time to time. Any changes will be posted on this page.',

    // Terms of Use
    'terms.title': 'Terms of Use',
    'terms.lastUpdated': 'Last updated: February 26, 2026',
    'terms.service.title': '1. Service Description',
    'terms.service.content': 'This Loan Early Repayment Calculator (hereinafter referred to as "the Service") is a free online tool designed to help users calculate interest savings from early loan repayment.',
    'terms.disclaimer.title': '2. Disclaimer',
    'terms.disclaimer.important': 'Important: ',
    'terms.disclaimer.intro': 'The calculation results provided by this calculator are for reference only and do not constitute financial, legal, or professional advice.',
    'terms.disclaimer.item1': 'Actual repayment amounts are subject to your loan contract with the bank and the bank\'s published data',
    'terms.disclaimer.item2': 'Different banks may have different loan products, interest rate policies, and early repayment regulations',
    'terms.disclaimer.item3': 'This calculator does not guarantee the accuracy of calculation results and is not liable for any losses resulting from the use of or reliance on the calculation results',
    'terms.disclaimer.item4': 'Before making any financial decisions, it is recommended to consult a professional financial advisor or your lending bank',
    'terms.restrictions.title': '3. Usage Restrictions',
    'terms.restrictions.intro': 'You agree that when using this service:',
    'terms.restrictions.item1': 'Do not use this service for any illegal purposes',
    'terms.restrictions.item2': 'Do not attempt to interfere with or disrupt the normal operation of this service',
    'terms.restrictions.item3': 'Do not provide false or misleading loan information',
    'terms.ip.title': '4. Intellectual Property',
    'terms.ip.content': 'The intellectual property rights of the code, design, content, etc. of this service belong to the owner. Unauthorized use for commercial purposes is prohibited.',
    'terms.serviceChanges.title': '5. Service Changes',
    'terms.serviceChanges.content': 'We reserve the right to modify, suspend, or terminate this service at any time without prior notice.',
    'terms.contact.title': '6. Contact Information',
    'terms.contact.content': 'If you have any questions or suggestions, please contact us through the website feedback feature.',
  },
} as const;
