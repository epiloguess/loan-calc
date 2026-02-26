export interface RouteState {
  locale: string
  query: Record<string, string>
}

type RouteListener = (route: RouteState) => void

class Router {
  private listeners: Set<RouteListener> = new Set()
  private currentRoute: RouteState

  constructor() {
    this.currentRoute = this.parseURL()
    this.setupPopstateListener()
  }

  private parseURL(): RouteState {
    const path = window.location.pathname
    const search = window.location.search

    // 解析 locale: /zh/, /en/, 或 /
    const pathParts = path.split('/').filter(Boolean)
    const locale = (pathParts[0] === 'zh' || pathParts[0] === 'en') ? pathParts[0] : 'zh'

    // 解析 query 参数
    const query: Record<string, string> = {}
    const params = new URLSearchParams(search)
    params.forEach((value, key) => {
      query[key] = value
    })

    return { locale, query }
  }

  private setupPopstateListener() {
    window.addEventListener('popstate', () => {
      this.currentRoute = this.parseURL()
      this.notifyListeners()
    })
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentRoute))
  }

  public getCurrentRoute(): RouteState {
    return { ...this.currentRoute }
  }

  public push(route: { locale?: string; query?: Record<string, string> }) {
    const newLocale = route.locale !== undefined ? route.locale : this.currentRoute.locale
    const newQuery = route.query ?? this.currentRoute.query

    // 构建 URL: 默认语言不加前缀
    const localePrefix = newLocale === 'zh' ? '' : `/${newLocale}`
    const queryString = Object.keys(newQuery).length > 0
      ? '?' + new URLSearchParams(newQuery).toString()
      : ''

    // 确保路径以 / 开头
    const newPath = localePrefix ? `${localePrefix}${queryString}` : `/${queryString}`

    window.history.pushState({ locale: newLocale, query: newQuery }, '', newPath)
    this.currentRoute = { locale: newLocale, query: newQuery }
    this.notifyListeners()
  }

  public replace(route: { query?: Record<string, string> }) {
    const newQuery = route.query ?? this.currentRoute.query
    const currentLocale = this.currentRoute.locale

    // 构建 URL: 默认语言不加前缀
    const localePrefix = currentLocale === 'zh' ? '' : `/${currentLocale}`
    const queryString = Object.keys(newQuery).length > 0
      ? '?' + new URLSearchParams(newQuery).toString()
      : ''

    // 确保路径以 / 开头
    const newPath = localePrefix ? `${localePrefix}${queryString}` : `/${queryString}`

    window.history.replaceState({ locale: currentLocale, query: newQuery }, '', newPath)
    this.currentRoute = { locale: currentLocale, query: newQuery }
    this.notifyListeners()
  }

  public subscribe(listener: RouteListener): () => void {
    this.listeners.add(listener)
    // 返回取消订阅函数（不立即调用，由调用者自行处理初始状态）
    return () => {
      this.listeners.delete(listener)
    }
  }
}

// 单例
let routerInstance: Router | null = null

export function getRouter(): Router {
  if (!routerInstance) {
    routerInstance = new Router()
  }
  return routerInstance
}
