import { IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { redirect } from 'next/navigation'
import { TooltipProvider } from '@/components/ui/tooltip'
import { createClient } from '@/lib/supabase/server'
import './dashboard.css'

const svaiSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-svai-sans',
})

const svaiMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-svai-mono',
})

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  return (
    <div
      className={`svai-dashboard ${svaiSans.variable} ${svaiMono.variable} min-h-svh bg-background font-sans text-foreground antialiased`}
    >
      <TooltipProvider>{children}</TooltipProvider>
    </div>
  )
}
