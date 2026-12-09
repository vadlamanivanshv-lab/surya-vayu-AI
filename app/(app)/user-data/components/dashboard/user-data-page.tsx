'use client'

import { useMemo, useRef, useState } from 'react'
import {
  AlertCircle, CheckCircle2, CloudUpload, Download, FileSpreadsheet,
  FileUp, Gauge, IndianRupee, MapPin, Sun, Wind, X,
} from 'lucide-react'
import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip,
  XAxis, YAxis,
} from 'recharts'

type DatasetRow = {
  date?: string
  solar: number
  wind: number
  temperature?: number
}
type Assessment = {
  location: string
  solarCapacity: number
  windCapacity: number
  irradiation: number
  windSpeed: number
  windCapacityFactor: number
  tariff: number
  projectCost: number
}

const initial: Assessment = {
  location: 'Hyderabad, Telangana',
  solarCapacity: 100,
  windCapacity: 50,
  irradiation: 5.2,
  windSpeed: 6.5,
  windCapacityFactor: 25,
  tariff: 7,
  projectCost: 7500000,
}

const numberValue = (value: unknown) => {
  const n = Number(String(value ?? '').trim())
  return Number.isFinite(n) ? n : NaN
}
const normalize = (value: string) =>
  value.toLowerCase().trim().replace(/[\s\-()/]+/g, '_')

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim())
  if (lines.length < 2) throw new Error('The CSV needs a header row and at least one data row.')
  const delimiter = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ','
  const split = (line: string) => {
    const cells: string[] = []
    let cell = '', quoted = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (ch === '"' && line[i + 1] === '"' && quoted) { cell += '"'; i++ }
      else if (ch === '"') quoted = !quoted
      else if (ch === delimiter && !quoted) { cells.push(cell.trim()); cell = '' }
      else cell += ch
    }
    cells.push(cell.trim())
    return cells
  }
  const headers = split(lines[0]).map(normalize)
  return lines.slice(1).map((line) => {
    const values = split(line)
    return Object.fromEntries(headers.map((header, i) => [header, values[i] ?? '']))
  })
}

function mapRows(records: Record<string, unknown>[]): DatasetRow[] {
  const find = (row: Record<string, unknown>, keys: string[]) => {
    for (const key of keys) if (row[key] !== undefined && row[key] !== '') return row[key]
    return undefined
  }
  const rows = records.map((raw) => {
    const row = Object.fromEntries(Object.entries(raw).map(([k, v]) => [normalize(k), v]))
    const solar = numberValue(find(row, ['solar_irradiance_kwh_m2_day', 'irradiance_kwh_m2_day', 'solar_irradiance', 'irradiance', 'solar']))
    const wind = numberValue(find(row, ['wind_speed_ms', 'wind_speed_m_s', 'wind_speed', 'windspeed', 'wind']))
    const tempRaw = find(row, ['temperature_c', 'temperature', 'temp_c'])
    const dateRaw = find(row, ['date', 'timestamp', 'datetime'])
    return {
      solar,
      wind,
      temperature: tempRaw === undefined ? undefined : numberValue(tempRaw),
      date: dateRaw === undefined ? undefined : String(dateRaw),
    }
  })
  const valid = rows.filter((r) => Number.isFinite(r.solar) && Number.isFinite(r.wind) && r.solar >= 0 && r.wind >= 0)
  if (!valid.length) {
    throw new Error('No usable rows found. Include columns for solar_irradiance_kwh_m2_day and wind_speed_ms (or irradiance and wind_speed).')
  }
  return valid
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : 0
}

export function UserDataPage() {
  const [values, setValues] = useState<Assessment>(initial)
  const [rows, setRows] = useState<DatasetRow[]>([])
  const [fileName, setFileName] = useState('')
  const [fileError, setFileError] = useState('')
  const [activeTab, setActiveTab] = useState<'manual' | 'upload'>('manual')
  const [calculated, setCalculated] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const datasetAverages = useMemo(() => ({
    solar: average(rows.map((r) => r.solar)),
    wind: average(rows.map((r) => r.wind)),
    temperature: average(rows.map((r) => r.temperature).filter((n): n is number => n !== undefined && Number.isFinite(n))),
  }), [rows])

  const effective = useMemo(() => ({
    ...values,
    irradiation: rows.length ? datasetAverages.solar : values.irradiation,
    windSpeed: rows.length ? datasetAverages.wind : values.windSpeed,
  }), [values, rows.length, datasetAverages])

  const results = useMemo(() => {
    const solarAnnual = effective.solarCapacity * effective.irradiation * 365 * 0.8
    const windAnnual = effective.windCapacity * 8760 * (effective.windCapacityFactor / 100)
    const total = solarAnnual + windAnnual
    const savings = total * effective.tariff
    const payback = savings > 0 ? effective.projectCost / savings : 0
    return { solarAnnual, windAnnual, total, savings, payback }
  }, [effective])

  const chartData = rows.length
    ? rows.slice(0, 30).map((row, index) => ({
        period: row.date || `Row ${index + 1}`,
        solar: Number(row.solar.toFixed(2)),
        wind: Number(row.wind.toFixed(2)),
      }))
    : [
        { period: 'Solar', solar: effective.irradiation, wind: 0 },
        { period: 'Wind', solar: 0, wind: effective.windSpeed },
      ]

  function update<K extends keyof Assessment>(key: K, value: Assessment[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setCalculated(false)
  }

  async function handleFile(file?: File) {
    if (!file) return
    setFileError('')
    setRows([])
    setFileName('')
    try {
      let records: Record<string, unknown>[]
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (extension === 'csv') {
        records = parseCsv(await file.text())
      } else if (extension === 'xlsx' || extension === 'xls') {
        const XLSX = await import('xlsx')
        const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        if (!firstSheet) throw new Error('The workbook does not contain a readable worksheet.')
        records = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' })
      } else {
        throw new Error('Please upload a CSV, XLSX, or XLS file.')
      }
      const parsed = mapRows(records)
      setRows(parsed)
      setFileName(file.name)
      setActiveTab('upload')
      setCalculated(false)
    } catch (error) {
      setFileError(error instanceof Error ? error.message : 'Unable to read this file.')
    }
  }

  function downloadTemplate() {
    const csv = 'date,solar_irradiance_kwh_m2_day,wind_speed_ms,temperature_c\n2026-01-01,5.2,6.5,29\n2026-01-02,5.4,6.2,28.5\n2026-01-03,4.9,7.1,27.8\n'
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'svai-user-data-template.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const fields: { key: keyof Assessment; label: string; unit: string; min: number; step?: number }[] = [
    { key: 'solarCapacity', label: 'Solar plant capacity', unit: 'kW', min: 0, step: 1 },
    { key: 'windCapacity', label: 'Wind plant capacity', unit: 'kW', min: 0, step: 1 },
    { key: 'irradiation', label: 'Average daily solar irradiation', unit: 'kWh/m²/day', min: 0, step: 0.1 },
    { key: 'windSpeed', label: 'Average wind speed', unit: 'm/s', min: 0, step: 0.1 },
    { key: 'windCapacityFactor', label: 'Wind capacity factor', unit: '%', min: 0, step: 1 },
    { key: 'tariff', label: 'Electricity tariff', unit: '₹/kWh', min: 0, step: 0.1 },
    { key: 'projectCost', label: 'Estimated project cost', unit: '₹', min: 0, step: 1000 },
  ]

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-[var(--navy)] text-white">
              <FileSpreadsheet className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">User data assessment</h2>
              <p className="mt-1 text-sm text-muted-foreground">Use your own site measurements or historical resource datasets to estimate renewable energy potential.</p>
            </div>
          </div>
          <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">Manual + file import</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-b border-border">
          <button onClick={() => setActiveTab('manual')} className={`border-b-2 px-3 py-2 text-sm font-medium ${activeTab === 'manual' ? 'border-[var(--solar)] text-foreground' : 'border-transparent text-muted-foreground'}`}>Manual entry</button>
          <button onClick={() => setActiveTab('upload')} className={`border-b-2 px-3 py-2 text-sm font-medium ${activeTab === 'upload' ? 'border-[var(--solar)] text-foreground' : 'border-transparent text-muted-foreground'}`}>CSV / Excel upload</button>
        </div>

        {activeTab === 'manual' ? (
          <div className="mt-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-[var(--solar-ink)]" /> Site and project inputs</div>
            <label className="mb-4 block max-w-xl text-sm">
              <span className="mb-1.5 block text-muted-foreground">Project location</span>
              <input value={values.location} onChange={(e) => update('location', e.target.value)} placeholder="e.g. Hyderabad, Telangana" className="h-10 w-full rounded-md border border-input bg-background px-3 outline-none focus:ring-2 focus:ring-ring" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {fields.map((field) => (
                <label key={field.key} className="text-sm">
                  <span className="mb-1.5 block text-muted-foreground">{field.label}</span>
                  <div className="flex h-10 items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                    <input type="number" min={field.min} step={field.step ?? 'any'} value={values[field.key] as number} onChange={(e) => update(field.key, Math.max(0, Number(e.target.value)) as never)} className="min-w-0 flex-1 bg-transparent px-3 outline-none" />
                    <span className="pr-3 text-xs text-muted-foreground">{field.unit}</span>
                  </div>
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Enter site-specific averages. Solar and wind estimates use simplified screening calculations and should be validated with a detailed engineering study.</p>
            <button onClick={() => { setRows([]); setFileName(''); setCalculated(true) }} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"><Gauge className="size-4" /> Calculate assessment</button>
          </div>
        ) : (
          <div className="mt-5">
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void handleFile(e.dataTransfer.files[0]) }} className="flex flex-col items-center rounded-xl border-2 border-dashed border-border bg-muted/40 px-5 py-9 text-center">
              <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-card text-[var(--solar-ink)] shadow-sm"><CloudUpload className="size-6" /></span>
              <h3 className="font-semibold">Upload your resource dataset</h3>
              <p className="mt-1 max-w-lg text-sm text-muted-foreground">Drag and drop a CSV or Excel file here, or browse your computer. The first worksheet is used for Excel workbooks.</p>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />
              <button onClick={() => fileRef.current?.click()} className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"><FileUp className="size-4" /> Choose file</button>
              <p className="mt-3 text-xs text-muted-foreground">Supported: .csv, .xlsx, .xls</p>
              <button onClick={downloadTemplate} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--solar-ink)] hover:underline"><Download className="size-3.5" /> Download sample CSV template</button>
            </div>
            {fileError && <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{fileError}</div>}
            {fileName && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--wind)]/30 bg-[var(--wind-soft)] p-3 text-sm">
              <span className="flex items-center gap-2 font-medium"><CheckCircle2 className="size-4 text-[var(--wind-ink)]" />{fileName} · {rows.length} valid rows imported</span>
              <button onClick={() => { setRows([]); setFileName(''); setCalculated(false); if (fileRef.current) fileRef.current.value = '' }} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"><X className="size-4" /> Remove</button>
            </div>}
            {rows.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Average solar irradiation</p><p className="mt-1 text-xl font-semibold">{datasetAverages.solar.toFixed(2)} <span className="text-xs font-normal text-muted-foreground">kWh/m²/day</span></p></div>
                <div className="rounded-lg border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Average wind speed</p><p className="mt-1 text-xl font-semibold">{datasetAverages.wind.toFixed(2)} <span className="text-xs font-normal text-muted-foreground">m/s</span></p></div>
                <div className="rounded-lg border border-border bg-card p-3"><p className="text-xs text-muted-foreground">Average temperature</p><p className="mt-1 text-xl font-semibold">{datasetAverages.temperature ? `${datasetAverages.temperature.toFixed(1)} °C` : 'Not provided'}</p></div>
              </div>
            )}
            <button disabled={!rows.length} onClick={() => setCalculated(true)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"><Gauge className="size-4" /> Calculate from dataset</button>
          </div>
        )}
      </section>

      {calculated && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric title="Estimated annual generation" value={`${(results.total / 1000).toFixed(1)} MWh`} detail="Solar + wind combined" icon={<Gauge className="size-5" />} />
            <Metric title="Solar generation" value={`${(results.solarAnnual / 1000).toFixed(1)} MWh`} detail="Annual energy estimate" icon={<Sun className="size-5" />} />
            <Metric title="Wind generation" value={`${(results.windAnnual / 1000).toFixed(1)} MWh`} detail="Annual energy estimate" icon={<Wind className="size-5" />} />
            <Metric title="Estimated annual savings" value={`₹${Math.round(results.savings).toLocaleString('en-IN')}`} detail={results.payback > 0 ? `Simple payback: ${results.payback.toFixed(1)} years` : 'Enter project cost and tariff'} icon={<IndianRupee className="size-5" />} />
          </section>
          <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold">Imported resource profile</h3>
              <p className="mt-1 text-sm text-muted-foreground">{rows.length ? `${rows.length} valid records · first 30 rows shown` : 'Manual input values'}</p>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="period" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} hide={rows.length > 10} />
                    <YAxis tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                    <Legend />
                    <Line type="monotone" dataKey="solar" name="Solar irradiation (kWh/m²/day)" stroke="var(--solar)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="wind" name="Wind speed (m/s)" stroke="var(--wind)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold">Assessment summary</h3>
              <p className="mt-1 text-sm text-muted-foreground">{values.location || 'Project location not specified'}</p>
              <dl className="mt-4 space-y-3 text-sm">
                <Summary label="Solar system size" value={`${values.solarCapacity.toLocaleString()} kW`} />
                <Summary label="Wind system size" value={`${values.windCapacity.toLocaleString()} kW`} />
                <Summary label="Combined annual generation" value={`${Math.round(results.total).toLocaleString('en-IN')} kWh`} />
                <Summary label="Annual electricity value" value={`₹${Math.round(results.savings).toLocaleString('en-IN')}`} />
                <Summary label="Simple payback estimate" value={results.payback ? `${results.payback.toFixed(1)} years` : '—'} />
              </dl>
              <p className="mt-5 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">Screening estimate only. Actual output depends on equipment, losses, site conditions, grid availability, degradation, and financing. Wind generation uses the entered capacity factor; it is not derived from wind speed alone.</p>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function Metric({ title, value, detail, icon }: { title: string; value: string; detail: string; icon: React.ReactNode }) {
  return <div className="rounded-xl border border-border bg-card p-4 shadow-xs"><div className="flex items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{title}</p><span className="flex size-9 items-center justify-center rounded-lg bg-muted text-[var(--solar-ink)]">{icon}</span></div><p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div>
}
function Summary({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0"><dt className="text-muted-foreground">{label}</dt><dd className="text-right font-medium tabular-nums">{value}</dd></div>
}
