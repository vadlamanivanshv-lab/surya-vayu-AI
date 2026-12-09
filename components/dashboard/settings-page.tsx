'use client'

import { useEffect, useState } from 'react'
import { Settings2, SunMoon, Bell, Globe2, Save, RotateCcw, CheckCircle2 } from 'lucide-react'

type Preferences = { units: 'metric' | 'imperial'; theme: 'system' | 'light' | 'dark'; notifications: boolean; region: string }
const defaults: Preferences = { units: 'metric', theme: 'system', notifications: true, region: 'India' }
const KEY = 'svai-dashboard-preferences-v1'

export function SettingsPage() {
  const [prefs, setPrefs] = useState<Preferences>(defaults)
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    try {
      const value = localStorage.getItem(KEY)
      if (value) setPrefs({ ...defaults, ...JSON.parse(value) })
    } catch { /* ignore malformed preferences */ }
  }, [])
  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPrefs((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }
  function save() {
    localStorage.setItem(KEY, JSON.stringify(prefs))
    setSaved(true)
  }
  function reset() {
    setPrefs(defaults)
    localStorage.setItem(KEY, JSON.stringify(defaults))
    setSaved(true)
  }
  return (
    <div className="flex flex-col gap-5">
      <div><h2 className="text-lg font-semibold">Dashboard preferences</h2><p className="text-sm text-muted-foreground">Customize display preferences for this browser.</p></div>
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-5 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-lg bg-muted"><Settings2 className="size-5" /></span><div><h3 className="font-semibold">Regional preferences</h3><p className="text-sm text-muted-foreground">Choose the units and region used for display.</p></div></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm"><span className="flex items-center gap-2"><Globe2 className="size-4 text-muted-foreground" /> Region</span><select value={prefs.region} onChange={(e) => update('region', e.target.value)} className="h-10 rounded-lg border border-border bg-background px-3"><option>India</option><option>Global</option></select></label>
          <label className="flex flex-col gap-1.5 text-sm">Measurement units<select value={prefs.units} onChange={(e) => update('units', e.target.value as Preferences['units'])} className="h-10 rounded-lg border border-border bg-background px-3"><option value="metric">Metric (km, m/s, °C)</option><option value="imperial">Imperial (mi, mph, °F)</option></select></label>
        </div>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-5 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-lg bg-muted"><SunMoon className="size-5" /></span><div><h3 className="font-semibold">Appearance</h3><p className="text-sm text-muted-foreground">Select your preferred dashboard theme.</p></div></div>
        <label className="flex max-w-sm flex-col gap-1.5 text-sm">Theme<select value={prefs.theme} onChange={(e) => update('theme', e.target.value as Preferences['theme'])} className="h-10 rounded-lg border border-border bg-background px-3"><option value="system">Use system setting</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        <p className="mt-2 text-xs text-muted-foreground">This preference is saved for future theme integration; it does not override your current global theme automatically.</p>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-lg bg-muted"><Bell className="size-5" /></span><div><h3 className="font-semibold">Notifications</h3><p className="text-sm text-muted-foreground">Allow dashboard notification preferences.</p></div></div><input aria-label="Enable notifications" type="checkbox" checked={prefs.notifications} onChange={(e) => update('notifications', e.target.checked)} className="size-5 accent-[var(--primary)]" /></div>
        <p className="mt-3 text-xs text-muted-foreground">This stores your preference only. Browser or email notifications are not sent yet.</p>
      </section>
      <div className="flex flex-wrap items-center gap-2"><button onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><Save className="size-4" /> Save preferences</button><button onClick={reset} className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm"><RotateCcw className="size-4" /> Reset defaults</button>{saved && <span className="flex items-center gap-1.5 text-xs text-emerald-600"><CheckCircle2 className="size-4" /> Preferences saved on this device.</span>}</div>
    </div>
  )
}
