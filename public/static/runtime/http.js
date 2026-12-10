(function (global) {
  'use strict'

  var DEFAULT_CONFIG_URL = './api/mytsa.config.json'
  var DEFAULT_TOKEN_KEY = 'mytsa-token'
  var DEFAULT_SUCCESS_CODES = [0, 200, '0', '200']

  var state = {
    config: null,
    configPromise: null,
    instance: null,
    instances: [],
    requestInterceptors: [],
    responseInterceptors: [],
    unauthorizedHandlers: [],
    permissions: [],
    session: null
  }

  function isAbsoluteUrl(url) {
    return /^([a-z][a-z\d+.-]*:|\/\/|\/)/i.test(String(url || ''))
  }

  function getRootUrl() {
    return global.MYTSA_CONFIG && global.MYTSA_CONFIG.rootUrl ? global.MYTSA_CONFIG.rootUrl : ''
  }

  function resolveAppUrl(url) {
    if (!url) return ''
    var value = String(url)
    if (isAbsoluteUrl(value)) return value
    var base = getRootUrl()
    if (base) {
      try {
        return new URL(value, base).href
      } catch (e) {}
    }
    try {
      return new URL(value, global.location.href).href
    } catch (e) {
      return value
    }
  }

  function getConfigUrl() {
    var configured = global.MYTSA_CONFIG && global.MYTSA_CONFIG.configUrl
    return resolveAppUrl(
      typeof configured === 'string' && configured.trim() ? configured.trim() : DEFAULT_CONFIG_URL
    )
  }

  function apiConfig() {
    return (state.config && state.config.api) || {}
  }

  function getStaticConfig() {
    return global.MYTSA_CONFIG || {}
  }

  function getAssetUrl(key) {
    var assets = getStaticConfig().assets || {}
    return assets[key] ? resolveAppUrl(assets[key]) : ''
  }

  function getRouteUrl(key) {
    var routes = getStaticConfig().routes || {}
    return routes[key] ? resolveAppUrl(routes[key]) : ''
  }

  function applyStaticOverrides(config) {
    var runtime = getStaticConfig()
    var routes = runtime.routes || {}
    var assets = runtime.assets || {}

    Object.keys(routes).forEach(function (key) {
      if (!routes[key]) return
      config.routes = config.routes || {}
      config.routes[key] = resolveAppUrl(routes[key])
    })

    if (assets.menu) {
      config.menu = config.menu || {}
      config.menu.data = resolveAppUrl(assets.menu)
    }

    if (assets.user) {
      config.user = config.user || {}
      config.user.api = resolveAppUrl(assets.user)
    }

    if (assets.logo && config.logo) {
      config.logo.image = resolveAppUrl(assets.logo)
    }

    if (assets.avatar && config.user) {
      config.user.avatarImage = resolveAppUrl(assets.avatar)
      if (config.user.fallback) config.user.fallback.avatarImage = config.user.avatarImage
    }

    if (assets.forbidden && config.iframeAuth) {
      config.iframeAuth.forbiddenUrl = resolveAppUrl(assets.forbidden)
    }
  }

  function init() {
    if (state.config) return Promise.resolve(state.config)
    if (state.configPromise) return state.configPromise

    state.configPromise = fetch(getConfigUrl())
      .then(function (response) {
        if (!response.ok) throw new Error('请求 ' + getConfigUrl() + ' 失败：' + response.status)
        return response.json()
      })
      .then(function (config) {
        state.config = config || {}
        applyStaticOverrides(state.config)
        state.configPromise = null
        return state.config
      })
      .catch(function (error) {
        state.configPromise = null
        throw error
      })

    return state.configPromise
  }

  function ensureInit() {
    return state.config ? Promise.resolve(state.config) : init()
  }

  function getConfig() {
    return state.config
  }

  function tokenKey() {
    return apiConfig().tokenKey || DEFAULT_TOKEN_KEY
  }

  function getToken() {
    try {
      return global.localStorage.getItem(tokenKey()) || ''
    } catch (e) {
      return ''
    }
  }

  function setToken(token) {
    try {
      if (token) global.localStorage.setItem(tokenKey(), token)
      else global.localStorage.removeItem(tokenKey())
    } catch (e) {}
    return token || ''
  }

  function clearToken() {
    return setToken('')
  }

  function getValueByPath(source, path) {
    if (!path) return source
    var parts = String(path).split('.').filter(Boolean)
    var current = source
    for (var i = 0; i < parts.length; i += 1) {
      if (current === null || current === undefined) return undefined
      current = current[parts[i]]
    }
    return current
  }

  function setHeader(config, key, value) {
    if (!config.headers) config.headers = {}
    if (typeof config.headers.set === 'function') config.headers.set(key, value)
    else config.headers[key] = value
  }

  function normalizeError(error, response) {
    var result = {
      status: (response && response.status) || (error && error.response && error.response.status) || 0,
      code: '',
      message: '请求失败',
      data: null,
      config: error && error.config ? error.config : null,
      raw: error
    }

    var payload = response ? response.data : error && error.response && error.response.data
    if (payload !== undefined && payload !== null) {
      if (typeof payload === 'object') {
        result.code = payload.code !== undefined ? payload.code : payload.errorCode || ''
        result.message = payload.message || payload.msg || payload.errorMessage || result.message
        result.data = payload.data !== undefined ? payload.data : payload
      } else {
        result.message = String(payload)
      }
    }
    if (error && error.message && result.message === '请求失败') result.message = error.message
    return result
  }

  function dispatchUnauthorized(error) {
    try {
      if (typeof CustomEvent === 'function') {
        global.dispatchEvent(new CustomEvent('mytsa:unauthorized', { detail: error }))
      }
    } catch (e) {}
    state.unauthorizedHandlers.forEach(function (handler) {
      try {
        handler(error)
      } catch (e) {}
    })
  }

  function isUnauthorized(error) {
    var statuses = apiConfig().unauthorizedStatuses || [401, 403]
    return statuses.some(function (item) {
      return String(item) === String(error.status) || String(item) === String(error.code)
    })
  }

  function isSuccessCode(code) {
    if (code === undefined || code === null) return true
    var successCodes = apiConfig().successCodes || DEFAULT_SUCCESS_CODES
    return successCodes.some(function (item) {
      return String(item) === String(code)
    })
  }

  function unwrapResponse(response, config) {
    var meta = (config && config.MYTSA) || {}
    if (meta.raw) return response

    var payload = response.data
    var dataField = apiConfig().dataField
    if (dataField && payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, dataField)) {
      payload = payload[dataField]
    }

    if (payload && typeof payload === 'object' && !isSuccessCode(payload.code)) {
      var error = normalizeError(null, response)
      error.code = payload.code
      error.message = payload.message || payload.msg || '请求失败'
      error.data = payload
      throw error
    }

    return payload
  }

  function createInstance(axiosLib) {
    var axios = axiosLib || global.axios
    if (!axios || typeof axios.create !== 'function') {
      throw new Error('[MYTSA_HTTP] axios 未加载，请先引入 axios')
    }

    var instance = axios.create({ timeout: 15000 })

    instance.interceptors.request.use(
      function (config) {
        var api = apiConfig()
        var meta = (config.MYTSA = config.MYTSA || {})

        if (api.baseURL) config.baseURL = api.baseURL
        config.timeout = Number(api.timeout) || config.timeout || 15000
        if (Object.prototype.hasOwnProperty.call(api, 'withCredentials')) {
          config.withCredentials = Boolean(api.withCredentials)
        }

        if (!meta.skipAuth) {
          var mode = api.authMode || 'bearer'
          if (mode === 'cookie') {
            config.withCredentials = true
          } else {
            var token = getToken()
            if (token) {
              setHeader(config, api.tokenHeader || 'Authorization', (api.tokenPrefix || 'Bearer ') + token)
            }
          }
        }

        setHeader(config, 'Accept', 'application/json')
        return config
      },
      function (error) {
        return Promise.reject(normalizeError(error))
      }
    )

    instance.interceptors.response.use(
      function (response) {
        try {
          return unwrapResponse(response, response.config)
        } catch (error) {
          return Promise.reject(error)
        }
      },
      function (error) {
        var normalized = normalizeError(error)
        if (isUnauthorized(normalized)) {
          clearToken()
          state.session = null
          state.permissions = []
          dispatchUnauthorized(normalized)
        }
        return Promise.reject(normalized)
      }
    )

    state.requestInterceptors.forEach(function (fn) {
      instance.interceptors.request.use(fn, function (error) {
        return Promise.reject(normalizeError(error))
      })
    })
    state.responseInterceptors.forEach(function (fn) {
      instance.interceptors.response.use(fn, function (error) {
        return Promise.reject(error)
      })
    })

    state.instances.push(instance)
    if (!state.instance) state.instance = instance
    return instance
  }

  function getInstance() {
    if (!state.instance) state.instance = createInstance(global.axios)
    return state.instance
  }

  function resolveApiUrl(url) {
    if (!url) return url
    var value = String(url)
    if (isAbsoluteUrl(value)) return value
    if (apiConfig().baseURL && value.charAt(0) !== '.') return value
    return resolveAppUrl(value)
  }

  function addRequestInterceptor(fn) {
    if (typeof fn !== 'function') return
    state.requestInterceptors.push(fn)
    state.instances.forEach(function (instance) {
      instance.interceptors.request.use(fn, function (error) {
        return Promise.reject(normalizeError(error))
      })
    })
  }

  function addResponseInterceptor(fn) {
    if (typeof fn !== 'function') return
    state.responseInterceptors.push(fn)
    state.instances.forEach(function (instance) {
      instance.interceptors.response.use(fn, function (error) {
        return Promise.reject(error)
      })
    })
  }

  function onUnauthorized(fn) {
    if (typeof fn === 'function') state.unauthorizedHandlers.push(fn)
  }

  function request(options) {
    return ensureInit().then(function () {
      var config = Object.assign({}, options || {})
      var meta = Object.assign({}, config.MYTSA, {
        skipAuth: Boolean(config.skipAuth),
        raw: Boolean(config.raw)
      })
      delete config.skipAuth
      delete config.raw
      config.MYTSA = meta
      config.url = resolveApiUrl(config.url)
      return getInstance().request(config)
    })
  }

  function get(url, params, options) {
    return request(Object.assign({}, options || {}, { url: url, method: 'GET', params: params }))
  }

  function post(url, data, options) {
    return request(Object.assign({}, options || {}, { url: url, method: 'POST', data: data }))
  }

  function setPermissions(list) {
    state.permissions = Array.isArray(list) ? list.slice() : []
  }

  function getPermissions() {
    return state.permissions.slice()
  }

  function hasPermission(permission) {
    if (!permission) return true
    return state.permissions.indexOf('*') > -1 || state.permissions.indexOf(permission) > -1
  }

  function getSession() {
    return state.session
  }

  function login(username, password) {
    return ensureInit().then(function () {
      var config = apiConfig().login || {}
      if (!config.url) return null

      var payload = {}
      payload[config.usernameField || 'username'] = username
      payload[config.passwordField || 'password'] = password

      return request({
        url: config.url,
        method: config.method || 'POST',
        data: payload,
        skipAuth: true
      }).then(function (data) {
        var token = getValueByPath(data, config.tokenPath || 'data.token')
        if (token) setToken(token)
        var user = getValueByPath(data, config.userPath || 'data.user')
        state.session = user || data
        return { token: token || getToken(), user: user || null, data: data }
      })
    })
  }

  function validateSession() {
    return ensureInit().then(function () {
      var api = apiConfig()
      if (api.authMode !== 'cookie' && !getToken()) return false

      var profile = api.profile || {}
      if (!profile.url) {
        setPermissions(['*'])
        state.session = { demo: true }
        return state.session
      }

      return request({
        url: profile.url,
        method: profile.method || 'GET'
      }).then(function (data) {
        state.session = data
        var permissions = getValueByPath(data, profile.permissionsPath || 'data.permissions')
        if (!permissions && Array.isArray(data)) permissions = data
        setPermissions(permissions)
        return data
      }).catch(function () {
        return false
      })
    })
  }

  function logout() {
    return ensureInit().then(function () {
      var config = apiConfig().logout || {}
      if (!config.url) return null
      return request({ url: config.url, method: config.method || 'POST' }).catch(function () {
        return null
      })
    }).then(function (result) {
      clearToken()
      setPermissions([])
      state.session = null
      return result
    })
  }

  function upload(url, formData, options) {
    options = options || {}
    var onProgress = options.onProgress || options.onprogress

    return request({
      url: url,
      method: 'POST',
      data: formData,
      headers: options.headers,
      signal: options.signal,
      onUploadProgress: function (event) {
        if (!onProgress || !event || !event.total) return
        onProgress(Math.round((event.loaded * 100) / event.total), event)
      }
    })
  }

  function parseFilename(disposition) {
    if (!disposition) return ''
    var match = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(disposition)
    if (!match) return ''
    try {
      return decodeURIComponent((match[1] || match[2] || '').trim())
    } catch (e) {
      return (match[1] || match[2] || '').trim()
    }
  }

  function download(url, params, options) {
    options = options || {}
    var onProgress = options.onProgress || options.onprogress

    return request({
      url: url,
      method: options.method || 'GET',
      params: params,
      data: options.data,
      headers: options.headers,
      signal: options.signal,
      responseType: 'blob',
      raw: true,
      onDownloadProgress: function (event) {
        if (!onProgress || !event || !event.total) return
        onProgress(Math.round((event.loaded * 100) / event.total), event)
      }
    }).then(function (response) {
      var blob = response.data
      var headers = response.headers || {}
      var disposition = headers['content-disposition']
      if (!disposition && typeof headers.get === 'function') disposition = headers.get('content-disposition')
      var filename = options.filename || parseFilename(disposition) || 'download'
      var href = URL.createObjectURL(blob)
      var link = document.createElement('a')
      link.href = href
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setTimeout(function () {
        URL.revokeObjectURL(href)
      }, 1000)
      return blob
    })
  }

  global.MYTSA_HTTP = {
    init: init,
    ensureInit: ensureInit,
    getConfig: getConfig,
    getStaticConfig: getStaticConfig,
    getAssetUrl: getAssetUrl,
    getRouteUrl: getRouteUrl,
    resolveAppUrl: resolveAppUrl,
    createInstance: createInstance,
    request: request,
    get: get,
    post: post,
    upload: upload,
    download: download,
    getToken: getToken,
    setToken: setToken,
    clearToken: clearToken,
    login: login,
    logout: logout,
    validateSession: validateSession,
    setPermissions: setPermissions,
    getPermissions: getPermissions,
    hasPermission: hasPermission,
    getSession: getSession,
    addRequestInterceptor: addRequestInterceptor,
    addResponseInterceptor: addResponseInterceptor,
    onUnauthorized: onUnauthorized,
    getValueByPath: getValueByPath,
    normalizeError: normalizeError
  }
})(window)
