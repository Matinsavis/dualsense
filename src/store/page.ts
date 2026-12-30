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
        title: 'تست آنلاین دسته PS5 و DualSense | تست دریفت، دکمه و آنالوگ | پدچک',
        description: 'تست رایگان آنلاین دسته PS5، دوال‌سنس DualSense و دوال‌شاک 4 با پدچک؛ ورودی دکمه‌ها، موقعیت زنده آنالوگ، دریفت احتمالی و تریگرها را در مرورگر بررسی کنید.',
        keywords: 'پدچک, تست آنلاین دسته PS5, تست دسته PS5, تست دوال سنس, تست DualSense, تست دوال‌شاک, تست DualShock 4, تست دسته PS4, تست سلامت دسته, تست دکمه دسته, تست آنالوگ, تست دریفت دسته, تست دریفت دوال سنس, تست استیک, تست تریگر, تست کنترلر, تستر دسته آنلاین',
        ogLocale: 'fa_IR',
        ogTitle: 'تست آنلاین دسته PS5 و DualSense | پدچک',
        ogDescription: 'دکمه‌ها، آنالوگ‌ها، دریفت احتمالی و تریگرهای دسته‌های DualSense و DualShock 4 را رایگان آنلاین بررسی کنید.',
        lang: 'fa',
        direction: 'rtl' as const,
      }
    }
    return {
      title: 'PS5 Controller Tester Online | DualSense & DualShock 4 | PadCheck',
      description: 'Free online PS5 DualSense and PS4 DualShock 4 controller tester. Check button inputs, live analog stick position, possible stick drift and triggers in your browser.',
      keywords: 'PadCheck, online controller tester, PS5 controller tester, DualSense tester, DualShock 4 tester, PS4 controller test, gamepad tester, button tester, analog stick test, joystick drift test, stick drift test, controller input test',
      ogLocale: 'en_US',
      ogTitle: 'PS5 Controller Tester Online | DualSense & DualShock 4 | PadCheck',
      ogDescription: 'Free online tester for DualSense and DualShock 4. Check buttons, live analog sticks, possible drift and triggers.',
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
      localStorage.setItem('lang-preference', val)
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
    setMetaContent('meta[name="keywords"]', seoMeta.value.keywords)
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
