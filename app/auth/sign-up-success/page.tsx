'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { Button } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  const t = useTranslations('auth')
  return (
    <AuthShell title={t('checkEmailTitle')}>
      <div className="flex flex-col gap-6">
        <div className="flex gap-3 rounded-xl border bg-muted p-4">
          <MailCheck className="size-5 shrink-0 text-foreground" aria-hidden="true" />
          <p className="text-sm leading-relaxed">{t('checkEmailBody')}</p>
        </div>
        <Button render={<Link href="/auth/login" />} nativeButton={false} variant="outline" size="lg">
          {t('backToLogin')}
        </Button>
      </div>
    </AuthShell>
  )
}
