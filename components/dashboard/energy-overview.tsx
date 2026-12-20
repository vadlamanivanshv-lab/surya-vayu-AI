import { ClipboardCheck, MapPinned, Minus, Sun, Wind } from 'lucide-react'
import { cn } from '@/lib/utils'

const kpis = [
  {
    label: 'Total Assessments',
    value: '0',
    unit: '',
    hint: 'Run your first assessment to begin',
    icon: ClipboardCheck,
    tile: 'bg-muted text-navy',
  },
  {
    label: 'Sites Analyzed',
    value: '0',
    unit: '',
    hint: 'No sites analyzed yet',
    icon: MapPinned,
    tile: 'bg-muted text-navy',
  },
  {
    label: 'Solar Potential',
    value: '—',
    unit: 'kWh/m²/day',
    hint: 'Available after a solar assessment',
    icon: Sun,
    tile: 'bg-solar-soft text-solar-ink',
  },
  {
    label: 'Wind Potential',
    value: '—',
    unit: 'W/m²',
    hint: 'Available after a wind assessment',
    icon: Wind,
    tile: 'bg-wind-soft text-wind-ink',
  },
]

export function EnergyOverview() {
  return (
    <section aria-labelledby="overview-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="overview-heading" className="text-lg font-semibold">
          Energy overview
        </h2>
        <p className="text-sm text-muted-foreground">
          Your figures populate here as you complete assessments.
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
          >
            <div className="flex items-center justify-between">
              <dt className="text-sm font-medium text-muted-foreground">{kpi.label}</dt>
              <span className={cn('flex size-10 items-center justify-center rounded-xl ring-1 ring-black/5 transition-transform group-hover:scale-105', kpi.tile)}>
                <kpi.icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <dd className="flex flex-col gap-2">
              <span className="flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-semibold tracking-tight">{kpi.value}</span>
                {kpi.unit ? (
                  <span className="text-xs text-muted-foreground">{kpi.unit}</span>
                ) : null}
              </span>
              <span className="flex flex-col items-start gap-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-0.5 rounded bg-muted px-1.5 py-0.5 font-medium">
                  <Minus className="size-3" aria-hidden="true" />
                  <span className="sr-only">Trend:</span>
                  No trend yet
                </span>
                <span>{kpi.hint}</span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
