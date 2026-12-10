<script setup>
defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle', 'refresh', 'open-theme', 'logout'])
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
          <span class="header-user-avatar">管</span>
          <span class="header-user-meta">
            <span class="header-user-name">管理员</span>
            <span class="header-user-role">超级管理员</span>
          </span>
        </a>
        <dl class="layui-nav-child">
          <dd><a href="javascript:;" @click.prevent="$emit('open-theme')">主题设置</a></dd>
          <dd><a href="javascript:;" @click.prevent="$emit('logout')">退出登录</a></dd>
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
