'use client'

import { Activity, ArrowRight, MapPinned, Upload } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

export function WelcomeScreen() {
  const t = useTranslations('welcome')
  const tn = useTranslations('nav')

  const modes = [
    { href: '/site', title: tn('siteSelection'), desc: t('siteDesc'), icon: MapPinned, tag: 'NASA POWER · ERA5' },
    { href: '/live', title: tn('liveMode'), desc: t('liveDesc'), icon: Activity, tag: 'Open-Meteo' },
    { href: '/user-data', title: tn('userData'), desc: t('userDesc'), icon: Upload, tag: 'Bills · Photos' },
  ]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-8 lg:px-8 lg:py-12">
      <section className="relative overflow-hidden rounded-2xl bg-secondary ring-1 ring-border">
        <div className="relative h-48 md:h-56">
          <Image
            src="/images/auth-landscape.jpg"
            alt="Solar panels and wind turbines across a sunlit Indian landscape"
            fill
            priority
            sizes="(min-width: 1024px) 960px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-2 p-6 md:p-8">
          <h1 className="text-pretty text-3xl font-semibold tracking-tight md:text-4xl">{t('title')}</h1>
          <p className="text-pretty text-lg text-muted-foreground">{t('subtitle')}</p>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="modes-heading">
        <h2 id="modes-heading" className="text-sm text-muted-foreground">{t('prompt')}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {modes.map(({ href, title, desc, icon: Icon, tag }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{tag}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </div>
              <span className="mt-auto flex items-center gap-1 text-sm font-medium">
                {t('start')} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
