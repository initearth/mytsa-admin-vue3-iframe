<script setup>
import { computed } from 'vue'

const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  },
  user: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['toggle', 'refresh', 'open-theme', 'logout'])

const menus = computed(() => (Array.isArray(props.user.menus) ? props.user.menus : []))

function handleMenuAction(item) {
  if (!item || !item.action) return
  if (['toggle', 'refresh', 'open-theme', 'logout'].includes(item.action)) {
    emit(item.action)
  }
}
</script>

<template>
  <div class="layui-header">
    <ul class="layui-nav layui-layout-left" lay-filter="admin-header-left">
      <li class="layui-nav-item">
        <a href="javascript:;" title="折叠菜单" @click.prevent="$emit('toggle')">
          <i class="layui-icon layui-icon-shrink-right header-icon"></i>
        </a>
      </li>
      <li class="layui-nav-item">
        <a href="javascript:;" title="刷新当前页" @click.prevent="$emit('refresh')">
          <i class="layui-icon layui-icon-refresh header-icon"></i>
        </a>
      </li>
    </ul>

    <ul class="layui-nav layui-layout-right" lay-filter="admin-header-right">
      <li class="layui-nav-item">
        <a href="javascript:;" class="header-user-link">
          <span v-if="user.avatarImage" class="header-user-avatar header-user-avatar-image">
            <img :src="user.avatarImage" :alt="user.name || '用户头像'" />
          </span>
          <span v-else class="header-user-avatar">{{ user.avatar || (user.name || '管').charAt(0) }}</span>
          <span class="header-user-meta">
            <span class="header-user-name">{{ user.name || '管理员' }}</span>
            <span class="header-user-role">{{ user.role || '超级管理员' }}</span>
          </span>
        </a>
        <dl class="layui-nav-child">
          <dd v-for="item in menus" :key="item.action || item.title">
            <a href="javascript:;" @click.prevent="handleMenuAction(item)">{{ item.title }}</a>
          </dd>
        </dl>
      </li>
      <li class="layui-nav-item">
        <a href="javascript:;" title="主题设置" @click.prevent="$emit('open-theme')">
          <i class="layui-icon layui-icon-theme header-icon"></i>
          <span style="margin-left: 6px;">主题</span>
        </a>
      </li>
    </ul>
  </div>
</template>
