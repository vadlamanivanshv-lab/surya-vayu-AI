export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export type ResourceSeries = { monthly: number[]; annual: number }

export type SiteResource = {
  lat: number
  lon: number
  ghi: ResourceSeries
  wind: ResourceSeries
  temperature: ResourceSeries
  source: string
  period: string
}

export type Site = {
  id: string
  district: string
  state: string
  lat: number
  lon: number
}

export type Recommendation = 'Hybrid solar + wind' | 'Solar-led' | 'Wind-led' | 'Moderate potential' | 'Low potential'

export type SiteAssessment = {
  solarScore: number
  windScore: number
  overallScore: number
  pvYield: number
  windPowerDensity: number
  recommendation: Recommendation
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

const PERFORMANCE_RATIO = 0.78
const PV_TEMP_COEFFICIENT = 0.004
const AIR_DENSITY = 1.225
const RAYLEIGH_ENERGY_PATTERN_FACTOR = 1.91

/**
 * Screening-level scores. GHI of 6.5 kWh/m²/day and 7.5 m/s at 50 m
 * are treated as top-tier resources for India; floors at 3.5 and 3.0.
 */
export function assessSite(resource: SiteResource): SiteAssessment {
  const solarScore = Math.round(clamp01((resource.ghi.annual - 3.5) / 3) * 100)
  const windScore = Math.round(clamp01((resource.wind.annual - 3) / 4.5) * 100)

  const cellTemperature = resource.temperature.annual + 20
  const thermalLoss = PV_TEMP_COEFFICIENT * Math.max(0, cellTemperature - 25)
  const pvYield = Math.round(resource.ghi.annual * 365 * PERFORMANCE_RATIO * (1 - thermalLoss))

  const windPowerDensity = Math.round(
    0.5 * AIR_DENSITY * resource.wind.annual ** 3 * RAYLEIGH_ENERGY_PATTERN_FACTOR,
  )

  const high = Math.max(solarScore, windScore)
  const low = Math.min(solarScore, windScore)
  const overallScore = Math.min(100, Math.round(high + low * 0.25))

  let recommendation: Recommendation
  if (solarScore >= 60 && windScore >= 60) recommendation = 'Hybrid solar + wind'
  else if (solarScore >= 60 && solarScore >= windScore) recommendation = 'Solar-led'
  else if (windScore >= 60) recommendation = 'Wind-led'
  else if (high >= 40) recommendation = 'Moderate potential'
  else recommendation = 'Low potential'

  return { solarScore, windScore, overallScore, pvYield, windPowerDensity, recommendation }
}

export function resourceUrl(lat: number, lon: number) {
  return `/api/site-resource?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}`
}

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? `Request failed (${response.status})`)
  }
  return response.json()
}
