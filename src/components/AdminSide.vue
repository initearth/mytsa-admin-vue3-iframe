<script setup>
import { onBeforeUnmount, ref } from 'vue'

defineProps({
  logo: {
    type: Object,
    default: () => ({})
  },
  menuTree: {
    type: Array,
    default: () => []
  },
  activeTabId: {
    type: String,
    default: ''
  },
  collapsed: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['menu-select'])

const openGroupId = ref('')
let closeTimer = null

function openFlyout(id) {
  clearTimeout(closeTimer)
  openGroupId.value = id
}

function cancelClose() {
  clearTimeout(closeTimer)
}

function scheduleClose() {
  clearTimeout(closeTimer)
  closeTimer = setTimeout(() => {
    openGroupId.value = ''
  }, 200)
}

function selectMenu(item) {
  openGroupId.value = ''
  emit('menu-select', item)
}

onBeforeUnmount(() => clearTimeout(closeTimer))
</script>

<template>
  <div class="layui-side layui-bg-black layui-side-menu">
    <div class="layui-side-scroll">
      <div class="layui-logo" :title="logo.title || 'MyTSA Admin'">
        <img
          v-if="logo.image"
          class="side-logo-image"
          :src="logo.image"
          :alt="logo.title || 'Logo'"
        />
        <i v-else :class="logo.icon || 'layui-icon layui-icon-console'"></i>
        <span class="side-title">{{ logo.title || 'MyTSA Admin' }}</span>
      </div>

      <ul class="layui-nav layui-nav-tree admin-side-nav" lay-filter="admin-menu">
        <li
          v-for="group in menuTree"
          :key="group.id"
          class="layui-nav-item layui-nav-itemed"
          :class="{
            'flyout-open': openGroupId === group.id,
            'is-active': group.children && group.children.some((item) => item.id === activeTabId)
          }"
          @mouseenter="openFlyout(group.id)"
          @mouseleave="scheduleClose"
        >
          <a href="javascript:;">
            <i :class="group.icon"></i>
            <span class="side-title">{{ group.title }}</span>
          </a>
          <dl class="layui-nav-child" @mouseenter="cancelClose" @mouseleave="scheduleClose">
            <dd
              v-for="item in group.children"
              :key="item.id"
              :class="{ 'layui-this': activeTabId === item.id }"
            >
              <a href="javascript:;" @click.prevent="selectMenu(item)">
                <i :class="item.icon"></i>
                <span class="side-title">{{ item.title }}</span>
              </a>
            </dd>
          </dl>
        </li>
      </ul>
    </div>
  </div>
</template>
