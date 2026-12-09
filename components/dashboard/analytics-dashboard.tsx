'use client'

import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Info,
  Sun,
  Wind,
  Zap,
} from 'lucide-react'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

type Period = '30d' | '90d' | '12m'
type Resource = 'all' | 'solar' | 'wind'

const monthlyData = [
  { month: 'Jan', ghi: 4.6, wind: 3.8, solarCf: 19, windCf: 14, solarYield: 139, windYield: 102 },
  { month: 'Feb', ghi: 5.4, wind: 4.0, solarCf: 21, windCf: 15, solarYield: 153, windYield: 110 },
  { month: 'Mar', ghi: 6.2, wind: 4.3, solarCf: 23, windCf: 17, solarYield: 168, windYield: 124 },
  { month: 'Apr', ghi: 6.8, wind: 4.9, solarCf: 24, windCf: 21, solarYield: 175, windYield: 153 },
  { month: 'May', ghi: 7.0, wind: 6.2, solarCf: 24, windCf: 30, solarYield: 175, windYield: 219 },
  { month: 'Jun', ghi: 6.1, wind: 7.6, solarCf: 20, windCf: 38, solarYield: 146, windYield: 277 },
  { month: 'Jul', ghi: 4.9, wind: 8.1, solarCf: 15, windCf: 42, solarYield: 110, windYield: 307 },
  { month: 'Aug', ghi: 4.7, wind: 7.4, solarCf: 15, windCf: 37, solarYield: 110, windYield: 270 },
  { month: 'Sep', ghi: 5.6, wind: 5.6, solarCf: 19, windCf: 25, solarYield: 139, windYield: 183 },
  { month: 'Oct', ghi: 5.5, wind: 3.9, solarCf: 20, windCf: 15, solarYield: 146, windYield: 110 },
  { month: 'Nov', ghi: 4.8, wind: 3.5, solarCf: 19, windCf: 12, solarYield: 139, windYield: 88 },
  { month: 'Dec', ghi: 4.3, wind: 3.6, solarCf: 18, windCf: 13, solarYield: 131, windYield: 95 },
]

const recentData = [
  { label: 'Week 1', solar: 31.2, wind: 18.4 },
  { label: 'Week 2', solar: 34.8, wind: 21.6 },
  { label: 'Week 3', solar: 32.6, wind: 24.1 },
  { label: 'Week 4', solar: 36.1, wind: 22.8 },
]

const solarConfig = {
  ghi: { label: 'GHI (kWh/m²/day)', color: 'var(--chart-1)' },
} satisfies ChartConfig

const windConfig = {
  wind: { label: 'Wind speed (m/s)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const capacityConfig = {
  solarCf: { label: 'Solar capacity factor', color: 'var(--chart-1)' },
  windCf: { label: 'Wind capacity factor', color: 'var(--chart-2)' },
} satisfies ChartConfig

const yieldConfig = {
  solarYield: { label: 'Solar yield (kWh/kW)', color: 'var(--chart-1)' },
  windYield: { label: 'Wind yield (kWh/kW)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const recentConfig = {
  solar: { label: 'Solar (relative units)', color: 'var(--chart-1)' },
  wind: { label: 'Wind (relative units)', color: 'var(--chart-2)' },
} satisfies ChartConfig

const axisProps = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  fontSize: 12,
} as const

function MetricCard({
  title,
  value,
  unit,
  detail,
  trend,
  icon: Icon,
}: {
  title: string
  value: string
  unit?: string
  detail: string
  trend: 'up' | 'down' | 'neutral'
  icon: typeof Sun
}) {
  const TrendIcon = trend === 'down' ? ArrowDownRight : ArrowUpRight
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{title}</p>
        <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {trend !== 'neutral' ? (
          <TrendIcon className={`size-3.5 ${trend === 'up' ? 'text-emerald-500' : 'text-amber-500'}`} />
        ) : null}
        <span>{detail}</span>
      </div>
    </div>
  )
}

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
    <section className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}

export function AnalyticsDashboard() {
  const [period, setPeriod] = useState<Period>('12m')
  const [resource, setResource] = useState<Resource>('all')

  const chartData = useMemo(() => {
    if (period === '30d') {
      return recentData.map((item) => ({
        label: item.label.replace('Week ', 'W'),
        solar: item.solar,
        wind: item.wind,
      }))
    }
    if (period === '90d') {
      return monthlyData.slice(9, 12).map((item) => ({
        label: item.month,
        solar: item.solarYield / 4,
        wind: item.windYield / 4,
      }))
    }
    return monthlyData.map((item) => ({
      label: item.month,
      solar: item.solarYield,
      wind: item.windYield,
    }))
  }, [period])

  const isAnnual = period === '12m'
  const showSolar = resource !== 'wind'
  const showWind = resource !== 'solar'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Activity className="size-4" />
            </span>
            <h2 className="text-lg font-semibold">Renewable resource performance</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Explore resource availability, estimated generation and seasonal patterns.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            {([
              ['30d', '30 days'],
              ['90d', '90 days'],
              ['12m', '12 months'],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setPeriod(value)}
                aria-pressed={period === value}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  period === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            aria-label="Filter resource"
            value={resource}
            onChange={(event) => setResource(event.target.value as Resource)}
            className="h-9 rounded-lg border border-border bg-card px-3 text-sm"
          >
            <option value="all">All resources</option>
            <option value="solar">Solar only</option>
            <option value="wind">Wind only</option>
          </select>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-amber-500" />
        <p>
          <span className="font-medium text-foreground">Illustrative analytics dataset.</span>{' '}
          These rounded climatology-style values demonstrate the dashboard and are not live readings,
          site-specific measurements, or verified project results. Analytics can be connected to saved
          assessments and imported datasets in the integration phase.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {showSolar && (
          <MetricCard
            title="Average solar GHI"
            value="5.5"
            unit="kWh/m²/day"
            detail="Illustrative annual daily average"
            trend="up"
            icon={Sun}
          />
        )}
        {showWind && (
          <MetricCard
            title="Average wind speed"
            value="5.0"
            unit="m/s"
            detail="Illustrative resource profile"
            trend="up"
            icon={Wind}
          />
        )}
        <MetricCard
          title="Combined resource index"
          value="72"
          unit="/ 100"
          detail="Demo index, not a bankable score"
          trend="neutral"
          icon={Zap}
        />
        <MetricCard
          title="Data coverage"
          value={isAnnual ? '12' : period === '90d' ? '3' : '4'}
          unit={isAnnual ? 'months' : period === '90d' ? 'months' : 'weeks'}
          detail="Periods represented in this demo"
          trend="neutral"
          icon={Activity}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {showSolar && (
          <ChartCard title="Solar irradiance trend" description="Monthly mean global horizontal irradiance">
            <ChartContainer config={solarConfig} className="aspect-auto h-64 w-full">
              <AreaChart data={monthlyData} margin={{ left: -16, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="analytics-solar-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-ghi)" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="var(--color-ghi)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" {...axisProps} />
                <YAxis {...axisProps} domain={[0, 8]} />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Area dataKey="ghi" type="monotone" stroke="var(--color-ghi)" strokeWidth={2} fill="url(#analytics-solar-fill)" />
              </AreaChart>
            </ChartContainer>
          </ChartCard>
        )}

        {showWind && (
          <ChartCard title="Wind speed trend" description="Illustrative monthly mean wind speed">
            <ChartContainer config={windConfig} className="aspect-auto h-64 w-full">
              <LineChart data={monthlyData} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" {...axisProps} />
                <YAxis {...axisProps} domain={[0, 10]} unit=" m/s" />
                <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                <Line dataKey="wind" type="monotone" stroke="var(--color-wind)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
              </LineChart>
            </ChartContainer>
          </ChartCard>
        )}

        <ChartCard title="Solar vs wind capacity factor" description="Illustrative monthly capacity factor comparison">
          <ChartContainer config={capacityConfig} className="aspect-auto h-64 w-full">
            <BarChart data={monthlyData} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} unit="%" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {showSolar ? <Bar dataKey="solarCf" fill="var(--color-solarCf)" radius={[3, 3, 0, 0]} /> : null}
              {showWind ? <Bar dataKey="windCf" fill="var(--color-windCf)" radius={[3, 3, 0, 0]} /> : null}
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard title="Estimated energy yield" description="Illustrative monthly generation per kW installed">
          <ChartContainer config={yieldConfig} className="aspect-auto h-64 w-full">
            <BarChart data={monthlyData} margin={{ left: -16, right: 8, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              {showSolar ? <Bar dataKey="solarYield" fill="var(--color-solarYield)" radius={[3, 3, 0, 0]} /> : null}
              {showWind ? <Bar dataKey="windYield" fill="var(--color-windYield)" radius={[3, 3, 0, 0]} /> : null}
            </BarChart>
          </ChartContainer>
        </ChartCard>
      </div>

      <ChartCard
        title="Recent output comparison"
        description="Illustrative normalized generation profile for the selected period"
      >
        <ChartContainer config={recentConfig} className="aspect-auto h-64 w-full">
          <ComposedChart data={chartData} margin={{ left: -12, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis {...axisProps} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            {showSolar ? <Bar dataKey="solar" fill="var(--color-solar)" radius={[3, 3, 0, 0]} /> : null}
            {showWind ? <Line dataKey="wind" type="monotone" stroke="var(--color-wind)" strokeWidth={2} dot={{ r: 3 }} /> : null}
          </ComposedChart>
        </ChartContainer>
      </ChartCard>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Download className="size-4" />
          </span>
          <div>
            <h3 className="font-semibold">Connect your project data</h3>
            <p className="text-sm text-muted-foreground">
              This analytics view currently uses demonstration data. Project-specific analytics will be available
              when saved assessments and user datasets are connected.
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
          Demo data
        </span>
      </div>
    </div>
  )
}
