'use client'

import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { PasswordInput } from '@/components/auth/password-input'
import { Field, FormAlert } from '@/components/field'
import { Button } from '@/components/ui/button'
import { mapAuthError } from '@/lib/auth-errors'
import { createClient } from '@/lib/supabase/client'

export default function UpdatePasswordPage() {
  const t = useTranslations('auth')
  const te = useTranslations('errors')
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setError(te('passwordShort'))
    if (password !== confirm) return setError(te('passwordMismatch'))
    setLoading(true)
    setError(null)
    const { error } = await createClient().auth.updateUser({ password })
    setLoading(false)
    if (error) return setError(te(mapAuthError(error)))
    setDone(true)
    setTimeout(() => router.replace('/'), 1200)
  }

  return (
    <AuthShell title={t('updateTitle')}>
      {done ? (
        <p role="status" className="text-sm">{t('passwordUpdated')}</p>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormAlert message={error} />
          <Field id="password" label={t('password')}>
            <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field id="confirm" label={t('confirmPassword')}>
            <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <Button type="submit" size="lg" disabled={loading}>{t('updatePassword')}</Button>
        </form>
      )}
    </AuthShell>
  )
}
