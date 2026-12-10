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
    rootUrl: rootUrl
  }
})()
