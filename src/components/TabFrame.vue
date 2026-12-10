<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { injectThemeToIframe, syncThemeToIframes } from '../shared/theme'

const props = defineProps({
  tabs: {
    type: Array,
    default: () => []
  },
  activeId: {
    type: String,
    default: ''
  },
  theme: {
    type: Object,
    required: true
  },
  showTabs: {
    type: Boolean,
    default: true
  },
  teleportTarget: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['activate', 'close', 'close-others', 'close-right', 'close-all'])

const frameEls = ref({})
const titleRef = ref(null)
const contextMenuVisible = ref(false)
const contextRef = ref(null)
const tabContextVisible = ref(false)
const tabContextTabId = ref('')
const tabContextPosition = ref({ x: 0, y: 0 })
let contextCloseTimer = null

function cancelContextClose() {
  clearTimeout(contextCloseTimer)
}

function openContextMenu() {
  cancelContextClose()
  contextMenuVisible.value = true
}

function closeContextMenu() {
  cancelContextClose()
  contextMenuVisible.value = false
}

function scheduleContextClose(event) {
  if (
    event &&
    event.relatedTarget &&
    contextRef.value &&
    contextRef.value.contains(event.relatedTarget)
  ) {
    return
  }

  cancelContextClose()
  contextCloseTimer = setTimeout(() => {
    contextMenuVisible.value = false
  }, 200)
}

function closeTabContextMenu() {
  tabContextVisible.value = false
}

function openTabContextMenu(event, id) {
  closeContextMenu()
  tabContextTabId.value = id

  const menuWidth = 150
  const menuHeight = 160
  tabContextPosition.value = {
    x: Math.max(0, Math.min(event.clientX, window.innerWidth - menuWidth)),
    y: Math.max(0, Math.min(event.clientY, window.innerHeight - menuHeight))
  }
  tabContextVisible.value = true
}

function onDocumentClick() {
  closeContextMenu()
  closeTabContextMenu()
}

function onDocumentKeydown(event) {
  if (event.key !== 'Escape') return
  closeContextMenu()
  closeTabContextMenu()
}

function runContextAction(action, id = props.activeId) {
  if (action === 'close') emit('close', id)
  if (action === 'close-others') emit('close-others', id)
  if (action === 'close-right') emit('close-right', id)
  if (action === 'close-all') emit('close-all')

  closeContextMenu()
  closeTabContextMenu()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onDocumentKeydown)
  cancelContextClose()
})

function scrollTabs(direction) {
  if (titleRef.value) titleRef.value.scrollLeft += direction * 160
}

function setFrameRef(id, element) {
  if (element) {
    frameEls.value[id] = element
  } else {
    delete frameEls.value[id]
  }
}

function onFrameLoad(tab, event) {
  const iframe = event.target
  iframe.style.opacity = '1'
  injectThemeToIframe(iframe, props.theme)
}

function refreshActive(id) {
  const iframe = frameEls.value[id]
  if (!iframe) return

  iframe.style.opacity = '0'
  try {
    iframe.contentWindow.location.reload()
  } catch (error) {
    iframe.src = iframe.src
  }
}

watch(
  () => props.theme,
  () => {
    syncThemeToIframes(frameEls.value, props.theme)
  },
  { deep: true }
)

defineExpose({
  getFrameEls: () => frameEls.value,
  refreshActive
})
</script>

<template>
  <div class="layui-tab layui-tab-card admin-tab" :class="{ 'no-tabs': !showTabs }" lay-filter="content">
    <template v-if="showTabs">
      <div class="admin-tabs-control admin-tabs-prev" title="向左滚动" @click="scrollTabs(-1)">
        <i class="layui-icon layui-icon-left"></i>
      </div>

      <ul ref="titleRef" class="layui-tab-title">
        <li
          v-for="tab in tabs"
          :key="tab.id"
          :class="{ 'layui-this': tab.id === activeId }"
          @click="emit('activate', tab.id)"
          @contextmenu.prevent="openTabContextMenu($event, tab.id)"
        >
          {{ tab.title }}
          <i
            v-if="tab.closable !== false"
            class="layui-icon layui-icon-close layui-tab-close tab-close"
            title="关闭当前"
            @click.stop="emit('close', tab.id)"
          ></i>
        </li>
      </ul>

      <div class="admin-tabs-control admin-tabs-next" title="向右滚动" @click="scrollTabs(1)">
        <i class="layui-icon layui-icon-right"></i>
      </div>

      <div
        ref="contextRef"
        class="admin-tabs-control admin-tabs-down"
        :class="{ 'is-open': contextMenuVisible }"
        title="标签操作"
        :aria-expanded="contextMenuVisible ? 'true' : 'false'"
        @mouseenter="openContextMenu"
        @mouseleave="scheduleContextClose"
        @click.stop="openContextMenu"
      >
        <i class="layui-icon layui-icon-triangle-d"></i>
        <ul class="layui-nav layadmin-tabs-select">
          <li class="layui-nav-item">
            <a href="javascript:;"></a>
            <dl
              class="layui-nav-child"
              :class="{ 'is-open': contextMenuVisible }"
              @mouseenter="openContextMenu"
              @mouseleave="scheduleContextClose"
            >
              <dd><a href="javascript:;" @click.stop.prevent="runContextAction('close')">关闭当前标签页</a></dd>
              <dd><a href="javascript:;" @click.stop.prevent="runContextAction('close-others')">关闭其它标签页</a></dd>
              <dd><a href="javascript:;" @click.stop.prevent="runContextAction('close-right')">关闭右侧标签页</a></dd>
              <dd><a href="javascript:;" @click.stop.prevent="runContextAction('close-all')">关闭全部标签页</a></dd>
            </dl>
          </li>
        </ul>
      </div>

      <ul
        v-if="tabContextVisible"
        class="layui-nav layadmin-tabs-select tab-context-menu"
        :style="{ left: `${tabContextPosition.x}px`, top: `${tabContextPosition.y}px` }"
        @contextmenu.prevent.stop
      >
        <li class="layui-nav-item">
          <dl class="layui-nav-child is-open">
            <dd>
              <a href="javascript:;" @click.stop.prevent="runContextAction('close', tabContextTabId)">关闭当前标签页</a>
            </dd>
            <dd>
              <a href="javascript:;" @click.stop.prevent="runContextAction('close-others', tabContextTabId)">关闭其它标签页</a>
            </dd>
            <dd>
              <a href="javascript:;" @click.stop.prevent="runContextAction('close-right', tabContextTabId)">关闭右侧标签页</a>
            </dd>
            <dd>
              <a href="javascript:;" @click.stop.prevent="runContextAction('close-all', tabContextTabId)">关闭全部标签页</a>
            </dd>
          </dl>
        </li>
      </ul>
    </template>

    <Teleport v-if="teleportTarget" :to="teleportTarget">
      <div class="layui-tab-content admin-tab-content">
        <div
          v-for="tab in tabs"
          :key="tab.id"
          class="layui-tab-item"
          :class="{ 'layui-show': tab.id === activeId }"
        >
          <iframe
            :ref="(element) => setFrameRef(tab.id, element)"
            class="admin-frame"
            :data-frameid="tab.id"
            :src="tab.loaded ? tab.url : undefined"
            @load="onFrameLoad(tab, $event)"
          ></iframe>
        </div>
      </div>
    </Teleport>
  </div>
</template>
