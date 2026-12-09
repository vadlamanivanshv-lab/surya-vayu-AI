import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './app-sidebar'
import { DashboardHeader } from './dashboard-header'
import type { DashboardUser } from './types'

const currentUser: DashboardUser = {
  name: 'SVAI User',
  email: 'Signed in',
}

export function AppShell({
  section,
  title,
  children,
}: {
  section: string
  title: string
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar user={currentUser} />
      <SidebarInset className="min-w-0 bg-background">
        <DashboardHeader user={currentUser} section={section} title={title} />
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
