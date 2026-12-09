'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { AuthShell } from '@/components/auth/auth-shell'
import { Button } from '@/components/ui/button'

export default function AuthErrorPage() {
  const t = useTranslations('auth')
  return (
    <AuthShell title={t('errorTitle')} subtitle={t('errorBody')}>
      <Button render={<Link href="/auth/login" />} nativeButton={false} size="lg" className="w-full">
        {t('backToLogin')}
      </Button>
    </AuthShell>
  )
}
