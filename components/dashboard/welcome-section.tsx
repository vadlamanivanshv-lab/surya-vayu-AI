import Link from 'next/link'
import { ArrowRight, Plus, Sparkles } from 'lucide-react'

export function WelcomeSection() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="svai-welcome relative isolate overflow-hidden rounded-[1.75rem] border border-white/10 px-6 py-8 shadow-2xl shadow-slate-950/20 md:px-9 md:py-10"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 -z-10 size-72 rounded-full bg-orange-400/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 size-64 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-orange-200">
            <Sparkles className="size-3.5" /> RENEWABLE ENERGY INTELLIGENCE
          </span>
          <h2 id="welcome-heading" className="text-4xl font-bold tracking-tight text-white text-balance md:text-5xl">
            Welcome back!
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
            Explore renewable energy opportunities and discover where wind and solar work hardest.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/reports" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
            View reports <ArrowRight className="size-4" />
          </Link>
          <Link href="/site-selection" className="inline-flex h-11 items-center gap-2 rounded-full bg-orange-400 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-orange-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <Plus className="size-4" /> Start new assessment
          </Link>
        </div>
      </div>
    </section>
  )
}
