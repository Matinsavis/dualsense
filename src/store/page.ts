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
        title: 'تست آنلاین دسته PS5، دوال‌سنس و دوال‌شاک | پدچک',
        description: 'تست آنلاین دسته PS5، دوال‌سنس DualSense و دوال‌شاک DualShock 4 با پدچک؛ بررسی دکمه‌ها، ورودی آنالوگ و دریفت استیک، تریگرها، ویبره و سنسورها.',
        keywords: 'پدچک, تست دسته PS5, تست دوال سنس, تست DualSense, تست دوال‌شاک, تست DualShock 4, تست دسته PS4, تست سلامت دسته, تست دکمه دسته, تست آنالوگ, تست دریفت دسته, تست دریفت دوال سنس, تست استیک, تست تریگر, تست کنترلر, تستر دسته آنلاین',
        ogLocale: 'fa_IR',
        ogTitle: 'تست دسته PS5، DualSense و DualShock 4 | پدچک',
        ogDescription: 'با پدچک ورودی دکمه‌ها، آنالوگ و دریفت احتمالی، تریگرها و سنسورهای دسته‌های PS5 DualSense و PS4 DualShock 4 را بررسی کنید.',
        lang: 'fa',
        direction: 'rtl' as const,
      }
    }
    return {
      title: 'Online PS5, DualSense & DualShock 4 Gamepad Tester | PadCheck',
      description: 'Free online gamepad tester for PS5 DualSense and PS4 DualShock 4. Check controller buttons, live analog stick input and drift, triggers, vibration and motion sensors.',
      keywords: 'PadCheck, gamepad tester, controller tester, PS5 controller test, DualSense tester, DualShock 4 tester, PS4 controller test, controller health check, button tester, analog stick tester, joystick test, stick drift test, controller drift test, trigger test, gamepad diagnostics',
      ogLocale: 'en_US',
      ogTitle: 'PS5, DualSense & DualShock 4 Controller Tester | PadCheck',
      ogDescription: 'Test PS5 DualSense and PS4 DualShock 4 buttons, live analog input, possible stick drift, triggers and motion sensors online.',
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
