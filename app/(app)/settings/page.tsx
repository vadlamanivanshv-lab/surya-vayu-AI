import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'
import { SettingsPage } from '@/components/dashboard/settings-page'

export const metadata: Metadata = {
  title: 'Settings · Surya Vayu SO',
  description: 'Manage your SVAI dashboard preferences.',
}

export default function Page() {
  return <AppShell section="Settings" title="Settings"><SettingsPage /></AppShell>
}
