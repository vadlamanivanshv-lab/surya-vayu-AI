'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { Field, FormAlert } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authRedirectUrl, mapAuthError } from '@/lib/auth-errors'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const t = useTranslations('auth')
  const te = useTranslations('errors')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(te('invalidEmail'))
      return
    }
    setLoading(true)
    setError(null)
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: authRedirectUrl('/auth/update-password'),
    })
    setLoading(false)
    const key = error ? mapAuthError(error) : null
    if (key === 'rateLimited' || key === 'generic') setError(te(key))
    else setSent(true)
  }

  return (
    <AuthShell title={t('forgotTitle')} subtitle={t('forgotSubtitle')}>
      {sent ? (
        <p role="status" className="rounded-xl border bg-muted p-4 text-sm leading-relaxed">
          {t('resetSent')}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormAlert message={error} />
          <Field id="email" label={t('email')}>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" size="lg" disabled={loading}>{t('sendReset')}</Button>
        </form>
      )}
      <Link href="/auth/login" className="mt-6 inline-block text-sm font-medium underline-offset-4 hover:underline">
        {t('backToLogin')}
      </Link>
    </AuthShell>
  )
}
