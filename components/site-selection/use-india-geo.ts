'use client'

import { useMemo } from 'react'
import useSWR from 'swr'
import { geoCentroid } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Feature, FeatureCollection, Geometry } from 'geojson'
import { fetchJson } from '@/lib/site-resource'

type Topology = Parameters<typeof feature>[0]
type GeometryCollection = Parameters<typeof feature>[1]

export type StateProps = { st_nm: string; st_code: string }
export type DistrictProps = { district: string; st_nm: string; dt_code: string }

export type StateFeature = Feature<Geometry, StateProps>
export type DistrictFeature = Feature<Geometry, DistrictProps> & {
  id: string
  centroid: [number, number]
}

type IndiaTopology = Topology & {
  objects: { states: GeometryCollection; districts: GeometryCollection }
}

export type IndiaGeo = {
  states: StateFeature[]
  districts: DistrictFeature[]
  districtsByState: Map<string, DistrictFeature[]>
  stateNames: string[]
}

export function districtId(props: DistrictProps) {
  return `${props.st_nm}::${props.dt_code}`
}

export function useIndiaGeo() {
  const { data, error, isLoading } = useSWR<IndiaTopology>('/data/india-districts.json', fetchJson, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  })

  const geo = useMemo<IndiaGeo | null>(() => {
    if (!data) return null
    const states = (
      feature(data, data.objects.states) as FeatureCollection<Geometry, StateProps>
    ).features
    const districts = (
      feature(data, data.objects.districts) as FeatureCollection<Geometry, DistrictProps>
    ).features.map((f) => ({
      ...f,
      id: districtId(f.properties),
      centroid: geoCentroid(f) as [number, number],
    }))

    const districtsByState = new Map<string, DistrictFeature[]>()
    for (const d of districts) {
      const list = districtsByState.get(d.properties.st_nm) ?? []
      list.push(d)
      districtsByState.set(d.properties.st_nm, list)
    }
    for (const list of districtsByState.values()) {
      list.sort((a, b) => a.properties.district.localeCompare(b.properties.district))
    }

    const stateNames = [...districtsByState.keys()].sort((a, b) => a.localeCompare(b))
    return { states, districts, districtsByState, stateNames }
  }, [data])

  return { geo, error, isLoading }
}
