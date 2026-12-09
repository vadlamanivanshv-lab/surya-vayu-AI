import { AppShell } from '@/components/dashboard/app-shell'
import { UserDataPage } from '@/components/dashboard/user-data-page'

export default function UserDataRoute() {
  return (
    <AppShell section="User Data" title="Custom Renewable Energy Assessment">
      <UserDataPage />
    </AppShell>
  )
}
