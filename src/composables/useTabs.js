import { computed, ref, watch } from 'vue'
import { defaultTab } from '../shared/menu.data'
import { loadTabSession, saveTabSession } from '../shared/tab.session'

export function useTabs() {
  const session = loadTabSession()
  const restoredTabs = Array.isArray(session.tabs) && session.tabs.length
    ? session.tabs.map((tab) => ({ ...tab, loaded: false }))
    : [{ ...defaultTab }]

  const tabs = ref(restoredTabs)
  const hasRestoredActive = restoredTabs.some((tab) => tab.id === session.activeId)
  const activeId = ref(hasRestoredActive ? session.activeId : restoredTabs[0].id)

  const activeTab = computed(() => tabs.value.find((tab) => tab.id === activeId.value) || null)

  function ensureLoaded(id) {
    const target = tabs.value.find((tab) => tab.id === id)
    if (target) target.loaded = true
  }

  function openMenu(menu) {
    if (!menu || !menu.url) return

    const existed = tabs.value.find((tab) => tab.id === menu.id)
    if (existed) {
      activateTab(menu.id)
      return
    }

    tabs.value.push({
      id: menu.id,
      title: menu.title,
      url: menu.url,
      closable: menu.closable !== false,
      loaded: true
    })
    activeId.value = menu.id
  }

  function activateTab(id) {
    ensureLoaded(id)
    activeId.value = id
  }

  function closeTab(id) {
    const target = tabs.value.find((tab) => tab.id === id)
    if (!target || target.closable === false) return

    const index = tabs.value.findIndex((tab) => tab.id === id)
    tabs.value.splice(index, 1)

    if (activeId.value !== id) return

    const next = tabs.value[index] || tabs.value[index - 1] || tabs.value[0]
    activeId.value = next ? next.id : null
    if (next) ensureLoaded(next.id)
  }

  function closeOtherTabs(id) {
    tabs.value = tabs.value.filter((tab) => tab.id === id || tab.closable === false)
    activeId.value = id
  }

  function closeRightTabs(id) {
    const index = tabs.value.findIndex((tab) => tab.id === id)
    if (index < 0) return

    tabs.value = tabs.value.filter((tab, currentIndex) => {
      return currentIndex <= index || tab.closable === false
    })
    activeId.value = id
    ensureLoaded(id)
  }

  function closeAllTabs() {
    const home = tabs.value.find((tab) => tab.closable === false) || { ...defaultTab }
    tabs.value = [{ ...home, loaded: true }]
    activeId.value = home.id
  }

  watch(activeId, (id) => {
    if (id) ensureLoaded(id)
  }, { immediate: true })

  watch([tabs, activeId], () => {
    const persisted = tabs.value.map(({ id, title, url, closable }) => ({
      id,
      title,
      url,
      closable
    }))
    saveTabSession(persisted, activeId.value)
  }, { deep: true })

  return {
    tabs,
    activeId,
    activeTab,
    openMenu,
    activateTab,
    closeTab,
    closeOtherTabs,
    closeRightTabs,
    closeAllTabs
  }
}
