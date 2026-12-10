const TABS_KEY = 'mytsa-vue3-tabs'
const ACTIVE_KEY = 'mytsa-vue3-active-tab'

export function loadTabSession() {
  try {
    const tabs = JSON.parse(sessionStorage.getItem(TABS_KEY) || 'null')
    const activeId = sessionStorage.getItem(ACTIVE_KEY)
    if (!Array.isArray(tabs) || !tabs.length) return { tabs: null, activeId: null }
    return { tabs, activeId }
  } catch (error) {
    return { tabs: null, activeId: null }
  }
}

export function saveTabSession(tabs, activeId) {
  try {
    sessionStorage.setItem(TABS_KEY, JSON.stringify(tabs))
    if (activeId) sessionStorage.setItem(ACTIVE_KEY, activeId)
  } catch (error) {
    console.warn('[tabs] 保存会话失败：', error)
  }
}

export function clearTabSession() {
  try {
    sessionStorage.removeItem(TABS_KEY)
    sessionStorage.removeItem(ACTIVE_KEY)
  } catch (error) {
    console.warn('[tabs] 清除会话失败：', error)
  }
}
