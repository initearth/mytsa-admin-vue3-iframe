const DEFAULT_CONFIG_URL = './api/mytsa.config.json'

export function getAppConfigUrl() {
  if (typeof window === 'undefined' || !window.MYTSA_CONFIG) return DEFAULT_CONFIG_URL

  const configUrl = window.MYTSA_CONFIG.configUrl
  return typeof configUrl === 'string' && configUrl.trim() ? configUrl.trim() : DEFAULT_CONFIG_URL
}
