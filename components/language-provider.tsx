'use client'

import { NextIntlClientProvider } from 'next-intl'
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import en from '@/messages/en.json'
import hi from '@/messages/hi.json'
import te from '@/messages/te.json'
import { createClient } from '@/lib/supabase/client'
import { LOCALES, type Locale } from '@/lib/locales'

type Messages = Record<string, unknown>

function deepMerge(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base }
  for (const [key, value] of Object.entries(override)) {
    const existing = out[key]
    out[key] =
      value && typeof value === 'object' && existing && typeof existing === 'object'
        ? deepMerge(existing as Messages, value as Messages)
        : value
  }
  return out
}

const MESSAGES: Record<Locale, Messages> = {
  en,
  hi: deepMerge(en, hi),
  te: deepMerge(en, te),
}

type LanguageContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => Promise<void>
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale
  children: React.ReactNode
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback(async (next: Locale) => {
    if (!LOCALES.includes(next)) return
    setLocaleState(next)
    document.documentElement.lang = next
    document.cookie = `svai-lang=${next}; path=/; max-age=31536000; samesite=lax`
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      await Promise.all([
        supabase.from('profiles').update({ language: next }).eq('id', user.id),
        supabase.from('user_preferences').update({ language: next }).eq('user_id', user.id),
      ])
    }
  }, [])

  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale])

  return (
    <LanguageContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Kolkata">
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
