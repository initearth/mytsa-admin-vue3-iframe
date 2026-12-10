import axios from 'axios'

const runtime = window.MYTSA_HTTP

if (!runtime || typeof runtime.createInstance !== 'function') {
  throw new Error('[http] 运行时 MYTSA_HTTP 未加载，请检查页面中的 static/runtime/http.js 引用')
}

const instance = runtime.createInstance(axios)

const http = Object.assign(instance, {
  init: runtime.init.bind(runtime),
  ensureInit: runtime.ensureInit.bind(runtime),
  getConfig: runtime.getConfig.bind(runtime),
  resolveAppUrl: runtime.resolveAppUrl.bind(runtime),
  getToken: runtime.getToken.bind(runtime),
  setToken: runtime.setToken.bind(runtime),
  clearToken: runtime.clearToken.bind(runtime),
  login: runtime.login.bind(runtime),
  logout: runtime.logout.bind(runtime),
  validateSession: runtime.validateSession.bind(runtime),
  setPermissions: runtime.setPermissions.bind(runtime),
  getPermissions: runtime.getPermissions.bind(runtime),
  hasPermission: runtime.hasPermission.bind(runtime),
  upload: runtime.upload.bind(runtime),
  download: runtime.download.bind(runtime),
  addRequestInterceptor: runtime.addRequestInterceptor.bind(runtime),
  addResponseInterceptor: runtime.addResponseInterceptor.bind(runtime),
  onUnauthorized: runtime.onUnauthorized.bind(runtime),
  getValueByPath: runtime.getValueByPath.bind(runtime),
  normalizeError: runtime.normalizeError.bind(runtime)
})

export const httpRuntime = runtime
export default http
