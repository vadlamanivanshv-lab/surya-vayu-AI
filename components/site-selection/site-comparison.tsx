'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { assessSite, type Site } from '@/lib/site-resource'
import { useSiteResource } from './site-assessment'

export const MAX_COMPARE = 4

function ComparisonRow({ site, onRemove, onFocus }: { site: Site; onRemove: () => void; onFocus: () => void }) {
  const { data, error } = useSiteResource(site)
  const a = data ? assessSite(data) : null

  const cell = (value: React.ReactNode) =>
    a ? value : error ? <span className="text-destructive">—</span> : <Skeleton className="h-4 w-10" />

  return (
    <tr className="border-b border-border last:border-0">
      <th scope="row" className="py-3 pr-3 text-left font-medium">
        <button type="button" onClick={onFocus} className="text-left underline-offset-4 hover:underline">
          {site.district}
          <span className="block text-xs font-normal text-muted-foreground">{site.state}</span>
        </button>
      </th>
      <td className="py-3 pr-3 tabular-nums">{cell(a?.overallScore)}</td>
      <td className="py-3 pr-3 tabular-nums text-solar-ink">{cell(a?.solarScore)}</td>
      <td className="py-3 pr-3 tabular-nums text-wind-ink">{cell(a?.windScore)}</td>
      <td className="hidden py-3 pr-3 tabular-nums md:table-cell">{cell(a?.pvYield.toLocaleString('en-IN'))}</td>
      <td className="hidden py-3 pr-3 md:table-cell">{cell(a?.recommendation)}</td>
      <td className="py-3 text-right">
        <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label={`Remove ${site.district} from comparison`}>
          <X aria-hidden />
        </Button>
      </td>
    </tr>
  )
}

export function SiteComparison({
  sites,
  onRemove,
  onFocus,
}: {
  sites: Site[]
  onRemove: (id: string) => void
  onFocus: (site: Site) => void
}) {
  return (
    <section aria-labelledby="compare-title" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 md:p-6">
      <div className="flex flex-col gap-1">
        <h2 id="compare-title" className="text-lg font-semibold">
          Site comparison
        </h2>
        <p className="text-sm text-muted-foreground">
          {sites.length
            ? `${sites.length} of ${MAX_COMPARE} sites — scores out of 100.`
            : `Add up to ${MAX_COMPARE} districts to compare them side by side.`}
        </p>
      </div>
      {sites.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th scope="col" className="pb-2 pr-3 font-medium">District</th>
                <th scope="col" className="pb-2 pr-3 font-medium">Overall</th>
                <th scope="col" className="pb-2 pr-3 font-medium">Solar</th>
                <th scope="col" className="pb-2 pr-3 font-medium">Wind</th>
                <th scope="col" className="hidden pb-2 pr-3 font-medium md:table-cell">PV kWh/kWp</th>
                <th scope="col" className="hidden pb-2 pr-3 font-medium md:table-cell">Recommendation</th>
                <th scope="col" className="pb-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <ComparisonRow key={site.id} site={site} onRemove={() => onRemove(site.id)} onFocus={() => onFocus(site)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
