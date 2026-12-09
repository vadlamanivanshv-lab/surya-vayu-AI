'use client'

import { Languages } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useLanguage } from '@/components/language-provider'
import { NativeSelect } from '@/components/native-select'
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/locales'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLanguage()
  const t = useTranslations('common')

  return (
    <label className={cn('flex items-center gap-2', className)}>
      <Languages className="size-4 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">{t('language')}</span>
      <NativeSelect
        className="w-32"
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </NativeSelect>
    </label>
  )
}
