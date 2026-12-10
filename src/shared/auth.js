const FALLBACK_TOKEN_KEY = 'mytsa-token'

function runtime() {
  return typeof window !== 'undefined' ? window.MYTSA_HTTP : null
}

export function getToken() {
  const client = runtime()
  if (client && typeof client.getToken === 'function') return client.getToken()
  try {
    return localStorage.getItem(FALLBACK_TOKEN_KEY)
  } catch (error) {
    return null
  }
}

export function setToken(token) {
  const client = runtime()
  if (client && typeof client.setToken === 'function') {
    client.setToken(token)
    return
  }
  try {
    if (token) localStorage.setItem(FALLBACK_TOKEN_KEY, token)
    else localStorage.removeItem(FALLBACK_TOKEN_KEY)
  } catch (error) {
    console.warn('[auth] 保存 token 失败：', error)
  }
}

export function clearToken() {
  const client = runtime()
  if (client && typeof client.clearToken === 'function') {
    client.clearToken()
    return
  }
  try {
    localStorage.removeItem(FALLBACK_TOKEN_KEY)
  } catch (error) {
    console.warn('[auth] 清除 token 失败：', error)
  }
}

export function mockLogin(username, password) {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (username === 'admin' && password === '123456') {
        resolve({ token: `mock-token-${Date.now()}` })
      } else {
        reject(new Error('账号或密码错误'))
      }
    }, 200)
  })
}
