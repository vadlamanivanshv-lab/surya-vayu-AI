'use client'

import useSWR from 'swr'
import { Bar, BarChart, CartesianGrid, Line, ComposedChart, XAxis, YAxis } from 'recharts'
import { AlertTriangle, GitCompareArrows, MapPin, Sun, Thermometer, Wind } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { MONTHS, assessSite, fetchJson, resourceUrl, type Site, type SiteResource } from '@/lib/site-resource'

const resourceConfig = {
  ghi: { label: 'GHI (kWh/m²/day)', color: 'var(--solar)' },
  wind: { label: 'Wind @50 m (m/s)', color: 'var(--wind)' },
} satisfies ChartConfig

const tempConfig = {
  temperature: { label: 'Air temp (°C)', color: 'var(--navy)' },
} satisfies ChartConfig

export function useSiteResource(site: Site | null) {
  return useSWR<SiteResource>(site ? resourceUrl(site.lat, site.lon) : null, fetchJson, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  })
}

function ScoreMeter({
  label,
  score,
  tone,
  icon: Icon,
  detail,
}: {
  label: string
  score: number
  tone: 'solar' | 'wind'
  icon: typeof Sun
  detail: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon className={tone === 'solar' ? 'size-4 text-solar-ink' : 'size-4 text-wind-ink'} aria-hidden />
          {label}
        </span>
        <span className="text-2xl font-semibold tabular-nums">
          {score}
          <span className="text-sm font-normal text-muted-foreground">/100</span>
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-label={`${label} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div
          className={tone === 'solar' ? 'h-full rounded-full bg-solar' : 'h-full rounded-full bg-wind'}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{detail}</p>
    </div>
  )
}

export function SiteAssessment({
  site,
  isCompared,
  canCompare,
  onToggleCompare,
}: {
  site: Site
  isCompared: boolean
  canCompare: boolean
  onToggleCompare: () => void
}) {
  const { data, error, isLoading, mutate } = useSiteResource(site)

  return (
    <section aria-labelledby="assessment-title" className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="assessment-title" className="flex items-center gap-2 text-lg font-semibold text-balance">
            <MapPin className="size-5 text-solar-ink" aria-hidden />
            {site.district}, {site.state}
          </h2>
          <p className="font-mono text-xs text-muted-foreground">
            {site.lat.toFixed(3)}°N, {site.lon.toFixed(3)}°E · district centroid
          </p>
        </div>
        <Button
          variant={isCompared ? 'secondary' : 'outline'}
          size="sm"
          onClick={onToggleCompare}
          disabled={!isCompared && !canCompare}
        >
          <GitCompareArrows aria-hidden />
          {isCompared ? 'Remove from comparison' : 'Add to comparison'}
        </Button>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading resource data">
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64" />
        </div>
      )}

      {error && (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-destructive">
            <AlertTriangle className="size-4" aria-hidden />
            {error.message}
          </p>
          <Button size="sm" variant="outline" onClick={() => mutate()}>
            Try again
          </Button>
        </div>
      )}

      {data && <AssessmentBody resource={data} />}
    </section>
  )
}

function AssessmentBody({ resource }: { resource: SiteResource }) {
  const a = assessSite(resource)
  const chartData = MONTHS.map((month, i) => ({
    month,
    ghi: resource.ghi.monthly[i],
    wind: resource.wind.monthly[i],
    temperature: resource.temperature.monthly[i],
  }))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-navy p-4 text-sidebar-foreground">
        <span className="text-4xl font-semibold tabular-nums">{a.overallScore}</span>
        <div className="flex flex-col">
          <span className="text-xs tracking-wide text-sidebar-foreground/70 uppercase">Suitability</span>
          <span className="font-semibold">{a.recommendation}</span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ScoreMeter
          label="Solar resource"
          score={a.solarScore}
          tone="solar"
          icon={Sun}
          detail={`${resource.ghi.annual.toFixed(2)} kWh/m²/day GHI · ~${a.pvYield.toLocaleString('en-IN')} kWh/kWp/yr`}
        />
        <ScoreMeter
          label="Wind resource"
          score={a.windScore}
          tone="wind"
          icon={Wind}
          detail={`${resource.wind.annual.toFixed(2)} m/s at 50 m · ~${a.windPowerDensity} W/m² power density`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Monthly resource profile</h3>
        <ChartContainer config={resourceConfig} className="aspect-auto h-64 w-full">
          <ComposedChart data={chartData} margin={{ left: -12, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis yAxisId="ghi" tickLine={false} axisLine={false} width={40} />
            <YAxis yAxisId="wind" orientation="right" tickLine={false} axisLine={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar yAxisId="ghi" dataKey="ghi" fill="var(--color-ghi)" radius={[4, 4, 0, 0]} />
            <Line yAxisId="wind" dataKey="wind" stroke="var(--color-wind)" strokeWidth={2.5} dot={{ r: 3 }} type="monotone" />
          </ComposedChart>
        </ChartContainer>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Thermometer className="size-4 text-muted-foreground" aria-hidden />
          Air temperature · {resource.temperature.annual.toFixed(1)} °C annual mean
        </h3>
        <ChartContainer config={tempConfig} className="aspect-auto h-28 w-full">
          <BarChart data={chartData} margin={{ left: -12, right: 4, top: 4 }}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={6} />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="temperature" fill="var(--color-temperature)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Source: {resource.source} long-term climatology ({resource.period}). Screening estimates only — PV yield assumes a 0.78
        performance ratio with temperature derating; wind density assumes a Rayleigh distribution at sea-level air density.
      </p>
    </div>
  )
}
