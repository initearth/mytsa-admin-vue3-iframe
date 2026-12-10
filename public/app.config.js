;(function () {
  var script = document.currentScript
  var rootUrl = './'

  if (script && script.src) {
    try {
      rootUrl = new URL('./', script.src).href
    } catch (error) {}
  }

  window.MYTSA_CONFIG = {
    configUrl: './api/mytsa.config.json',
    rootUrl: rootUrl,

    routes: {
      login: './login.html',
      index: './index.html'
    },

    assets: {
      menu: './api/menu.data.json',
      user: './api/user.json',
      logo: './static/images/logo.webp',
      avatar: './static/images/avatar.svg',
      forbidden: './iframe/403.html',
      iframeTheme: './static/iframe/css/iframe-theme.css',
      layuiCss: './static/layui/css/layui.css',
      layuiJs: './static/layui/layui.js',
      axios: './static/axios/axios.min.js',
      http: './static/runtime/http.js',
      authGuard: './static/runtime/auth-guard.js'
    }
  }
})()
