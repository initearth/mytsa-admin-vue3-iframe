import { reactive, watch } from 'vue'
import { applyThemeToDocument, DEFAULT_THEME, readTheme, saveTheme } from '../shared/theme'

export function useTheme() {
  const theme = reactive(readTheme())

  function apply() {
    applyThemeToDocument(document, theme)
  }

  function reset() {
    Object.assign(theme, DEFAULT_THEME)
  }

  apply()

  watch(theme, () => {
    saveTheme(theme)
    apply()
  }, { deep: true })

  return {
    theme,
    apply,
    reset
  }
}
