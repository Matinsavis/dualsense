import messages from '@intlify/unplugin-vue-i18n/messages'
import FloatingVue from 'floating-vue'
import { createPinia } from 'pinia'

import { createApp, vaporInteropPlugin } from 'vue'
import { createI18n } from 'vue-i18n'
import { getAvailableLanguages, getInitialLanguage } from '@/utils/lang.util'

import App from './App.vue'
import './assets/main.scss'
import 'virtual:uno.css'
import '@unocss/reset/tailwind.css'

const app = createApp(App)

// #region Pinia
const pinia = createPinia()
app.use(pinia)
// #endregion

app.use(FloatingVue)

app.use(vaporInteropPlugin)

// #region I18n
const savedLang = localStorage.getItem('lang')
let lang = savedLang || navigator.language
if (!savedLang || !getAvailableLanguages().includes(savedLang)) {
  let timeZone: string | undefined
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  }
  catch {
    timeZone = undefined
  }
  lang = getInitialLanguage(navigator.languages, timeZone)
  localStorage.setItem('lang', lang)
}

export const i18n = createI18n({
  locale: lang,
  fallbackLocale: 'en-US',
  warnHtmlMessage: false,
  messages,
  legacy: false,
  globalInjection: true,
})

app.use(i18n)
// #endregion

app.mount('#app')
