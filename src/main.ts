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
const savedPreference = localStorage.getItem('lang-preference')
const availableLanguages = getAvailableLanguages()
const lang = savedPreference && availableLanguages.includes(savedPreference)
  ? savedPreference
  : await getInitialLanguage(navigator.languages, Intl.DateTimeFormat().resolvedOptions().timeZone)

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
