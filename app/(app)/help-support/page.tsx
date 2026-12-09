import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { HelpSupportPage } from '@/components/dashboard/help-support-page'

export const metadata: Metadata = {
  title: 'Help & Support · Surya Vayu SO',
  description: 'Find help using the Surya Vayu AI dashboard.',
}

export default function Page() {
  return <AppShell section="Help & Support" title="Help & Support"><HelpSupportPage /></AppShell>
}
