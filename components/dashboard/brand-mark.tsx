import { Sun, Wind } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-solar text-navy',
        className,
      )}
    >
      <Sun className="size-5" strokeWidth={2.25} />
      <span className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-tl-md bg-wind text-card">
        <Wind className="size-2.5" strokeWidth={3} />
      </span>
    </span>
  )
}
