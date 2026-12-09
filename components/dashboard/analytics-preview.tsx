'use client'

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Info } from 'lucide-react'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { DataStatusBadge } from './data-status-badge'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Illustrative, rounded climatology-style values for a generic site. Not measurements.
const irradiance = [4.6, 5.4, 6.2, 6.8, 7.0, 6.1, 4.9, 4.7, 5.6, 5.5, 4.8, 4.3]
const windSpeed = [3.8, 4.0, 4.3, 4.9, 6.2, 7.6, 8.1, 7.4, 5.6, 3.9, 3.5, 3.6]
const solarCf = [19, 21, 23, 24, 24, 20, 15, 15, 19, 20, 19, 18]
const windCf = [14, 15, 17, 21, 30, 38, 42, 37, 25, 15, 12, 13]

const sampleData = months.map((month, i) => ({
  month,
  irradiance: irradiance[i],
  windSpeed: windSpeed[i],
  solarCf: solarCf[i],
  windCf: windCf[i],
  solarYield: Math.round(solarCf[i] * 7.3),
  windYield: Math.round(windCf[i] * 7.3),
}))

const irradianceConfig = {
  irradiance: { label: 'GHI (kWh/m²/day)', color: 'var(--chart-1)' },
} satisfies ChartConfig

const windConfig = {
  windSpeed: { label: 'Wind speed (m/s)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const comparisonConfig = {
  solarCf: { label: 'Solar CF (%)', color: 'var(--chart-1)' },
  windCf: { label: 'Wind CF (%)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const yieldConfig = {
  solarYield: { label: 'Solar (kWh/kW)', color: 'var(--chart-1)' },
  windYield: { label: 'Wind (kWh/kW)', color: 'var(--chart-2)' },
} satisfies ChartConfig

function ChartCard({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <DataStatusBadge status="sample" className="shrink-0" />
      </div>
      {children}
    </figure>
  )
}

const axisProps = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  fontSize: 12,
} as const

export function AnalyticsPreview() {
  return (
    <section aria-labelledby="analytics-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="analytics-heading" className="text-lg font-semibold">
            Analytics preview
          </h2>
          <p className="text-sm text-muted-foreground">
            How your assessment results will be visualised.
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0" aria-hidden="true" />
          Illustrative values for a generic site — not real measurements.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Solar irradiance trend" description="Monthly mean global horizontal irradiance">
          <ChartContainer config={irradianceConfig} className="aspect-auto h-56 w-full">
            <AreaChart data={sampleData} margin={{ left: -16, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="fill-irradiance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-irradiance)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-irradiance)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} domain={[0, 8]} />
              <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
              <Area
                dataKey="irradiance"
                type="monotone"
                stroke="var(--color-irradiance)"
                strokeWidth={2}
                fill="url(#fill-irradiance)"
              />
            </AreaChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title="Wind speed trend" description="Monthly mean wind speed at 100 m hub height">
          <ChartContainer config={windConfig} className="aspect-auto h-56 w-full">
            <LineChart data={sampleData} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} domain={[0, 10]} />
              <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
              <Line
                dataKey="windSpeed"
                type="monotone"
                stroke="var(--color-windSpeed)"
                strokeWidth={2}
                dot={{ r: 3, fill: 'var(--color-windSpeed)' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title="Solar vs wind comparison" description="Monthly capacity factor by resource">
          <ChartContainer config={comparisonConfig} className="aspect-auto h-60 w-full">
            <BarChart data={sampleData} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} unit="%" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="solarCf" fill="var(--color-solarCf)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="windCf" fill="var(--color-windCf)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Monthly renewable energy potential"
          description="Estimated generation per kW installed"
        >
          <ChartContainer config={yieldConfig} className="aspect-auto h-60 w-full">
            <BarChart data={sampleData} margin={{ left: -8, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="solarYield" stackId="yield" fill="var(--color-solarYield)" />
              <Bar
                dataKey="windYield"
                stackId="yield"
                fill="var(--color-windYield)"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </ChartCard>
      </div>
    </section>
  )
}
