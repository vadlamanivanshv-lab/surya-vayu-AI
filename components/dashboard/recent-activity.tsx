'use client'

import { useState } from 'react'
import { FileSpreadsheet, FileText, MapPin, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DataStatusBadge } from './data-status-badge'

type ActivityType = 'assessment' | 'dataset' | 'report'
type ActivityStatus = 'Completed' | 'Processing' | 'Draft'

type ActivityItem = {
  id: string
  type: ActivityType
  name: string
  detail: string
  date: string
  status: ActivityStatus
}

const typeMeta: Record<ActivityType, { label: string; icon: LucideIcon; tile: string }> = {
  assessment: { label: 'Site assessment', icon: MapPin, tile: 'bg-solar-soft text-solar-ink' },
  dataset: { label: 'Dataset', icon: FileSpreadsheet, tile: 'bg-wind-soft text-wind-ink' },
  report: { label: 'Report', icon: FileText, tile: 'bg-muted text-navy' },
}

const statusStyles: Record<ActivityStatus, string> = {
  Completed: 'bg-wind-soft text-wind-ink',
  Processing: 'bg-solar-soft text-solar-ink',
  Draft: 'bg-muted text-muted-foreground',
}

const exampleActivity: ActivityItem[] = [
  {
    id: 'ex-1',
    type: 'assessment',
    name: 'Example: Jaisalmer, Rajasthan',
    detail: 'Hybrid solar + wind',
    date: '2026-12-04',
    status: 'Completed',
  },
  {
    id: 'ex-2',
    type: 'dataset',
    name: 'Example: hourly_weather_2025.csv',
    detail: '8,760 rows',
    date: '2026-12-03',
    status: 'Processing',
  },
  {
    id: 'ex-3',
    type: 'report',
    name: 'Example: Coastal wind feasibility',
    detail: 'PDF report',
    date: '2026-12-01',
    status: 'Draft',
  },
  {
    id: 'ex-4',
    type: 'assessment',
    name: 'Example: Anantapur, Andhra Pradesh',
    detail: 'Solar only',
    date: '2026-11-28',
    status: 'Completed',
  },
]

const filters: { value: ActivityType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'assessment', label: 'Assessments' },
  { value: 'dataset', label: 'Datasets' },
  { value: 'report', label: 'Reports' },
]

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function RecentActivity() {
  const [filter, setFilter] = useState<ActivityType | 'all'>('all')
  const items =
    filter === 'all' ? exampleActivity : exampleActivity.filter((item) => item.type === filter)

  return (
    <section
      aria-labelledby="activity-heading"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h2 id="activity-heading" className="text-lg font-semibold">
              Recent activity
            </h2>
            <DataStatusBadge status="sample" />
          </div>
          <p className="text-sm text-muted-foreground">
            Example entries show how your assessments, datasets and reports will appear.
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter activity"
          className="flex w-fit gap-1 rounded-lg bg-muted p-1"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-md px-3 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                filter === f.value && 'bg-card text-foreground shadow-xs',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">Recent activity (example entries)</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">
                Item
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Type
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Date
              </th>
              <th scope="col" className="py-2 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const meta = typeMeta[item.type]
              return (
                <tr key={item.id} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-md',
                          meta.tile,
                        )}
                      >
                        <meta.icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{item.name}</span>
                        <span className="text-xs text-muted-foreground">{item.detail}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{meta.label}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                    <time dateTime={item.date}>{dateFormatter.format(new Date(item.date))}</time>
                  </td>
                  <td className="py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                        statusStyles[item.status],
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
