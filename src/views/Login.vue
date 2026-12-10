<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import http, { httpRuntime } from '../shared/http'
import { useTheme } from '../composables/useTheme'
import { mockLogin, setToken } from '../shared/auth'

const username = ref('')
const password = ref('')
const alertText = ref('')
const submitting = ref(false)
const layerApi = ref(null)
const appConfig = ref({})
const brandTitle = computed(() => appConfig.value.site?.title || '')
const brandLogo = computed(() => appConfig.value.logo || {})

const { theme } = useTheme()

watch(brandTitle, (title) => {
  if (title) document.title = `登录 - ${title}`
})

watch(
  () => theme.primary,
  (primary) => {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', primary)
  },
  { immediate: true }
)

function fillDemo() {
  username.value = 'admin'
  password.value = '123456'
  alertText.value = ''
}

function getSafeRedirect() {
  const value = new URLSearchParams(window.location.search).get('redirect')
  if (!value) return ''
  try {
    const url = new URL(value, window.location.href)
    if (url.origin === window.location.origin) return url.href
  } catch (error) {}
  return ''
}

async function handleSubmit() {
  if (submitting.value) return
  alertText.value = ''

  try {
    const loginConfig = http.getConfig()?.api?.login || {}
    if (loginConfig.url) {
      await http.login(username.value.trim(), password.value.trim())
    } else {
      const { token } = await mockLogin(username.value.trim(), password.value.trim())
      setToken(token)
    }

    submitting.value = true
    layerApi.value?.msg('登录成功', { icon: 1, time: 600 }, () => {
      const indexUrl = httpRuntime.resolveAppUrl(appConfig.value.routes?.index || './index.html')
      window.location.href = getSafeRedirect() || indexUrl
    })
  } catch (error) {
    alertText.value = error?.message || '账号或密码错误，演示账号：admin / 123456'
    layerApi.value?.msg(alertText.value, { icon: 2 })
  }
}

onMounted(async () => {
  try {
    await http.init()
    appConfig.value = http.getConfig() || {}
  } catch (error) {
    console.warn('[login] 加载全局配置失败：', error)
  }

  const layui = window.layui
  if (!layui || !layui.use) return

  layui.use(['form', 'layer'], function () {
    layui.form.render()
    layerApi.value = layui.layer
  })
})
</script>

<template>
  <div class="login-page">
    <div class="login-shell layui-row">
      <div class="login-intro layui-col-sm6 layui-hide-xs">
        <div class="brand">
          <div class="brand-mark">
            <img
              v-if="brandLogo.image"
              class="brand-logo-image"
              :src="brandLogo.image"
              :alt="brandTitle"
            />
            <i v-else :class="brandLogo.icon || 'layui-icon layui-icon-console'"></i>
          </div>
          <span>{{ brandTitle }}</span>
        </div>
        <div class="intro-copy">
          <h1>简洁可靠的<br />后台管理模板</h1>
          <p>Vue 3 管理主框架，layui 承载原生页面，主题通过父窗口统一注入并联动 iframe。</p>
          <div class="intro-tags">
            <span>Vue 3</span>
            <span>layui</span>
            <span>iframe</span>
            <span>Theme Sync</span>
          </div>
        </div>
        <div>© 2026 MyTSA</div>
      </div>

      <div class="login-panel layui-col-sm6">
        <div class="form-box">
          <div class="form-title">
            <h2>账号登录</h2>
            <p>请输入账号和密码继续</p>
          </div>

          <form class="layui-form" lay-filter="login-form" @submit.prevent="handleSubmit">
            <div class="layui-form-item">
              <div class="layui-input-wrap">
                <div class="layui-input-prefix">
                  <i class="layui-icon layui-icon-username"></i>
                </div>
                <input
                  v-model="username"
                  type="text"
                  name="username"
                  required
                  lay-verify="required"
                  aria-label="账号"
                  placeholder="请输入账号"
                  autocomplete="username"
                  class="layui-input"
                />
              </div>
            </div>

            <div class="layui-form-item">
              <div class="layui-input-wrap">
                <div class="layui-input-prefix">
                  <i class="layui-icon layui-icon-password"></i>
                </div>
                <input
                  v-model="password"
                  type="password"
                  name="password"
                  required
                  lay-verify="required"
                  lay-affix="eye"
                  aria-label="密码"
                  placeholder="请输入密码"
                  autocomplete="current-password"
                  class="layui-input"
                />
              </div>
            </div>

            <div class="layui-form-item">
              <input type="checkbox" name="remember" lay-skin="primary" title="自动登录" checked />
            </div>

            <div class="login-alert" id="login-alert">{{ alertText }}</div>

            <button
              type="submit"
              class="layui-btn layui-btn-fluid login-submit layui-btn-mysta"
              :class="{ 'layui-btn-disabled': submitting }"
              :disabled="submitting"
            >
              {{ submitting ? '登录中...' : '登录' }}
            </button>
          </form>

          <button type="button" class="login-tip" id="fill-demo" @click="fillDemo">
            演示账号：admin / 123456（点击填充）
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
:root {
  --admin-primary: #16b8aa;
  --admin-primary-hover: #35c4b8;
  --admin-primary-active: #13a396;
  --admin-primary-soft: #e8f8f6;
  --admin-body-bg: #eef2f7;
  --admin-panel-bg: #ffffff;
  --admin-input-bg: #ffffff;
  --admin-text: #303133;
  --admin-muted: #8a94a6;
  --admin-border: #e5e7eb;
}

* {
  box-sizing: border-box;
}

html,
body {
  height: 100%;
  margin: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
  background:
    radial-gradient(circle at 15% 20%, rgba(22, 184, 170, 0.2), transparent 32%),
    radial-gradient(circle at 85% 80%, rgba(30, 159, 255, 0.16), transparent 30%),
    var(--admin-body-bg);
  color: var(--admin-text);
}

.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
}

.login-shell {
  width: min(1000px, 100%);
  min-height: 580px;
  overflow: hidden;
  border-radius: 18px;
  background: var(--admin-panel-bg);
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.18);
  display: flex;
}

.login-intro {
  position: relative;
  padding: 46px;
  color: #fff;
  background:
    radial-gradient(circle at 20% 15%, rgba(255, 255, 255, 0.24), transparent 24%),
    linear-gradient(150deg, var(--admin-primary-active), #17233a 78%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.login-intro::after {
  content: "";
  position: absolute;
  right: -90px;
  bottom: -90px;
  width: 280px;
  height: 280px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 50%;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.brand-mark {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 24px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.32);
}

.brand-logo-image {
  width: 26px;
  height: 26px;
  object-fit: contain;
}

.intro-copy {
  position: relative;
  z-index: 1;
}

.intro-copy h1 {
  margin: 0 0 18px;
  font-size: 34px;
  line-height: 1.3;
}

.intro-copy p {
  margin: 0;
  max-width: 330px;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.78);
}

.intro-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.intro-tags span {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.login-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 40px;
}

.form-box {
  width: 100%;
  max-width: 360px;
}

.form-title h2 {
  margin: 0 0 8px;
  font-size: 26px;
}

.form-title p {
  margin: 0 0 30px;
  color: var(--admin-muted);
}

.layui-form-item {
  margin-bottom: 20px;
}

.layui-input-wrap .layui-input {
  height: 46px;
  line-height: 46px;
  padding-left: 48px;
  border: 0 !important;
  border-radius: 10px;
  background: transparent;
  color: var(--admin-text);
}

.layui-input-wrap {
  border: 1px solid var(--admin-border);
  border-radius: 10px;
  background: transparent;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.layui-input-wrap:focus-within {
  border-color: var(--admin-primary);
  box-shadow: 0 0 0 1px var(--admin-primary-soft);
}

.layui-input-wrap .layui-input-prefix + .layui-input {
  padding-left: 48px;
}

.layui-input-wrap .layui-input-prefix,
.layui-input-wrap .layui-input-suffix {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  line-height: 1;
  color: var(--admin-muted);
}

.layui-input-wrap .layui-input-prefix .layui-icon,
.layui-input-wrap .layui-input-suffix .layui-icon {
  color: var(--admin-muted);
  font-size: 16px;
  line-height: 16px;
}

.layui-form-checkbox {
  margin-top: -2px;
}

.login-alert {
  min-height: 22px;
  margin: -6px 0 12px;
  color: #f56c6c;
  font-size: 13px;
}

.login-submit {
  height: 46px;
  border-radius: 10px;
  background: var(--admin-primary);
}

.login-submit:hover {
  background: var(--admin-primary-hover);
}

.layui-btn.layui-btn-mysta:not(.layui-btn-disabled) {
  border-color: var(--admin-primary) !important;
  background-color: var(--admin-primary) !important;
  color: #fff !important;
}

.layui-btn.layui-btn-mysta:not(.layui-btn-disabled):hover {
  border-color: var(--admin-primary-hover) !important;
  background-color: var(--admin-primary-hover) !important;
  color: #fff !important;
}

.layui-btn.layui-btn-mysta:not(.layui-btn-disabled):active {
  border-color: var(--admin-primary-active) !important;
  background-color: var(--admin-primary-active) !important;
  color: #fff !important;
}

.login-tip {
  display: block;
  width: 100%;
  margin-top: 20px;
  padding: 0;
  border: 0;
  background: none;
  text-align: center;
  color: var(--admin-muted);
  font-size: 12px;
  cursor: pointer;
}

.login-tip:hover {
  color: var(--admin-primary);
}

html[data-theme='dark'] .layui-form-checkbox {
  background-color: var(--admin-panel-bg);
  color: var(--admin-text);
}

html[data-theme='dark'] .layui-form-checkbox[lay-skin='primary'] {
  background-color: transparent;
  border-color: transparent !important;
}

html[data-theme='dark'] .layui-form-checkbox[lay-skin='primary'] > i {
  background-color: var(--admin-input-bg);
  border-color: var(--admin-border);
}

html[data-theme='dark'] .layui-form-checked[lay-skin='primary'] > i {
  background-color: var(--admin-primary);
  border-color: var(--admin-primary) !important;
  color: #fff;
}

html[data-theme='dark'] .layui-layer-msg,
html[data-theme='dark'] .layui-layer-hui {
  border-color: var(--admin-border);
  background-color: var(--admin-panel-bg);
  color: var(--admin-text);
}

html[data-theme='dark'] .layui-layer-title {
  border-bottom-color: var(--admin-border);
  background-color: var(--admin-panel-bg);
  color: var(--admin-text);
}

html[data-theme='dark'] .layui-layer-dialog .layui-layer-content {
  color: var(--admin-text);
}

html[data-theme='dark'] .layui-layer-btn a {
  border-color: var(--admin-border);
  background-color: var(--admin-panel-bg);
  color: var(--admin-text);
}

html[data-theme='dark'] .layui-layer-btn .layui-layer-btn0 {
  border-color: var(--admin-primary);
  background-color: var(--admin-primary);
  color: #fff;
}

@media (max-width: 900px) {
  .login-intro {
    display: none !important;
  }

  .login-panel {
    width: 100% !important;
  }
}

@media (max-width: 992px) {
  .login-shell {
    min-height: auto;
  }

  .login-panel {
    padding: 42px 28px;
  }
}

@media (max-width: 768px) {
  .login-page {
    padding: 16px;
  }

  .login-shell {
    border-radius: 14px;
  }
}
</style>
