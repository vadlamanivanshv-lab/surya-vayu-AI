import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Check,
  CloudSun,
  Compass,
  Database,
  FileSpreadsheet,
  MapPin,
  RadioTower,
  Sun,
  Thermometer,
  Upload,
  Wind,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DataStatusBadge } from './data-status-badge'

type Mode = {
  id: string
  title: string
  icon: typeof MapPin
  description: string
  features: string[]
  cta: string
  href?: string
  tone: 'solar' | 'wind' | 'navy'
  preview: React.ReactNode
}

const toneStyles = {
  solar: { tile: 'bg-solar-soft text-solar-ink', check: 'text-solar-ink', bar: 'bg-solar' },
  wind: { tile: 'bg-wind-soft text-wind-ink', check: 'text-wind-ink', bar: 'bg-wind' },
  navy: { tile: 'bg-navy text-sidebar-accent-foreground', check: 'text-navy', bar: 'bg-navy' },
}

function SitePreview() {
  return (
    <div className="svai-mode-preview relative aspect-[16/10] overflow-hidden rounded-xl border border-border/70 bg-muted shadow-inner">
      <Image
        src="/images/india-map-preview.png"
        alt="Preview of the India map used for site selection"
        fill
        sizes="(min-width: 1280px) 380px, (min-width: 768px) 45vw, 90vw"
        className="object-cover"
      />
      <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-md border border-border bg-card/95 px-2.5 py-1.5 text-xs shadow-sm">
        <MapPin className="size-3.5 text-solar-ink" aria-hidden="true" />
        <span className="text-muted-foreground">State</span>
        <span className="font-medium">Select…</span>
        <span className="text-border" aria-hidden="true">
          |
        </span>
        <span className="text-muted-foreground">District</span>
        <span className="font-medium">Select…</span>
      </div>
    </div>
  )
}

const liveReadings = [
  { label: 'Irradiance', unit: 'W/m²', icon: Sun },
  { label: 'Wind speed', unit: 'm/s', icon: Wind },
  { label: 'Direction', unit: '°', icon: Compass },
  { label: 'Temperature', unit: '°C', icon: Thermometer },
]

function LivePreview() {
  return (
    <div className="svai-mode-preview flex aspect-[16/10] flex-col gap-2 rounded-xl border border-border/70 bg-gradient-to-br from-muted to-card p-3 shadow-inner">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <CloudSun className="size-3.5" aria-hidden="true" />
          No location selected
        </span>
        <DataStatusBadge status="not-connected" className="bg-card" />
      </div>
      <dl className="grid flex-1 grid-cols-2 gap-2">
        {liveReadings.map((reading) => (
          <div
            key={reading.label}
            className="flex flex-col justify-between rounded-md border border-border bg-card px-2.5 py-2"
          >
            <dt className="flex items-center gap-1 text-xs text-muted-foreground">
              <reading.icon className="size-3" aria-hidden="true" />
              {reading.label}
            </dt>
            <dd className="font-mono text-lg font-medium text-muted-foreground">
              {'—'}
              <span className="ml-1 text-xs">{reading.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function DataPreview() {
  return (
    <div className="svai-mode-preview flex aspect-[16/10] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/30 bg-gradient-to-br from-muted via-card to-primary/5 p-4 text-center transition-colors group-hover:border-primary/60">
      <span className="flex size-10 items-center justify-center rounded-full bg-card shadow-sm">
        <Upload className="size-5 text-navy" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-0.5">
        <p className="text-sm font-medium">Drop your dataset here</p>
        <p className="text-xs text-muted-foreground">Historical weather, solar or wind records</p>
      </div>
      <div className="flex gap-1.5">
        {['.csv', '.xlsx', '.xls'].map((ext) => (
          <span
            key={ext}
            className="inline-flex items-center gap-1 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
          >
            <FileSpreadsheet className="size-3" aria-hidden="true" />
            {ext}
          </span>
        ))}
      </div>
    </div>
  )
}

const modes: Mode[] = [
  {
    id: 'site-selection',
    title: 'Site Selection Mode',
    icon: MapPin,
    description:
      'Discover the most suitable geographical locations for solar and wind energy generation.',
    features: [
      'Interactive India map',
      'Location selection',
      'State & district filters',
      'Solar resource assessment',
      'Wind resource assessment',
      'Site suitability comparison',
    ],
    cta: 'Explore Sites',
    href: '/site-selection',
    tone: 'solar',
    preview: <SitePreview />,
  },
  {
    id: 'live-mode',
    title: 'Live Mode',
    icon: RadioTower,
    description:
      'Explore current environmental conditions and renewable energy potential for selected locations.',
    features: [
      'Live weather conditions',
      'Solar irradiance',
      'Wind speed',
      'Wind direction',
      'Temperature',
      'Energy forecasting',
    ],
    cta: 'Open Live Mode',
    href: '/live-mode',
    tone: 'wind',
    preview: <LivePreview />,
  },
  {
    id: 'user-data',
    title: 'User Data Mode',
    icon: Database,
    description:
      'Upload your own renewable energy datasets and perform customized energy assessments.',
    features: [
      'CSV upload',
      'Excel upload',
      'Historical weather data',
      'Solar data analysis',
      'Wind data analysis',
      'Custom assessment',
    ],
    cta: 'Upload Your Data',
    href: '/user-data',
    tone: 'navy',
    preview: <DataPreview />,
  },
]

export function ModeCards() {
  return (
    <section aria-labelledby="modes-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="modes-heading" className="text-lg font-semibold">
          Operating modes
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose how you want to assess renewable energy potential.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {modes.map((mode, index) => {
          const tone = toneStyles[mode.tone]
          return (
            <article
              key={mode.id}
              aria-labelledby={`${mode.id}-title`}
              style={{ animationDelay: `${index * 90}ms` }}
              className={`svai-mode-card svai-mode-${mode.tone} group relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-black/10 animate-in fill-mode-both fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none`}
            >
              <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1.5', tone.bar)} />

              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-inner',
                    tone.tile,
                  )}
                >
                  <mode.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 id={`${mode.id}-title`} className="font-semibold">
                    {mode.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                    {mode.description}
                  </p>
                </div>
              </div>

              {mode.preview}

              <ul className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl bg-muted/50 p-3 text-sm sm:grid-cols-2">
                {mode.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className={cn('mt-0.5 size-4 shrink-0', tone.check)} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={mode.tone === 'solar' ? 'default' : 'outline'}
                className="mt-auto h-11 w-full justify-between rounded-xl px-4 font-semibold shadow-sm transition-transform group-hover:translate-x-0.5"
                {...(mode.href
                  ? { render: <Link href={mode.href} />, nativeButton: false }
                  : {})}
              >
                {mode.cta}
                <ArrowRight
                  data-icon="inline-end"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
