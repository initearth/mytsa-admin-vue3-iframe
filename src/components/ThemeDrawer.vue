<script setup>
import { nextTick, onMounted } from 'vue'
import { DEFAULT_THEME, PRESET_COLORS } from '../shared/theme'

const props = defineProps({
  theme: {
    type: Object,
    required: true
  }
})

defineEmits(['close'])

function renderForm() {
  if (window.layui && window.layui.use) {
    window.layui.use(['form'], function () {
      window.layui.form.render()
    })
  }
}

function pickColor(item) {
  props.theme.primary = item.color
  props.theme.primaryName = item.name
}

function setDarkMode(checked) {
  props.theme.mode = checked ? 'dark' : 'light'
  props.theme.header = checked ? 'dark' : 'light'
  nextTick(renderForm)
}

function reset() {
  Object.assign(props.theme, DEFAULT_THEME)
  nextTick(renderForm)
}

onMounted(() => {
  nextTick(renderForm)
})
</script>

<template>
  <div class="theme-drawer-mask" @click="$emit('close')"></div>
  <aside class="theme-drawer">
    <div class="theme-drawer-header">
      <span>主题设置</span>
      <i class="layui-icon layui-icon-close theme-drawer-close" @click="$emit('close')"></i>
    </div>

    <div class="theme-drawer-body layui-form" lay-filter="theme-form">
      <div class="theme-section">
        <h4>主题色</h4>
        <div class="color-list">
          <button
            v-for="item in PRESET_COLORS"
            :key="item.name"
            type="button"
            class="color-dot"
            :class="{ 'is-active': theme.primaryName === item.name || theme.primary === item.color }"
            :style="{ background: item.color }"
            :title="item.name"
            @click="pickColor(item)"
          ></button>
        </div>
      </div>

      <div class="theme-section">
        <h4>显示模式</h4>
        <div class="theme-row">
          <span class="theme-row-label">暗黑模式</span>
          <input
            type="checkbox"
            name="dark-mode"
            lay-skin="switch"
            lay-text="Dark|Light"
            :checked="theme.mode === 'dark'"
            @change="setDarkMode($event.target.checked)"
          />
        </div>
        <div class="theme-row">
          <span class="theme-row-label">紧凑标签</span>
          <input
            type="checkbox"
            name="compact"
            lay-skin="switch"
            lay-text="开|关"
            :checked="theme.compact"
            @change="theme.compact = $event.target.checked"
          />
        </div>
        <div class="theme-row">
          <span class="theme-row-label">显示标签页</span>
          <input
            type="checkbox"
            name="show-tabs"
            lay-skin="switch"
            lay-text="开|关"
            :checked="theme.showTabs"
            @change="theme.showTabs = $event.target.checked"
          />
        </div>
      </div>

      <div class="theme-section">
        <h4>布局风格</h4>
        <div class="theme-row">
          <span class="theme-row-label">侧栏风格</span>
          <select v-model="theme.sidebar">
            <option value="dark">深色</option>
            <option value="light">浅色</option>
          </select>
        </div>
        <div class="theme-row">
          <span class="theme-row-label">顶栏风格</span>
          <select v-model="theme.header">
            <option value="light">浅色</option>
            <option value="dark">深色</option>
          </select>
        </div>
        <div class="theme-row">
          <span class="theme-row-label">圆角</span>
          <select v-model.number="theme.radius">
            <option :value="0">0</option>
            <option :value="4">4px</option>
            <option :value="8">8px</option>
            <option :value="12">12px</option>
          </select>
        </div>
      </div>

      <button class="layui-btn layui-btn-primary layui-btn-fluid theme-reset" @click="reset">
        恢复默认主题
      </button>
    </div>
  </aside>
</template>
