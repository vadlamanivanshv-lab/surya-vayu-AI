'use client'

import { useState } from 'react'
import { ArrowLeft, Crosshair } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Site } from '@/lib/site-resource'
import { IndiaMap } from './india-map'
import { SiteAssessment } from './site-assessment'
import { MAX_COMPARE, SiteComparison } from './site-comparison'
import { useIndiaGeo, type DistrictFeature } from './use-india-geo'

function toSite(d: DistrictFeature): Site {
  return {
    id: d.id,
    district: d.properties.district,
    state: d.properties.st_nm,
    lon: d.centroid[0],
    lat: d.centroid[1],
  }
}

export function SiteSelectionView() {
  const { geo, error } = useIndiaGeo()
  const [selectedState, setSelectedState] = useState<string | null>(null)
  const [site, setSite] = useState<Site | null>(null)
  const [compared, setCompared] = useState<Site[]>([])

  const districts = selectedState && geo ? (geo.districtsByState.get(selectedState) ?? []) : []

  const chooseState = (state: string | null) => {
    setSelectedState(state)
    setSite(null)
  }

  const chooseDistrict = (d: DistrictFeature) => setSite(toSite(d))

  const focusSite = (s: Site) => {
    setSelectedState(s.state)
    setSite(s)
  }

  const toggleCompare = (s: Site) =>
    setCompared((prev) =>
      prev.some((c) => c.id === s.id)
        ? prev.filter((c) => c.id !== s.id)
        : prev.length < MAX_COMPARE
          ? [...prev, s]
          : prev,
    )

  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">Find where the sun and wind work hardest</h2>
        <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
          Pick a state and district on the map to score its solar and wind resource from NASA POWER long-term climatology,
          then compare shortlisted sites side by side.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section aria-label="Location picker" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="state-select" className="text-xs font-medium text-muted-foreground">
                State / UT
              </label>
              <Select
                value={selectedState}
                onValueChange={(value) => chooseState(value as string | null)}
                disabled={!geo}
              >
                <SelectTrigger id="state-select" className="h-10 w-full">
                  <SelectValue placeholder="Select a state" />
                </SelectTrigger>
                <SelectContent>
                  {geo?.stateNames.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="district-select" className="text-xs font-medium text-muted-foreground">
                District
              </label>
              <Select
                value={site?.id ?? null}
                onValueChange={(value) => {
                  const d = districts.find((x) => x.id === value)
                  if (d) chooseDistrict(d)
                }}
                items={districts.map((d) => ({ value: d.id, label: d.properties.district }))}
                disabled={!districts.length}
              >
                <SelectTrigger id="district-select" className="h-10 w-full">
                  <SelectValue placeholder={selectedState ? 'Select a district' : 'Choose a state first'} />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.properties.district}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedState && (
            <Button variant="ghost" size="sm" className="self-start" onClick={() => chooseState(null)}>
              <ArrowLeft aria-hidden />
              All of India
            </Button>
          )}

          <div className="rounded-lg bg-muted/50">
            {geo ? (
              <IndiaMap
                geo={geo}
                selectedState={selectedState}
                selectedDistrictId={site?.id ?? null}
                comparedIds={compared.map((c) => c.id)}
                onSelectState={chooseState}
                onSelectDistrict={chooseDistrict}
              />
            ) : error ? (
              <p role="alert" className="p-6 text-sm text-destructive">
                The map could not be loaded. Refresh to try again.
              </p>
            ) : (
              <Skeleton className="aspect-[640/700] w-full" />
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-solar" aria-hidden /> Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-wind" aria-hidden /> In comparison
            </span>
          </div>
        </section>

        {site ? (
          <SiteAssessment
            key={site.id}
            site={site}
            isCompared={compared.some((c) => c.id === site.id)}
            canCompare={compared.length < MAX_COMPARE}
            onToggleCompare={() => toggleCompare(site)}
          />
        ) : (
          <section className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-solar-soft text-solar-ink">
              <Crosshair className="size-6" aria-hidden />
            </span>
            <h2 className="text-lg font-semibold">No site selected</h2>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {selectedState
                ? `Click a district in ${selectedState} or pick one from the list to run a resource assessment.`
                : 'Click a state on the map or use the filters to zoom in to its districts.'}
            </p>
          </section>
        )}
      </div>

      <SiteComparison
        sites={compared}
        onRemove={(id) => setCompared((prev) => prev.filter((c) => c.id !== id))}
        onFocus={focusSite}
      />
    </>
  )
}
