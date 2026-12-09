'use client'

import { useMemo, useState } from 'react'
import { geoMercator, geoPath, type GeoProjection } from 'd3-geo'
import type { FeatureCollection, Geometry } from 'geojson'
import { cn } from '@/lib/utils'
import type { DistrictFeature, IndiaGeo, StateFeature } from './use-india-geo'

const WIDTH = 640
const HEIGHT = 700

type Props = {
  geo: IndiaGeo
  selectedState: string | null
  selectedDistrictId: string | null
  comparedIds: string[]
  onSelectState: (state: string) => void
  onSelectDistrict: (district: DistrictFeature) => void
}

function activate(handler: () => void) {
  return (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handler()
    }
  }
}

export function IndiaMap({
  geo,
  selectedState,
  selectedDistrictId,
  comparedIds,
  onSelectState,
  onSelectDistrict,
}: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const stateDistricts = selectedState ? (geo.districtsByState.get(selectedState) ?? []) : []

  const path = useMemo(() => {
    const focus: FeatureCollection<Geometry> = {
      type: 'FeatureCollection',
      features: stateDistricts.length ? stateDistricts : geo.states,
    }
    const projection = geoMercator().fitExtent(
      [
        [16, 16],
        [WIDTH - 16, HEIGHT - 16],
      ],
      focus,
    )
    return geoPath(projection)
  }, [geo.states, stateDistricts])

  const toPoint = path.projection() as GeoProjection

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="group"
        aria-label={selectedState ? `Districts of ${selectedState}` : 'States of India'}
      >
        {selectedState
          ? geo.states.map((s: StateFeature) => (
              <path
                key={s.properties.st_nm}
                d={path(s) ?? undefined}
                className={cn(
                  'stroke-background transition-colors',
                  s.properties.st_nm === selectedState ? 'fill-transparent' : 'fill-muted',
                )}
                strokeWidth={1}
              />
            ))
          : geo.states.map((s: StateFeature) => {
              const name = s.properties.st_nm
              return (
                <path
                  key={name}
                  d={path(s) ?? undefined}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${name}`}
                  onClick={() => onSelectState(name)}
                  onKeyDown={activate(() => onSelectState(name))}
                  onMouseEnter={() => setHovered(name)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer fill-map-land stroke-background outline-none transition-colors hover:fill-solar focus-visible:fill-solar"
                  strokeWidth={0.8}
                />
              )
            })}

        {stateDistricts.map((d) => {
          const isSelected = d.id === selectedDistrictId
          const isCompared = comparedIds.includes(d.id)
          return (
            <path
              key={d.id}
              d={path(d) ?? undefined}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`Select ${d.properties.district}`}
              onClick={() => onSelectDistrict(d)}
              onKeyDown={activate(() => onSelectDistrict(d))}
              onMouseEnter={() => setHovered(d.properties.district)}
              onMouseLeave={() => setHovered(null)}
              className={cn(
                'cursor-pointer stroke-background outline-none transition-colors focus-visible:fill-solar/70',
                isSelected
                  ? 'fill-solar'
                  : isCompared
                    ? 'fill-wind'
                    : 'fill-map-land hover:fill-solar/60',
              )}
              strokeWidth={1}
            />
          )
        })}

        {stateDistricts
          .filter((d) => d.id === selectedDistrictId)
          .map((d) => {
            const point = toPoint(d.centroid)
            if (!point) return null
            return (
              <g key={`pin-${d.id}`} transform={`translate(${point[0]}, ${point[1]})`} pointerEvents="none">
                <circle r={9} className="fill-background" />
                <circle r={5} className="fill-solar-ink" />
              </g>
            )
          })}
      </svg>

      <div
        className="pointer-events-none absolute top-3 left-3 rounded-md border border-border bg-card/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm"
        aria-live="polite"
      >
        {hovered ?? (selectedState ? 'Pick a district' : 'Pick a state')}
      </div>
    </div>
  )
}
