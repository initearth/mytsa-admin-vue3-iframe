<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AdminHeader from './components/AdminHeader.vue'
import AdminSide from './components/AdminSide.vue'
import TabFrame from './components/TabFrame.vue'
import ThemeDrawer from './components/ThemeDrawer.vue'
import { clearToken, getToken } from './shared/auth'
import { menuTree } from './shared/menu.data'
import { clearTabSession } from './shared/tab.session'
import { syncThemeToIframes } from './shared/theme'
import { useTheme } from './composables/useTheme'
import { useTabs } from './composables/useTabs'

const authed = ref(Boolean(getToken()))
const collapsed = ref(false)
const themeDrawerVisible = ref(false)
const tabFrame = ref(null)
const bodyRef = ref(null)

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
} = useTabs()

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
  window.location.replace('./login.html')
}

function handleRefresh() {
  if (tabFrame.value) tabFrame.value.refreshActive(activeId.value)
}

onMounted(() => {
  if (!authed.value) {
    window.location.replace('./login.html')
    return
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

watch(activeTab, (tab) => {
  document.title = tab ? `${tab.title} - MyTSA Admin` : 'MyTSA Admin'
}, { immediate: true })
</script>

<template>
  <div
    v-if="authed"
    class="layui-layout layui-layout-admin app-layout"
    :class="{ 'is-collapsed': collapsed, 'no-tabs': !theme.showTabs }"
  >
    <AdminHeader
      :collapsed="collapsed"
      @toggle="collapsed = !collapsed"
      @refresh="handleRefresh"
      @open-theme="themeDrawerVisible = true"
      @logout="handleLogout"
    />

    <AdminSide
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
