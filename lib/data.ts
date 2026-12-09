'use client'

import useSWR, { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'
import type { AnalysisRow, Place, Preferences } from '@/lib/types'

export const RECENT_KEY = 'analyses:recent'
export const SAVED_KEY = 'locations:saved'
export const PREFS_KEY = 'preferences'

export function useRecentAnalyses() {
  return useSWR<AnalysisRow[]>(RECENT_KEY, async () => {
    const { data, error } = await createClient()
      .from('analyses')
      .select('id, title, mode, status, created_at, location_id, assumptions, report_path')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) throw error
    return data as AnalysisRow[]
  })
}

export type SavedLocation = {
  id: string
  label: string
  created_at: string
  location: Place & { id: string }
}

export function useSavedLocations() {
  return useSWR<SavedLocation[]>(SAVED_KEY, async () => {
    const { data, error } = await createClient()
      .from('saved_locations')
      .select('id, label, created_at, location:locations(id, name, state, district, postcode, latitude, longitude)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as unknown as SavedLocation[]
  })
}

export function usePreferences() {
  return useSWR<Preferences | null>(PREFS_KEY, async () => {
    const { data, error } = await createClient()
      .from('user_preferences')
      .select('user_id, language, default_capacity_kw, default_tariff_inr, default_hub_height_m')
      .maybeSingle()
    if (error) throw error
    return data as Preferences | null
  })
}

async function currentUserId() {
  const { data } = await createClient().auth.getUser()
  if (!data.user) throw new Error('Not authenticated')
  return data.user.id
}

export async function createLocation(place: Place) {
  const userId = await currentUserId()
  const { data, error } = await createClient()
    .from('locations')
    .insert({
      user_id: userId,
      name: place.name.slice(0, 200),
      state: place.state ?? null,
      district: place.district ?? null,
      postcode: place.postcode ?? null,
      latitude: place.latitude,
      longitude: place.longitude,
    })
    .select('id')
    .single()
  if (error) throw error
  return data.id as string
}

export async function saveLocation(place: Place, label?: string) {
  const userId = await currentUserId()
  const locationId = await createLocation(place)
  const { error } = await createClient()
    .from('saved_locations')
    .insert({ user_id: userId, location_id: locationId, label: (label ?? place.name).slice(0, 120) })
  if (error) throw error
  await mutate(SAVED_KEY)
}

export async function deleteSavedLocation(id: string) {
  const { error } = await createClient().from('saved_locations').delete().eq('id', id)
  if (error) throw error
  await mutate(SAVED_KEY)
}

export async function saveAnalysis(input: {
  mode: AnalysisRow['mode']
  title: string
  place: Place | null
  assumptions: Record<string, unknown>
  datasetRefs: unknown[]
  results: Record<string, unknown>
}) {
  const supabase = createClient()
  const userId = await currentUserId()
  const locationId = input.place ? await createLocation(input.place) : null
  const { data, error } = await supabase
    .from('analyses')
    .insert({
      user_id: userId,
      location_id: locationId,
      mode: input.mode,
      title: input.title.slice(0, 160),
      assumptions: input.assumptions,
      dataset_refs: input.datasetRefs,
    })
    .select('id')
    .single()
  if (error) throw error
  const { error: resultError } = await supabase.from('analysis_results').insert({
    analysis_id: data.id,
    user_id: userId,
    result_type: input.mode,
    data: { ...input.results, place: input.place },
  })
  if (resultError) throw resultError
  await mutate(RECENT_KEY)
  return data.id as string
}

export async function renameAnalysis(id: string, title: string) {
  const clean = title.trim().slice(0, 160)
  if (!clean) return
  const { error } = await createClient()
    .from('analyses')
    .update({ title: clean, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
  await mutate(RECENT_KEY)
}

export async function deleteAnalysis(id: string) {
  const supabase = createClient()
  const { data: files } = await supabase
    .from('uploaded_files')
    .select('storage_path')
    .eq('analysis_id', id)
  const { data: analysis } = await supabase.from('analyses').select('report_path').eq('id', id).maybeSingle()
  const paths = [
    ...(files ?? []).map((f) => f.storage_path as string),
    ...(analysis?.report_path ? [analysis.report_path as string] : []),
  ]
  if (paths.length) await supabase.storage.from('user-uploads').remove(paths)
  await supabase.from('uploaded_files').delete().eq('analysis_id', id)
  const { error } = await supabase.from('analyses').delete().eq('id', id)
  if (error) throw error
  await mutate(RECENT_KEY)
}

export async function fetchAnalysis(id: string) {
  const supabase = createClient()
  const [{ data: analysis, error }, { data: result }] = await Promise.all([
    supabase.from('analyses').select('id, title, mode, status, created_at, location_id, assumptions, report_path').eq('id', id).maybeSingle(),
    supabase.from('analysis_results').select('data').eq('analysis_id', id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ])
  if (error) throw error
  if (!analysis) return null
  return { analysis: analysis as AnalysisRow, data: (result?.data ?? null) as Record<string, unknown> | null }
}
