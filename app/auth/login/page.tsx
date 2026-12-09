'use client'

import { useTranslations } from 'next-intl'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  const t = useTranslations('auth')
  return (
    <AuthShell title={t('loginTitle')} subtitle={t('loginSubtitle')}>
      <LoginForm />
    </AuthShell>
  )
}
