const TOKEN_KEY = 'mytsa-token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch (error) {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch (error) {
    console.warn('[auth] 保存 token 失败：', error)
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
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
