\
'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, Cloud, CloudSun, Droplets, LoaderCircle, MapPin, RefreshCw,
  Search, Sun, Thermometer, Wind, Compass, Gauge, Sunrise, Sunset,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

type Place = { id: number; name: string; admin1?: string; country?: string; latitude: number; longitude: number }
type CurrentWeather = {
  time: string
  temperature_2m: number
  relative_humidity_2m: number
  apparent_temperature: number
  is_day: number
  precipitation: number
  weather_code: number
  cloud_cover: number
  pressure_msl: number
  wind_speed_10m: number
  wind_direction_10m: number
  wind_gusts_10m: number
  shortwave_radiation: number
}
type HourlyWeather = {
  time: string[]
  temperature_2m: number[]
  wind_speed_10m: number[]
  shortwave_radiation: number[]
  relative_humidity_2m: number[]
}
type Forecast = { current: CurrentWeather; hourly: HourlyWeather; timezone: string; current_units: Record<string, string> }

const quickPlaces: Place[] = [
  { id: 1, name: 'Hyderabad', admin1: 'Telangana', country: 'India', latitude: 17.385, longitude: 78.4867 },
  { id: 2, name: 'Bengaluru', admin1: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946 },
  { id: 3, name: 'Chennai', admin1: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707 },
  { id: 4, name: 'Mumbai', admin1: 'Maharashtra', country: 'India', latitude: 19.076, longitude: 72.8777 },
  { id: 5, name: 'Jaipur', admin1: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873 },
  { id: 6, name: 'Jaisalmer', admin1: 'Rajasthan', country: 'India', latitude: 26.9157, longitude: 70.9083 },
  { id: 7, name: 'Visakhapatnam', admin1: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185 },
  { id: 8, name: 'Kochi', admin1: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673 },
]

const number = (value: number | undefined, digits = 1) =>
  typeof value === 'number' && Number.isFinite(value) ? value.toFixed(digits) : '—'

function weatherDescription(code: number) {
  if (code === 0) return 'Clear sky'
  if ([1, 2].includes(code)) return 'Mainly clear'
  if (code === 3) return 'Overcast'
  if ([45, 48].includes(code)) return 'Fog'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Rain'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow'
  if ([95, 96, 99].includes(code)) return 'Thunderstorm'
  return 'Variable conditions'
}

function directionLabel(degrees: number) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return dirs[Math.round(degrees / 45) % 8]
}

function MetricCard({
  label, value, unit, icon: Icon, tone, helper,
}: {
  label: string; value: string; unit: string; icon: typeof Sun
  tone: 'solar' | 'wind' | 'neutral'; helper: string
}) {
  const iconTone = tone === 'solar'
    ? 'bg-solar-soft text-solar-ink'
    : tone === 'wind'
      ? 'bg-wind-soft text-wind-ink'
      : 'bg-muted text-navy'
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{label}</h3>
        <span className={`flex size-9 items-center justify-center rounded-lg ${iconTone}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-medium tracking-tight">{value}</span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
      <p className="text-xs text-muted-foreground">{helper}</p>
    </article>
  )
}

export function LiveModePage() {
  const [place, setPlace] = useState<Place | null>(null)
  const [query, setQuery] = useState('')
  const [matches, setMatches] = useState<Place[]>([])
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  const searchPlaces = useCallback(async (value: string) => {
    setQuery(value)
    setError('')
    if (value.trim().length < 2) {
      setMatches([])
      return
    }
    setSearching(true)
    try {
      const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
      url.search = new URLSearchParams({ name: value, count: '8', language: 'en', format: 'json' }).toString()
      const response = await fetch(url.toString())
      if (!response.ok) throw new Error('Location search is temporarily unavailable.')
      const data = await response.json()
      const results = (data.results ?? []) as Place[]
      setMatches(results.filter((item) => item.country === 'India'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not search for that location.')
      setMatches([])
    } finally {
      setSearching(false)
    }
  }, [])

  const loadForecast = useCallback(async (selected: Place) => {
    setPlace(selected)
    setLoading(true)
    setError('')
    setMatches([])
    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast')
      url.search = new URLSearchParams({
        latitude: String(selected.latitude),
        longitude: String(selected.longitude),
        current: [
          'temperature_2m', 'relative_humidity_2m', 'apparent_temperature',
          'is_day', 'precipitation', 'weather_code', 'cloud_cover', 'pressure_msl',
          'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m', 'shortwave_radiation',
        ].join(','),
        hourly: 'temperature_2m,wind_speed_10m,shortwave_radiation,relative_humidity_2m',
        forecast_days: '2',
        timezone: 'auto',
      }).toString()
      const response = await fetch(url.toString(), { cache: 'no-store' })
      if (!response.ok) throw new Error('Live weather data could not be loaded. Please try again.')
      const data = (await response.json()) as Forecast
      setForecast(data)
      setUpdatedAt(new Date())
      setQuery(`${selected.name}${selected.admin1 ? `, ${selected.admin1}` : ''}`)
    } catch (e) {
      setForecast(null)
      setError(e instanceof Error ? e.message : 'Something went wrong while loading conditions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const selectedLabel = place ? `${place.name}${place.admin1 ? `, ${place.admin1}` : ''}` : ''
    if (!query.trim() || query === selectedLabel) {
      setMatches([])
      return
    }
    const timer = window.setTimeout(() => void searchPlaces(query), 350)
    return () => window.clearTimeout(timer)
  }, [query, place, searchPlaces])

  const chartData = useMemo(() => {
    if (!forecast) return []
    const now = new Date(forecast.current.time).getTime()
    return forecast.hourly.time
      .map((time, index) => ({
        time: new Date(time).toLocaleTimeString('en-IN', { hour: 'numeric' }),
        timestamp: new Date(time).getTime(),
        temperature: forecast.hourly.temperature_2m[index],
        wind: forecast.hourly.wind_speed_10m[index],
        radiation: forecast.hourly.shortwave_radiation[index],
      }))
      .filter((item) => item.timestamp >= now)
      .slice(0, 24)
  }, [forecast])

  const c = forecast?.current
  const selectedName = place ? `${place.name}${place.admin1 ? `, ${place.admin1}` : ''}` : ''

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-2xl flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-wind-soft text-wind-ink">
              <Activity className="size-5" />
            </span>
            <h2 className="text-lg font-semibold">Live resource monitor</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Check current weather conditions and solar and wind indicators for a location in India.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-wind" />
          Weather-model data · refresh anytime
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <MapPin className="size-4 text-solar-ink" />
          <h3 className="font-semibold">Select monitoring location</h3>
        </div>
        <div className="relative flex flex-col gap-3 md:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matches[0]) void loadForecast(matches[0])
              }}
              placeholder="Search an Indian city or district…"
              aria-label="Search an Indian city or district"
              className="h-11 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
            />
            {searching && <LoaderCircle className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
            {matches.length > 0 && (
              <div className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-border bg-popover p-1 shadow-lg">
                {matches.map((item) => (
                  <button
                    type="button"
                    key={`${item.id}-${item.latitude}`}
                    onClick={() => void loadForecast(item)}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-accent"
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="text-xs text-muted-foreground">{[item.admin1, item.country].filter(Boolean).join(', ')}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => place && void loadForecast(place)}
            disabled={!place || loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <LoaderCircle className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            Refresh conditions
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="mr-1 self-center text-xs text-muted-foreground">Quick locations:</span>
          {quickPlaces.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => void loadForecast(item)}
              className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              {item.name}
            </button>
          ))}
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      </section>

      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card p-12 text-sm text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" /> Fetching current conditions…
        </div>
      )}

      {!loading && !forecast && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground"><CloudSun className="size-6" /></span>
          <h3 className="font-semibold">No monitoring location selected</h3>
          <p className="max-w-md text-sm text-muted-foreground">Choose a quick location or search for an Indian city to load its current weather and renewable-energy indicators.</p>
        </div>
      )}

      {forecast && c && !loading && (
        <>
          <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight">{selectedName}</h2>
                <span className="rounded-full bg-wind-soft px-2 py-0.5 text-xs font-semibold text-wind-ink">Current</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {weatherDescription(c.weather_code)} · {forecast.timezone.replaceAll('_', ' ')}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {updatedAt ? `Retrieved ${updatedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}` : ''}
              {' · '}Model update: {new Date(c.time).toLocaleString('en-IN')}
            </p>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Solar irradiance" value={number(c.shortwave_radiation, 0)} unit="W/m²" icon={Sun} tone="solar" helper="Current shortwave radiation at surface" />
            <MetricCard label="Wind speed" value={number(c.wind_speed_10m)} unit="km/h" icon={Wind} tone="wind" helper={`Direction ${directionLabel(c.wind_direction_10m)} · gusts ${number(c.wind_gusts_10m)} km/h`} />
            <MetricCard label="Temperature" value={number(c.temperature_2m)} unit="°C" icon={Thermometer} tone="neutral" helper={`Feels like ${number(c.apparent_temperature)}°C`} />
            <MetricCard label="Humidity" value={number(c.relative_humidity_2m, 0)} unit="%" icon={Droplets} tone="neutral" helper={`Cloud cover ${number(c.cloud_cover, 0)}%`} />
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <article className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Solar radiation forecast</h3>
                  <p className="text-sm text-muted-foreground">Hourly shortwave radiation for the next 24 hours</p>
                </div>
                <span className="rounded-md bg-solar-soft px-2 py-1 text-xs font-medium text-solar-ink">W/m²</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <defs><linearGradient id="liveSolarFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--solar)" stopOpacity={0.35} /><stop offset="95%" stopColor="var(--solar)" stopOpacity={0.02} /></linearGradient></defs>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                    <Area type="monotone" dataKey="radiation" name="Radiation" stroke="var(--solar)" strokeWidth={2} fill="url(#liveSolarFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>
            <article className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Wind speed forecast</h3>
                  <p className="text-sm text-muted-foreground">Hourly near-surface wind speed for the next 24 hours</p>
                </div>
                <span className="rounded-md bg-wind-soft px-2 py-1 text-xs font-medium text-wind-ink">km/h</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                    <Area type="monotone" dataKey="wind" name="Wind speed" stroke="var(--wind)" strokeWidth={2} fill="var(--wind-soft)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-navy"><Compass className="size-5" /></span>
              <div><p className="text-xs text-muted-foreground">Wind direction</p><p className="font-mono text-lg font-semibold">{number(c.wind_direction_10m, 0)}° {directionLabel(c.wind_direction_10m)}</p></div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-navy"><Gauge className="size-5" /></span>
              <div><p className="text-xs text-muted-foreground">Atmospheric pressure</p><p className="font-mono text-lg font-semibold">{number(c.pressure_msl, 0)} <span className="text-xs font-normal text-muted-foreground">hPa</span></p></div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-navy"><Cloud className="size-5" /></span>
              <div><p className="text-xs text-muted-foreground">Precipitation</p><p className="font-mono text-lg font-semibold">{number(c.precipitation)} <span className="text-xs font-normal text-muted-foreground">mm</span></p></div>
            </div>
          </section>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Data source: Open-Meteo forecast models. Values are model-based weather estimates, not readings from a physical weather station or on-site renewable-energy sensor. Solar radiation is shortwave radiation at the surface; it is an indicator and not a direct measurement of photovoltaic generation.
          </p>
        </>
      )}
    </div>
  )
}
