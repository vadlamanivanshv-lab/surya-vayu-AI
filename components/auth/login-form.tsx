'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { PasswordInput } from '@/components/auth/password-input'
import { GoogleButton } from '@/components/auth/google-button'
import { Field, FormAlert } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { mapAuthError } from '@/lib/auth-errors'
import { markSessionPersistence } from '@/lib/session-persistence'
import { createClient } from '@/lib/supabase/client'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm() {
  const t = useTranslations('auth')
  const te = useTranslations('errors')
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: typeof fieldErrors = {}
    if (!EMAIL_RE.test(email.trim())) errs.email = te('invalidEmail')
    if (!password) errs.password = te('required')
    setFieldErrors(errs)
    if (Object.keys(errs).length) return

    setLoading(true)
    setFormError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) {
      setFormError(te(mapAuthError(error)))
      setLoading(false)
      return
    }
    markSessionPersistence(remember)
    router.replace('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={formError} />
        <Field id="email" label={t('email')} error={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
        </Field>
        <Field id="password" label={t('password')} error={fieldErrors.password}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!fieldErrors.password}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
          />
        </Field>
        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={remember} onCheckedChange={(v) => setRemember(Boolean(v))} />
            {t('remember')}
          </label>
          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            {t('forgot')}
          </Link>
        </div>
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? t('loggingIn') : t('login')}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t('or')}
        <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton onError={() => setFormError(te('generic'))} />

      <p className="text-center text-sm text-muted-foreground">
        {t('noAccount')}{' '}
        <Link href="/auth/sign-up" className="font-medium text-foreground underline-offset-4 hover:underline">
          {t('createAccount')}
        </Link>
      </p>
    </div>
  )
}
