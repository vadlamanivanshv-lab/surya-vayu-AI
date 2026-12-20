'use client'

import { Bell, ChevronDown, Languages, Search, SunMoon } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useLanguage } from '@/components/language-provider'
import { LOCALE_LABELS, LOCALES, type Locale } from '@/lib/locales'
import { getInitials, type DashboardUser } from './types'

export function DashboardHeader({
  user,
  section,
  title,
}: {
  user: DashboardUser
  section: string
  title: string
}) {
  const { locale, setLocale } = useLanguage()

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-xl supports-backdrop-filter:bg-card/75 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-5" />

      <div className="flex min-w-0 flex-col">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <li className="font-semibold tracking-wide text-solar-ink">SVAI</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-foreground">{section}</li>
          </ol>
        </nav>
        <h1 className="truncate text-base font-semibold leading-tight">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <label htmlFor="dashboard-search" className="sr-only">Search sites, datasets and reports</label>
          <Input id="dashboard-search" type="search" placeholder="Search sites, datasets, reports…" className="h-9 w-64 rounded-full bg-background pl-8 lg:w-80" />
        </div>

        <Button variant="ghost" size="icon" aria-label="Search" className="md:hidden"><Search /></Button>
        <Button variant="ghost" size="icon" aria-label="Notifications"><Bell /></Button>

        <Select value={locale} onValueChange={(value) => value && void setLocale(value as Locale)}>
          <SelectTrigger size="sm" aria-label="Language" className="h-9 gap-1.5 rounded-full border-border bg-background">
            <Languages className="size-4 text-solar-ink" aria-hidden="true" />
            <SelectValue>{LOCALE_LABELS[locale]}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {LOCALES.map((code) => (
              <SelectItem key={code} value={code}>{LOCALE_LABELS[code]}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" className="h-9 gap-2 rounded-full px-1.5" aria-label="Open account menu" />}>
            <Avatar className="size-7">
              {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
              <AvatarFallback className="bg-navy text-xs font-semibold text-sidebar-accent-foreground">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem><SunMoon /> Appearance</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
