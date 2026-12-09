'use client'

import { useState } from 'react'
import { Download, FileText, Printer, Info, CheckCircle2 } from 'lucide-react'

const reportTypes = [
  { id: 'site', title: 'Site assessment summary', description: 'Location details, resource indicators and assessment overview.' },
  { id: 'solar', title: 'Solar resource report', description: 'Solar irradiance profile, expected generation assumptions and key indicators.' },
  { id: 'wind', title: 'Wind resource report', description: 'Wind speed profile, hub-height assumptions and key indicators.' },
  { id: 'combined', title: 'Solar + wind comparison', description: 'Side-by-side resource comparison and indicative technology fit.' },
]

export function ReportsPage() {
  const [selected, setSelected] = useState('site')
  const [projectName, setProjectName] = useState('')
  const [location, setLocation] = useState('')
  const [generated, setGenerated] = useState(false)

  function downloadReport() {
    const report = [
      'Surya Vayu AI — Assessment Report',
      `Report type: ${reportTypes.find((r) => r.id === selected)?.title ?? 'Assessment'}`,
      `Project: ${projectName || 'Untitled project'}`,
      `Location: ${location || 'Not specified'}`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'This report template is ready to be populated with a saved site assessment.',
      'No measured or verified site results are included unless connected assessment data is available.',
    ].join('\\n')
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'svai-assessment-report.txt'
    anchor.click()
    URL.revokeObjectURL(url)
    setGenerated(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold">Create an assessment report</h2>
        <p className="text-sm text-muted-foreground">Choose a report format and add project details before exporting.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 font-semibold">Report type</h3>
          <div className="grid gap-3">
            {reportTypes.map((report) => (
              <label key={report.id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors ${selected === report.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/40'}`}>
                <input type="radio" name="report-type" value={report.id} checked={selected === report.id} onChange={() => { setSelected(report.id); setGenerated(false) }} className="mt-1 accent-[var(--primary)]" />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{report.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{report.description}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold">Project details</h3>
          <label className="flex flex-col gap-1.5 text-sm">
            Project name
            <input value={projectName} onChange={(e) => { setProjectName(e.target.value); setGenerated(false) }} placeholder="e.g. Hyderabad rooftop assessment" className="h-10 rounded-lg border border-border bg-background px-3" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            Site location
            <input value={location} onChange={(e) => { setLocation(e.target.value); setGenerated(false) }} placeholder="City, state, India" className="h-10 rounded-lg border border-border bg-background px-3" />
          </label>
          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            <Info className="mb-1 size-4" />
            Exports currently create a report template. Actual assessment metrics will populate after saved-project data is connected.
          </div>
          <button onClick={downloadReport} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
            <Download className="size-4" /> Generate report
          </button>
          <button onClick={() => window.print()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted">
            <Printer className="size-4" /> Print this page
          </button>
          {generated && <p className="flex items-center gap-2 text-xs text-emerald-600"><CheckCircle2 className="size-4" /> Report template downloaded.</p>}
        </section>
      </div>
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-muted"><FileText className="size-5" /></span>
          <div><h3 className="font-semibold">Report library</h3><p className="text-sm text-muted-foreground">Generated report history will appear here when report storage is connected.</p></div>
        </div>
        <p className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No saved reports yet.</p>
      </section>
    </div>
  )
}
