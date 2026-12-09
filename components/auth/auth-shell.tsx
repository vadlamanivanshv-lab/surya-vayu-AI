'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Brand } from '@/components/brand'
import { LanguageSwitcher } from '@/components/language-switcher'

export function AuthShell({
  title,
  subtitle,
  children,
  wide = false,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  wide?: boolean
}) {
  const t = useTranslations('common')

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="relative hidden w-[44%] max-w-xl overflow-hidden lg:block">
        <Image
          src="/images/auth-landscape.png"
          alt=""
          fill
          priority
          sizes="44vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-foreground/85 to-transparent p-10 pt-32">
          <p className="text-3xl font-semibold leading-tight tracking-tight text-background text-balance">
            {t('tagline')}
          </p>
          <p className="font-mono text-xs uppercase tracking-widest text-sun-soft">
            NASA POWER · ERA5 · Open-Meteo
          </p>
        </div>
      </aside>

      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between px-6 py-5 md:px-10">
          <Brand />
          <LanguageSwitcher />
        </header>
        <div className="flex flex-1 items-start justify-center px-6 pb-12 pt-4 md:items-center md:px-10">
          <div className={wide ? 'w-full max-w-2xl' : 'w-full max-w-sm'}>
            <div className="mb-8 flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
              {subtitle && (
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {subtitle}
                </p>
              )}
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
