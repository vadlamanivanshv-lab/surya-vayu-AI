import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { AnalyticsDashboard } from '@/components/dashboard/analytics-dashboard'

export const metadata: Metadata = {
  title: 'Analytics · Surya Vayu SO',
  description:
    'Explore solar and wind resource trends, estimated energy potential, and renewable performance indicators.',
}

export default function AnalyticsPage() {
  return (
    <AppShell section="Analytics" title="Resource Analytics">
      <AnalyticsDashboard />
    </AppShell>
  )
}
