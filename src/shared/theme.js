export const THEME_STORAGE_KEY = 'mytsa-theme'

export const PRESET_COLORS = [
  { name: 'green', color: '#16b8aa' },
  { name: 'blue', color: '#1e9fff' },
  { name: 'indigo', color: '#5b67f6' },
  { name: 'purple', color: '#8b5cf6' },
  { name: 'orange', color: '#ff8c2b' },
  { name: 'red', color: '#f56c6c' }
]

export const DEFAULT_THEME = {
  mode: 'light',
  primary: '#16b8aa',
  primaryName: 'green',
  sidebar: 'dark',
  header: 'light',
  radius: 4,
  compact: false,
  showTabs: true
}

function normalizeColor(value) {
  const input = String(value || '').trim()
  if (/^#?[0-9a-f]{3}$/i.test(input)) {
    const raw = input.replace('#', '')
    return `#${raw.split('').map((char) => char + char).join('')}`
  }
  return /^#[0-9a-f]{6}$/i.test(input) ? input : DEFAULT_THEME.primary
}

function colorToRgb(value) {
  const hex = normalizeColor(value).slice(1)
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16)
  ]
}

function mix(from, to, weight) {
  const a = colorToRgb(from)
  const b = colorToRgb(to)
  const result = a.map((value, index) => {
    const next = Math.round(value * (1 - weight) + b[index] * weight)
    return Math.max(0, Math.min(255, next))
  })
  return `#${result.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export function lighten(color, weight = 0.12) {
  return mix(color, '#ffffff', weight)
}

export function darken(color, weight = 0.12) {
  return mix(color, '#000000', weight)
}

export function buildThemeVars(theme = {}) {
  const merged = { ...DEFAULT_THEME, ...theme }
  const primary = normalizeColor(merged.primary)
  const isDark = merged.mode === 'dark'
  const sideIsDark = merged.sidebar === 'dark'
  const headerIsDark = merged.header === 'dark'

  return {
    '--admin-primary': primary,
    '--admin-primary-hover': lighten(primary, 0.12),
    '--admin-primary-active': darken(primary, 0.12),
    '--admin-primary-soft': mix(primary, '#ffffff', isDark ? 0.82 : 0.88),
    '--admin-radius': `${Number(merged.radius) || 0}px`,
    '--admin-body-bg': isDark ? '#141519' : '#f5f7fa',
    '--admin-panel-bg': isDark ? '#1d1f24' : '#ffffff',
    '--admin-header-bg': headerIsDark ? '#1f2329' : '#ffffff',
    '--admin-side-bg': sideIsDark ? '#1f2329' : '#ffffff',
    '--admin-text': isDark ? '#e5e7eb' : '#303133',
    '--admin-muted': isDark ? '#9ca3af' : '#909399',
    '--admin-border': isDark ? '#33363d' : '#e5e7eb',
    '--admin-side-text': sideIsDark ? '#e5e7eb' : '#303133',
    '--admin-side-active-bg': sideIsDark
      ? mix(primary, '#1f2329', 0.72)
      : mix(primary, '#ffffff', 0.88),
    '--admin-table-hover': isDark ? '#262a31' : '#f5f7fa',
    '--admin-input-bg': isDark ? '#252830' : '#ffffff',
    '--admin-cover-bg': isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(0, 0, 0, 0.35)'
  }
}

export function applyThemeToDocument(doc, theme) {
  if (!doc || !doc.documentElement) return false

  const merged = { ...DEFAULT_THEME, ...theme }
  const root = doc.documentElement
  const vars = buildThemeVars(merged)

  root.dataset.theme = merged.mode === 'dark' ? 'dark' : 'light'
  root.dataset.adminTheme = '1'
  root.dataset.compact = merged.compact ? '1' : '0'
  root.classList.toggle('dark', merged.mode === 'dark')
  root.classList.toggle('light', merged.mode !== 'dark')

  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value)
  })

  const legacyStyle = doc.getElementById('mytsa-theme-style')
  if (legacyStyle) legacyStyle.remove()

  return true
}

export function injectThemeToIframe(iframeEl, theme) {
  if (!iframeEl || !iframeEl.contentDocument) return false

  try {
    const doc = iframeEl.contentDocument
    const merged = { ...DEFAULT_THEME, ...theme }
    const vars = buildThemeVars(merged)
    applyThemeToDocument(doc, merged)

    const applyFn = doc.defaultView && doc.defaultView.__adminApplyTheme
    if (typeof applyFn === 'function') {
      applyFn(merged, vars)
    }
    return true
  } catch (error) {
    console.warn('[theme] 注入 iframe 主题失败：', error)
    return false
  }
}

export function syncThemeToIframes(frameMap, theme) {
  if (!frameMap) return
  Object.values(frameMap).forEach((iframeEl) => {
    injectThemeToIframe(iframeEl, theme)
  })
}

export function readTheme() {
  try {
    const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || 'null')
    return { ...DEFAULT_THEME, ...(saved || {}) }
  } catch (error) {
    return { ...DEFAULT_THEME }
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme))
  } catch (error) {
    console.warn('[theme] 保存主题失败：', error)
  }
}
