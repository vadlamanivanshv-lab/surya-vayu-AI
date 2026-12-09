export type Mode = 'site' | 'live' | 'user_data'

export type Place = {
  name: string
  state?: string | null
  district?: string | null
  postcode?: string | null
  latitude: number
  longitude: number
}

export type AnalysisRow = {
  id: string
  title: string
  mode: Mode
  status: 'pending' | 'completed' | 'failed'
  created_at: string
  location_id: string | null
  assumptions: Record<string, unknown>
  report_path: string | null
}

export type Profile = {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  city: string | null
  state: string | null
  user_type: 'individual' | 'institutional' | 'developer' | null
  area_of_interest: 'solar' | 'wind' | 'both' | null
  language: 'en' | 'hi' | 'te'
}

export type Preferences = {
  user_id: string
  language: 'en' | 'hi' | 'te'
  default_capacity_kw: number | null
  default_tariff_inr: number | null
  default_hub_height_m: number | null
}
