import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { LiveModePage } from '@/components/dashboard/live-mode-page'

export const metadata: Metadata = {
  title: 'Live Mode · Surya Vayu AI',
  description: 'Current weather and renewable-energy resource conditions for selected locations in India.',
}

export default function LiveModeRoute() {
  return (
    <AppShell section="Live Mode" title="Live Environmental Conditions">
      <LiveModePage />
    </AppShell>
  )
}
