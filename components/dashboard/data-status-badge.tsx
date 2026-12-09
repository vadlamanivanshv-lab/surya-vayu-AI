import { FlaskConical, PlugZap } from 'lucide-react'
import { cn } from '@/lib/utils'

type DataStatus = 'sample' | 'not-connected'

const config: Record<DataStatus, { label: string; icon: typeof FlaskConical }> = {
  sample: { label: 'Sample data', icon: FlaskConical },
  'not-connected': { label: 'Not connected', icon: PlugZap },
}

export function DataStatusBadge({
  status,
  className,
}: {
  status: DataStatus
  className?: string
}) {
  const { label, icon: Icon } = config[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-dashed border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </span>
  )
}
