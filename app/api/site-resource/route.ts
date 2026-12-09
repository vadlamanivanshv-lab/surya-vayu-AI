import { NextResponse, type NextRequest } from 'next/server'
import type { ResourceSeries, SiteResource } from '@/lib/site-resource'

const MONTH_KEYS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const FILL_VALUE = -999

// Bounding box around India including island territories.
const LAT_RANGE = [6, 37.5] as const
const LON_RANGE = [68, 98] as const

type PowerParameter = Record<string, number>

function parseCoordinate(raw: string | null, [min, max]: readonly [number, number]) {
  if (raw === null || raw.trim() === '') return null
  const value = Number(raw)
  if (!Number.isFinite(value) || value < min || value > max) return null
  return Math.round(value * 1000) / 1000
}

function toSeries(parameter: PowerParameter | undefined): ResourceSeries | null {
  if (!parameter) return null
  const monthly = MONTH_KEYS.map((key) => parameter[key])
  const annual = parameter.ANN
  if ([...monthly, annual].some((v) => typeof v !== 'number' || v === FILL_VALUE)) return null
  return { monthly, annual }
}

export async function GET(request: NextRequest) {
  const lat = parseCoordinate(request.nextUrl.searchParams.get('lat'), LAT_RANGE)
  const lon = parseCoordinate(request.nextUrl.searchParams.get('lon'), LON_RANGE)

  if (lat === null || lon === null) {
    return NextResponse.json({ error: 'Provide a latitude and longitude within India.' }, { status: 400 })
  }

  const upstream = new URL('https://power.larc.nasa.gov/api/temporal/climatology/point')
  upstream.search = new URLSearchParams({
    parameters: 'ALLSKY_SFC_SW_DWN,WS50M,T2M',
    community: 'RE',
    latitude: String(lat),
    longitude: String(lon),
    format: 'JSON',
  }).toString()

  try {
    const response = await fetch(upstream, {
      next: { revalidate: 60 * 60 * 24 * 30 },
      signal: AbortSignal.timeout(20_000),
    })
    if (!response.ok) {
      return NextResponse.json({ error: 'NASA POWER is unavailable right now.' }, { status: 502 })
    }

    const payload = await response.json()
    const parameters = payload?.properties?.parameter ?? {}
    const ghi = toSeries(parameters.ALLSKY_SFC_SW_DWN)
    const wind = toSeries(parameters.WS50M)
    const temperature = toSeries(parameters.T2M)

    if (!ghi || !wind || !temperature) {
      return NextResponse.json({ error: 'No climatology is available for this location.' }, { status: 502 })
    }

    const result: SiteResource = {
      lat,
      lon,
      ghi,
      wind,
      temperature,
      source: 'NASA POWER',
      period: typeof payload?.header?.range === 'string' ? payload.header.range : 'Long-term climatology',
    }

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=2592000, stale-while-revalidate=86400' },
    })
  } catch {
    return NextResponse.json({ error: 'Could not reach NASA POWER. Try again shortly.' }, { status: 504 })
  }
}
