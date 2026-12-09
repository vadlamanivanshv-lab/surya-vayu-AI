import { Sun, Wind } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground',
        className,
      )}
      aria-hidden="true"
    >
      <Sun className="size-5" />
      <Wind className="absolute -bottom-1 -right-1 size-4 rounded-full bg-background p-0.5 text-foreground" />
    </span>
  )
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">Surya Vayu AI</span>
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            SVAI
          </span>
        </span>
      )}
    </span>
  )
}
