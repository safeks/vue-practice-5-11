import { defineStore } from 'pinia'
import { useLocalStorage } from '@vueuse/core'
import { Dark } from 'quasar'

export const useUiStore = defineStore('ui', () => {
  // 'light' | 'dark' | 'auto'
  const themeMode = useLocalStorage('theme-mode', 'auto')

  function applyTheme() {
    if (themeMode.value === 'auto') {
      Dark.set('auto')
    } else {
      Dark.set(themeMode.value === 'dark')
    }
  }

  function setThemeMode(mode) {
    if (!['light', 'dark', 'auto'].includes(mode)) return
    themeMode.value = mode
    applyTheme()
  }

  return { themeMode, applyTheme, setThemeMode }
})
