import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { ReportsPage } from '@/components/dashboard/reports-page'

export const metadata: Metadata = {
  title: 'Reports · Surya Vayu SO',
  description: 'Generate and export renewable energy assessment reports.',
}

export default function Page() {
  return <AppShell section="Reports" title="Assessment Reports"><ReportsPage /></AppShell>
}
