import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { WelcomeSection } from '@/components/dashboard/welcome-section'
import { ModeCards } from '@/components/dashboard/mode-cards'
import { EnergyOverview } from '@/components/dashboard/energy-overview'
import { AnalyticsPreview } from '@/components/dashboard/analytics-preview'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export const metadata: Metadata = {
  title: 'Overview · Surya Vayu SO',
  description:
    'Renewable energy intelligence dashboard for solar and wind site selection, live conditions and custom data assessments.',
}

export default function DashboardPage() {
  return (
    <AppShell section="Overview" title="Dashboard">
      <WelcomeSection />
      <ModeCards />
      <EnergyOverview />
      <AnalyticsPreview />
      <RecentActivity />
    </AppShell>
  )
}
