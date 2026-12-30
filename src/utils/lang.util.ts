import messages from '@intlify/unplugin-vue-i18n/messages'

export function getAvailableLanguages(): string[] {
  return Object.keys(messages || {})
}

export function getLangWithoutScript(lang: string): string {
  const langPart = lang.split('-')
  if (langPart.length === 2) {
    return `${langPart[0].toLowerCase()}-${langPart[1].toUpperCase()}`
  }
  else if (langPart.length === 3) {
    return `${langPart[0].toLowerCase()}-${langPart[2].toUpperCase()}`
  }
  return langPart[0].toLowerCase()
}

export function getPreferredLanguage(languages: readonly string[]): string {
  const lang = languages[0]
  const availableLanguages = getAvailableLanguages()
  if (availableLanguages.includes(lang)) {
    return lang
  }

  const langWithoutScript = getLangWithoutScript(lang)
  if (availableLanguages.includes(langWithoutScript)) {
    return langWithoutScript
  }

  const langType = lang.split('-')[0]
  const fallbackLang = availableLanguages.find(lang => lang.startsWith(langType))
  if (fallbackLang) {
    return fallbackLang
  }
  return 'en-US'
}

/**
 * Pick Persian only for visitors whose Cloudflare edge country is Iran.
 * The same-origin trace request returns the edge country without sending the
 * visitor's IP to a separate geolocation provider. Cache the result for 24h.
 */
export async function getInitialLanguage(_languages: readonly string[], timeZone?: string): Promise<string> {
  const cacheKey = 'padcheck-country-language'
  const cacheMaxAge = 24 * 60 * 60 * 1000

  try {
    const cached = localStorage.getItem(cacheKey)
    if (cached) {
      const parsed = JSON.parse(cached) as { language?: string, checkedAt?: number }
      if (
        (parsed.language === 'fa-IR' || parsed.language === 'en-US')
        && typeof parsed.checkedAt === 'number'
        && Date.now() - parsed.checkedAt < cacheMaxAge
      ) {
        return parsed.language
      }
    }
  }
  catch {
    // Ignore unavailable or malformed local storage.
  }

  try {
    const response = await fetch('/cdn-cgi/trace', {
      cache: 'no-store',
      signal: AbortSignal.timeout(1500),
    })
    if (response.ok) {
      const trace = await response.text()
      const country = trace.match(/^loc=([A-Z]{2})$/m)?.[1]
      if (country) {
        const language = country === 'IR' ? 'fa-IR' : 'en-US'
        try {
          localStorage.setItem(cacheKey, JSON.stringify({ language, checkedAt: Date.now() }))
        }
        catch {
          // Language selection still works when storage is unavailable.
        }
        return language
      }
    }
  }
  catch {
    // Fall back to the Tehran time zone only when edge country lookup fails.
  }

  return timeZone === 'Asia/Tehran' ? 'fa-IR' : 'en-US'
}
