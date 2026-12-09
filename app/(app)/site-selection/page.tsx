import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { SiteSelectionView } from '@/components/site-selection/site-selection-view'

export const metadata: Metadata = {
  title: 'Site Selection · Surya Vayu SO',
  description:
    'Explore Indian states and districts on an interactive map and compare solar and wind resource suitability using NASA POWER climatology.',
}

export default function SiteSelectionPage() {
  return (
    <AppShell section="Site Selection" title="Site Selection">
      <SiteSelectionView />
    </AppShell>
  )
}
