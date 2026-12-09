import { ArrowRight, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function WelcomeSection() {
  return (
    <section
      aria-labelledby="welcome-heading"
      className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
    >
      <div className="flex max-w-2xl flex-col gap-1.5">
        <h2 id="welcome-heading" className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          Welcome back!
        </h2>
        <p className="leading-relaxed text-pretty text-muted-foreground">
          Explore renewable energy opportunities and discover where wind and solar work hardest.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" className="h-10 bg-card px-4">
          View reports
          <ArrowRight data-icon="inline-end" />
        </Button>
        <Button className="h-10 px-4 font-semibold shadow-sm">
          <Plus data-icon="inline-start" />
          Start New Assessment
        </Button>
      </div>
    </section>
  )
}
