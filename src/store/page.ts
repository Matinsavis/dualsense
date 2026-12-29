import { useColorMode } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { checkRTL } from '@/utils/direction.util'

export const usePageStore = defineStore('page', () => {
  const { store: currentColorMode, system: systemColorMode } = useColorMode({
    disableTransition: !!document.startViewTransition,
  })

  const isWebHIDSupported = ref(false)

  const colorModeState = computed(() => {
    if (currentColorMode.value === 'auto') {
      return systemColorMode.value
    }
    else {
      return currentColorMode.value
    }
  }, {})

  const i18n = useI18n()

  const seoMeta = computed(() => {
    if (i18n.locale.value.toLowerCase().startsWith('fa')) {
      return {
        title: 'پدچک | تست آنلاین دسته PS5 و DualSense',
        description: 'پدچک تستر رایگان و آنلاین دسته PS5 و DualSense؛ بررسی دکمه‌ها، آنالوگ‌ها، دریفت، تریگرها، ویبره و سلامت دسته پلی‌استیشن بدون نصب برنامه.',
        ogLocale: 'fa_IR',
        ogTitle: 'پدچک | تست دسته PS5 آنلاین',
        ogDescription: 'با پدچک سلامت دسته PS5 و دوال‌سنس خود را آنلاین بررسی کنید؛ تست آنالوگ، دریفت، دکمه‌ها، تریگرها و ویبره.',
        lang: 'fa',
        direction: 'rtl' as const,
      }
    }
    return {
      title: 'Online PS5 & DualSense Controller Tester | PadCheck',
      description: 'Test your PS5 DualSense controller online. Check buttons, analog sticks, drift, adaptive triggers, vibration, motion sensors and controller health.',
      ogLocale: 'en_US',
      ogTitle: 'PS5 & DualSense Controller Tester | PadCheck',
      ogDescription: 'Test PS5 and DualSense controller buttons, stick drift, triggers, vibration and motion sensors online.',
      lang: 'en',
      direction: 'ltr' as const,
    }
  })

  function setMetaContent(selector: string, content: string) {
    document.querySelector(selector)?.setAttribute('content', content)
  }

  const locale = computed({
    get() {
      return i18n.locale.value
    },
    set(val: string) {
      i18n.locale.value = val
      localStorage.setItem('lang', val)
    },
  })

  watch(locale, (value) => {
    document.documentElement.lang = value === 'fa-IR' || value.startsWith('fa')
      ? 'fa'
      : value.startsWith('en')
        ? 'en'
        : value
    document.documentElement.dir = seoMeta.value.direction
    document.title = seoMeta.value.title
    setMetaContent('meta[name="description"]', seoMeta.value.description)
    setMetaContent('meta[property="og:locale"]', seoMeta.value.ogLocale)
    setMetaContent('meta[property="og:title"]', seoMeta.value.ogTitle)
    setMetaContent('meta[property="og:description"]', seoMeta.value.ogDescription)
    setMetaContent('meta[name="twitter:title"]', seoMeta.value.ogTitle)
    setMetaContent('meta[name="twitter:description"]', seoMeta.value.ogDescription)
  }, {
    immediate: true,
  })

  const direction = computed<'ltr' | 'rtl'>(() => {
    if (checkRTL(locale.value)) {
      return 'rtl'
    }
    return 'ltr'
  })

  watch(direction, (value) => {
    document.documentElement.dir = value
  }, {
    immediate: true,
  })

  onMounted(() => {
    isWebHIDSupported.value = 'hid' in navigator
  })

  watch(currentColorMode, () => {
    document.querySelector('meta[name="theme-color"]')!.setAttribute('content', colorModeState.value === 'dark' ? '#000000' : '#ffffff')
  }, { immediate: true })

  const colorPalette = computed(() => {
    if (colorModeState.value === 'dark') {
      return {
        normal: '#ffffff',
        background: '#000000',
        primary: '#2f81f7',
        active: '#c586c0',
      }
    }
    return {
      normal: '#000000',
      background: '#ffffff',
      primary: '#2f81f7',
      active: '#8546ef',
    }
  })

  return {
    currentColorMode,
    systemColorMode,
    colorModeState,
    isWebHIDSupported,
    direction,
    locale,
    colorPalette,
  }
})

export function useIsRTL() {
  return computed(() => usePageStore().direction === 'rtl')
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePageStore, import.meta.hot))
}
