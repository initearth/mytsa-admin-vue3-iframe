const DEFAULT_CONFIG_URL = './api/mytsa.config.json'

function resolveAppUrl(url) {
  if (/^([a-z][a-z\d+.-]*:|\/\/|\/)/i.test(url)) return url
  const rootUrl = window.MYTSA_CONFIG && window.MYTSA_CONFIG.rootUrl
  if (rootUrl) {
    try {
      return new URL(url, rootUrl).href
    } catch (error) {}
  }
  return url
}

export function getAppConfigUrl() {
  if (typeof window === 'undefined' || !window.MYTSA_CONFIG) return DEFAULT_CONFIG_URL

  const configUrl = window.MYTSA_CONFIG.configUrl
  const resolved = typeof configUrl === 'string' && configUrl.trim() ? configUrl.trim() : DEFAULT_CONFIG_URL
  return resolveAppUrl(resolved)
}
