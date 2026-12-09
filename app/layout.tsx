import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import { LanguageProvider } from '@/components/language-provider'
import { Toaster } from '@/components/ui/sonner'
import { toLocale } from '@/lib/locales'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'Surya Vayu AI — Solar & Wind Site Assessment for India',
  description:
    'Assess the solar and wind energy potential of any location in India using NASA POWER, ERA5 and Open-Meteo data.',
  generator: 'v0.app',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#FFF9F3',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = await cookies()
  const locale = toLocale(cookieStore.get('svai-lang')?.value)

  return (
    <html lang={locale} className={`bg-background ${geist.variable} ${geistMono.variable}`}>
      <body className="antialiased">
        <LanguageProvider initialLocale={locale}>
          {children}
          <Toaster position="top-center" />
        </LanguageProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
