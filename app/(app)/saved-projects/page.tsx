import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { SavedProjectsPage } from '@/components/dashboard/saved-projects-page'

export const metadata: Metadata = {
  title: 'Saved Projects · Surya Vayu SO',
  description: 'Manage your saved renewable energy site assessments.',
}

export default function Page() {
  return <AppShell section="Saved Projects" title="Saved Projects"><SavedProjectsPage /></AppShell>
}
