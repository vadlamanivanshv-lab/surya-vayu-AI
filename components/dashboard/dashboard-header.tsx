'use client'

import { useState } from 'react'
import { Bell, ChevronDown, Languages, LogOut, Search, Settings, UserRound } from 'lucide-react'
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
import { getInitials, type DashboardUser } from './types'

const languages = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'te', label: 'తెలుగు' },
  { value: 'mr', label: 'मराठी' },
]

export function DashboardHeader({
  user,
  section,
  title,
}: {
  user: DashboardUser
  section: string
  title: string
}) {
  const [language, setLanguage] = useState('en')

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur supports-backdrop-filter:bg-card/75 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-5" />

      <div className="flex min-w-0 flex-col">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <li>SVAI</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-foreground">
              {section}
            </li>
          </ol>
        </nav>
        <h1 className="truncate text-base font-semibold leading-tight">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="dashboard-search" className="sr-only">
            Search sites, datasets and reports
          </label>
          <Input
            id="dashboard-search"
            type="search"
            placeholder="Search sites, datasets, reports…"
            className="h-9 w-64 bg-background pl-8 lg:w-80"
          />
        </div>

        <Button variant="ghost" size="icon" aria-label="Search" className="md:hidden">
          <Search />
        </Button>

        <Button variant="ghost" size="icon" aria-label="Notifications, none unread">
          <Bell />
        </Button>

        <Select value={language} onValueChange={(value) => value && setLanguage(value)}>
          <SelectTrigger
            size="sm"
            aria-label="Language"
            className="hidden h-9 gap-1.5 border-border bg-background sm:flex"
          >
            <Languages className="size-4 text-muted-foreground" aria-hidden="true" />
            <SelectValue>
              {(value: string) => languages.find((l) => l.value === value)?.label}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {languages.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="h-9 gap-2 px-1.5"
                aria-label="Open account menu"
              />
            }
          >
            <Avatar className="size-7">
              {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
              <AvatarFallback className="bg-navy text-xs font-semibold text-sidebar-accent-foreground">
                {getInitials(user.name)}
              </AvatarFallback>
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
            <DropdownMenuItem>
              <UserRound />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings />
              Account settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <LogOut />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
