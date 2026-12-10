(function (global) {
  'use strict'

  function reveal(body, hiddenClass) {
    if (body && hiddenClass) body.classList.remove(hiddenClass)
  }

  function redirectToLogin(http, config) {
    var routes = (config && config.routes) || {}
    var iframeAuth = (config && config.iframeAuth) || {}
    var loginUrl = http.resolveAppUrl(routes.login || './login.html')
    var redirectParam = iframeAuth.redirectParam || 'redirect'
    var separator = loginUrl.indexOf('?') > -1 ? '&' : '?'
    var target = loginUrl + separator + redirectParam + '=' + encodeURIComponent(global.location.href)

    if (global.top !== global) global.top.location.href = target
    else global.location.href = target
  }

  function redirectToForbidden(http, config) {
    var iframeAuth = (config && config.iframeAuth) || {}
    var target = http.resolveAppUrl(iframeAuth.forbiddenUrl || './iframe/403.html')

    if (global.top !== global) global.top.location.href = target
    else global.location.href = target
  }

  async function start() {
    var http = global.MYTSA_HTTP
    if (!http) return

    var body = document.body
    var hiddenClass = 'auth-pending'
    var config = null

    try {
      await http.init()
      config = http.getConfig() || {}
      var iframeAuth = config.iframeAuth || {}
      hiddenClass = iframeAuth.hiddenClass || hiddenClass

      if (body) body.classList.add(hiddenClass)

      if (iframeAuth.enabled === false) {
        reveal(body, hiddenClass)
        return
      }

      var session = await http.validateSession()
      if (!session) {
        redirectToLogin(http, config)
        return
      }

      var permission = body && body.getAttribute('data-permission')
      if (permission && !http.hasPermission(permission)) {
        redirectToForbidden(http, config)
        return
      }

      reveal(body, hiddenClass)
    } catch (error) {
      console.warn('[iframe-auth] 鉴权失败：', error)
      try {
        redirectToLogin(http, config || {})
      } catch (redirectError) {
        reveal(body, hiddenClass)
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start)
  } else {
    start()
  }
})(window)
