'use client'

import { useState } from 'react'
import { BookOpen, ChevronDown, CircleHelp, Mail, MessageSquare, Send } from 'lucide-react'

const faqs = [
  { q: 'What does Site Selection Mode do?', a: 'It lets you choose a location on the India map and review the available solar and wind resource assessment for that site. Results depend on the connected data sources and model assumptions.' },
  { q: 'Are Live Mode values direct sensor readings?', a: 'No. The current Live Mode integration uses Open-Meteo forecast-model data. It should be treated as model-based environmental estimates, not readings from an on-site sensor.' },
  { q: 'Which files can User Data Mode import?', a: 'The User Data Mode interface is designed to accept CSV and Excel workbooks (.csv, .xlsx and .xls), as well as manual data entry.' },
  { q: 'Are Analytics values site-specific?', a: 'The current Analytics demonstration view uses illustrative values. Site-specific analytics require connected assessment or imported project data.' },
  { q: 'Where are Saved Projects stored?', a: 'The current Saved Projects page stores entries in this browser. Cloud synchronization and Supabase persistence are not enabled by this page yet.' },
]

export function HelpSupportPage() {
  const [open, setOpen] = useState<number | null>(0)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  function contact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const body = encodeURIComponent(message)
    const title = encodeURIComponent(subject || 'SVAI support request')
    window.location.href = `mailto:support@example.com?subject=${title}&body=${body}`
  }
  return (
    <div className="flex flex-col gap-6">
      <div><h2 className="text-lg font-semibold">How can we help?</h2><p className="text-sm text-muted-foreground">Browse common questions and learn how the SVAI dashboard works.</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5"><BookOpen className="mb-3 size-5 text-primary" /><h3 className="font-semibold">Getting started</h3><p className="mt-1 text-sm text-muted-foreground">Explore Site Selection, Live Mode and User Data workflows.</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><CircleHelp className="mb-3 size-5 text-primary" /><h3 className="font-semibold">FAQs</h3><p className="mt-1 text-sm text-muted-foreground">Find answers about data, reports and project storage.</p></div>
        <div className="rounded-xl border border-border bg-card p-5"><MessageSquare className="mb-3 size-5 text-primary" /><h3 className="font-semibold">Contact</h3><p className="mt-1 text-sm text-muted-foreground">Prepare a support request from this page.</p></div>
      </div>
      <section className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 font-semibold">Frequently asked questions</h3>
        <div className="divide-y divide-border">
          {faqs.map((faq, index) => <div key={faq.q} className="py-3 first:pt-0 last:pb-0">
            <button onClick={() => setOpen(open === index ? null : index)} aria-expanded={open === index} className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium"><span>{faq.q}</span><ChevronDown className={`size-4 shrink-0 transition-transform ${open === index ? 'rotate-180' : ''}`} /></button>
            {open === index && <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground">{faq.a}</p>}
          </div>)}
        </div>
      </section>
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-lg bg-muted"><Mail className="size-5" /></span><div><h3 className="font-semibold">Contact support</h3><p className="text-sm text-muted-foreground">Compose an email request using your configured email app.</p></div></div>
        <form onSubmit={contact} className="grid gap-3">
          <label className="flex flex-col gap-1.5 text-sm">Subject<input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="How can we help?" className="h-10 rounded-lg border border-border bg-background px-3" /></label>
          <label className="flex flex-col gap-1.5 text-sm">Message<textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your question or issue..." className="rounded-lg border border-border bg-background p-3" /></label>
          <p className="text-xs text-muted-foreground">The support email address must be configured by the project owner before sending. This template currently uses a placeholder address.</p>
          <button type="submit" className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"><Send className="size-4" /> Open email app</button>
        </form>
      </section>
    </div>
  )
}
