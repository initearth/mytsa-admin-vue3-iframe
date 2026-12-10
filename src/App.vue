<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AdminHeader from './components/AdminHeader.vue'
import AdminSide from './components/AdminSide.vue'
import TabFrame from './components/TabFrame.vue'
import ThemeDrawer from './components/ThemeDrawer.vue'
import { getAppConfigUrl } from './shared/app.config'
import { clearToken, getToken } from './shared/auth'
import { clearTabSession } from './shared/tab.session'
import { syncThemeToIframes } from './shared/theme'
import { useTheme } from './composables/useTheme'
import { useTabs } from './composables/useTabs'

const authed = ref(Boolean(getToken()))
const collapsed = ref(false)
const themeDrawerVisible = ref(false)
const tabFrame = ref(null)
const bodyRef = ref(null)
const menuTree = ref([])
const defaultTab = ref(null)
const menuReady = ref(false)
const appConfig = ref({})
const userInfo = ref({})

const siteTitle = computed(() => appConfig.value.site?.title || '')

const { theme } = useTheme()
const {
  tabs,
  activeId,
  activeTab,
  openMenu,
  activateTab,
  closeTab,
  closeOtherTabs,
  closeRightTabs,
  closeAllTabs
} = useTabs(defaultTab)

async function loadJson(url, method = 'GET') {
  const response = await fetch(url, { method })
  if (!response.ok) throw new Error(`请求 ${url} 失败：${response.status}`)
  return response.json()
}

async function loadAppConfig() {
  appConfig.value = await loadJson(getAppConfigUrl())
}

async function loadMenuData() {
  const menuConfig = appConfig.value.menu
  const data = await loadJson(menuConfig.data, menuConfig.method)

  defaultTab.value = data.defaultTab || null
  menuTree.value = Array.isArray(data.menuTree) ? data.menuTree : []
  menuReady.value = true
}

async function loadUserInfo() {
  const userConfig = appConfig.value.user
  userInfo.value = userConfig.fallback || {}

  if (!userConfig.api) return

  try {
    const data = await loadJson(userConfig.api, userConfig.method)
    userInfo.value = data && typeof data === 'object' && data.data ? data.data : data
  } catch (error) {
    console.warn('[user] 加载用户信息失败：', error)
  }
}

function syncFrames() {
  const frames = tabFrame.value && tabFrame.value.getFrameEls
    ? tabFrame.value.getFrameEls()
    : {}
  syncThemeToIframes(frames, theme)
}

function onThemeReady(event) {
  if (event.origin !== window.location.origin) return
  if (event.source === window && event.source !== window.parent) return

  const data = event.data || {}
  if (data.type !== 'mytsa-theme-ready') return
  syncFrames()
}

function handleLogout() {
  clearToken()
  clearTabSession()
  const loginUrl = appConfig.value.routes?.login
  if (loginUrl) window.location.replace(loginUrl)
}

function handleRefresh() {
  if (tabFrame.value) tabFrame.value.refreshActive(activeId.value)
}

onMounted(async () => {
  try {
    await loadAppConfig()
  } catch (error) {
    console.error('[app] 加载全局配置失败：', error)
    menuReady.value = true
    return
  }

  if (!authed.value) {
    const loginUrl = appConfig.value.routes?.login
    if (loginUrl) window.location.replace(loginUrl)
    return
  }

  try {
    await Promise.all([loadMenuData(), loadUserInfo()])
  } catch (error) {
    console.error('[app] 初始化应用数据失败：', error)
    menuReady.value = true
  }

  window.addEventListener('message', onThemeReady)

  nextTick(() => {
    if (window.layui && window.layui.use) {
      window.layui.use(['element'], function () {
        window.layui.element.render()
      })
    }
    syncFrames()
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('message', onThemeReady)
})

watch(
  theme,
  () => {
    nextTick(syncFrames)
  },
  { deep: true }
)

watch([activeTab, siteTitle], ([tab, title]) => {
  document.title = tab ? `${tab.title} - ${title}` : title
}, { immediate: true })
</script>

<template>
  <div
    v-if="authed && menuReady"
    class="layui-layout layui-layout-admin app-layout"
    :class="{ 'is-collapsed': collapsed, 'no-tabs': !theme.showTabs }"
  >
    <AdminHeader
      :collapsed="collapsed"
      :user="userInfo || {}"
      @toggle="collapsed = !collapsed"
      @refresh="handleRefresh"
      @open-theme="themeDrawerVisible = true"
      @logout="handleLogout"
    />

    <AdminSide
      :logo="appConfig.logo"
      :menu-tree="menuTree"
      :active-tab-id="activeId"
      :collapsed="collapsed"
      @menu-select="openMenu"
    />

    <div ref="bodyRef" class="layui-body"></div>

    <TabFrame
      ref="tabFrame"
      :teleport-target="bodyRef"
      :tabs="tabs"
      :active-id="activeId"
      :theme="theme"
      :show-tabs="theme.showTabs"
      @activate="activateTab"
      @close="closeTab"
      @close-others="closeOtherTabs"
      @close-right="closeRightTabs"
      @close-all="closeAllTabs"
    />

    <div class="admin-cover" @click="collapsed = false"></div>

    <ThemeDrawer
      v-if="themeDrawerVisible"
      :theme="theme"
      @close="themeDrawerVisible = false"
    />
  </div>
</template>
