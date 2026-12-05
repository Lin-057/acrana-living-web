
import 'server-only'

import { cookies, headers } from 'next/headers'
import Negotiator from 'negotiator'
import { match } from '@formatjs/intl-localematcher'
import type { Locale } from '.'
import { i18n } from '.'

// Filter and normalize language tags
const normalizeLanguages = (languages: string[]): string[] => {
  const validLanguages: string[] = []

  for (const language of languages) {
    const value = language.trim()

    if (!value || value === '*') {
      continue
    }

    try {
      const canonical = Intl.getCanonicalLocales(value)
      validLanguages.push(...canonical)
    }
    catch {
      // Ignore invalid language tags
      continue
    }
  }

  return [...new Set(validLanguages)]
}

export const getLocaleOnServer = async (): Promise<Locale> => {
  const locales = [...i18n.locales]
  const defaultLocale = i18n.defaultLocale as Locale

  try {
    // 1. Read language preference from cookie
    const localeCookie = (await cookies()).get('locale')

    let languages = normalizeLanguages(
      localeCookie?.value ? [localeCookie.value] : [],
    )

    // 2. Read browser language preferences
    if (!languages.length) {
      const negotiatorHeaders: Record<string, string> = {}
      const headersList = await headers()

      headersList.forEach((value, key) => {
        negotiatorHeaders[key] = value
      })

      languages = normalizeLanguages(
        new Negotiator({
          headers: negotiatorHeaders,
        }).languages(),
      )
    }

    // 3. Fall back to default language
    if (!languages.length) {
      return defaultLocale
    }

    // 4. Match supported languages
    return match(
      languages,
      locales,
      defaultLocale,
    ) as Locale
  }
  catch {
    // Prevent language detection from crashing the page
    return defaultLocale
  }
}
