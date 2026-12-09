'use client'

import { useTranslations } from 'next-intl'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignUpForm } from '@/components/auth/sign-up-form'

export default function SignUpPage() {
  const t = useTranslations('auth')
  return (
    <AuthShell title={t('signupTitle')} subtitle={t('signupSubtitle')} wide>
      <SignUpForm />
    </AuthShell>
  )
}
