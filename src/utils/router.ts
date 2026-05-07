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

    const pathParts = path.split('/').filter(Boolean)
    const locale = (pathParts[0] === 'zh' || pathParts[0] === 'en') ? pathParts[0] : 'zh'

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

  public push(route: { locale?: string; query?: Record<string, string | number> }) {
    const newLocale = route.locale !== undefined ? route.locale : this.currentRoute.locale
    const newQuery = route.query ?? this.currentRoute.query

    const localePrefix = newLocale === 'zh' ? '' : `/${newLocale}`
    const queryString = Object.keys(newQuery).length > 0
      ? '?' + new URLSearchParams(newQuery as Record<string, string>).toString()
      : ''

    const newPath = localePrefix ? `${localePrefix}${queryString}` : `/${queryString}`

    window.history.pushState({ locale: newLocale, query: newQuery }, '', newPath)
    this.currentRoute = { locale: newLocale, query: newQuery as Record<string, string> }
    this.notifyListeners()
  }

  public replace(route: { query?: Record<string, string | number> }) {
    const newQuery = route.query ?? this.currentRoute.query
    const currentLocale = this.currentRoute.locale

    const localePrefix = currentLocale === 'zh' ? '' : `/${currentLocale}`
    const queryString = Object.keys(newQuery).length > 0
      ? '?' + new URLSearchParams(newQuery as Record<string, string>).toString()
      : ''

    const newPath = localePrefix ? `${localePrefix}${queryString}` : `/${queryString}`

    window.history.replaceState({ locale: currentLocale, query: newQuery }, '', newPath)
    this.currentRoute = { locale: currentLocale, query: newQuery as Record<string, string> }
    this.notifyListeners()
  }

  public subscribe(listener: RouteListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }
}

let routerInstance: Router | null = null

export function getRouter(): Router {
  if (!routerInstance) {
    routerInstance = new Router()
  }
  return routerInstance
}
