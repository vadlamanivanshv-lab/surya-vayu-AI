'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useLanguage } from '@/components/language-provider'
import { NativeSelect } from '@/components/native-select'
import { PasswordInput } from '@/components/auth/password-input'
import { Field, FormAlert } from '@/components/field'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { authRedirectUrl, mapAuthError } from '@/lib/auth-errors'
import { INDIAN_STATES } from '@/lib/locales'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/

type Form = {
  fullName: string
  email: string
  phone: string
  city: string
  state: string
  password: string
  confirm: string
  userType: '' | 'individual' | 'institutional' | 'developer'
  interest: '' | 'solar' | 'wind' | 'both'
  terms: boolean
}

type Errors = Partial<Record<keyof Form, string>>

export function SignUpForm() {
  const t = useTranslations('auth')
  const te = useTranslations('errors')
  const { locale } = useLanguage()
  const router = useRouter()
  const [form, setForm] = useState<Form>({
    fullName: '', email: '', phone: '', city: '', state: '', password: '', confirm: '',
    userType: '', interest: '', terms: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  function validate(): Errors {
    const e: Errors = {}
    if (form.fullName.trim().length < 2) e.fullName = te('required')
    if (!EMAIL_RE.test(form.email.trim())) e.email = te('invalidEmail')
    if (!PHONE_RE.test(form.phone.replace(/\s/g, ''))) e.phone = te('invalidPhone')
    if (!form.city.trim()) e.city = te('required')
    if (!form.state) e.state = te('required')
    if (form.password.length < 8) e.password = te('passwordShort')
    if (form.confirm !== form.password) e.confirm = te('passwordMismatch')
    if (!form.userType) e.userType = te('required')
    if (!form.interest) e.interest = te('required')
    if (!form.terms) e.terms = te('termsRequired')
    return e
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    setLoading(true)
    setFormError(null)
    const { error } = await createClient().auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        emailRedirectTo: authRedirectUrl(),
        data: {
          full_name: form.fullName.trim().slice(0, 120),
          phone: form.phone.replace(/\s/g, '').slice(0, 20),
          city: form.city.trim().slice(0, 80),
          state: form.state,
          user_type: form.userType,
          area_of_interest: form.interest,
          language: locale,
          terms_accepted: 'true',
        },
      },
    })
    if (error) {
      setFormError(te(mapAuthError(error)))
      setLoading(false)
      return
    }
    router.push('/auth/sign-up-success')
  }

  const inputProps = (key: keyof Form) => ({
    id: key,
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <FormAlert message={formError} />

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {t('personal')}
        </legend>
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="fullName" label={t('fullName')} error={errors.fullName} className="md:col-span-2">
            <Input {...inputProps('fullName')} autoComplete="name" value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
          </Field>
          <Field id="email" label={t('email')} error={errors.email}>
            <Input {...inputProps('email')} type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field id="phone" label={t('phone')} error={errors.phone}>
            <Input {...inputProps('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field id="city" label={t('city')} error={errors.city}>
            <Input {...inputProps('city')} autoComplete="address-level2" value={form.city} onChange={(e) => set('city', e.target.value)} />
          </Field>
          <Field id="state" label={t('state')} error={errors.state}>
            <NativeSelect {...inputProps('state')} value={form.state} onChange={(e) => set('state', e.target.value)}>
              <option value="">{t('selectState')}</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="password" label={t('password')} error={errors.password}>
            <PasswordInput {...inputProps('password')} autoComplete="new-password" value={form.password} onChange={(e) => set('password', e.target.value)} />
          </Field>
          <Field id="confirm" label={t('confirmPassword')} error={errors.confirm}>
            <PasswordInput {...inputProps('confirm')} autoComplete="new-password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {t('technical')}
        </legend>
        <ChoiceGroup
          name="userType"
          label={t('userType')}
          error={errors.userType}
          value={form.userType}
          onChange={(v) => set('userType', v as Form['userType'])}
          options={[
            { value: 'individual', label: t('individual') },
            { value: 'institutional', label: t('institutional') },
            { value: 'developer', label: t('developer') },
          ]}
        />
        <ChoiceGroup
          name="interest"
          label={t('interest')}
          error={errors.interest}
          value={form.interest}
          onChange={(v) => set('interest', v as Form['interest'])}
          options={[
            { value: 'solar', label: t('solar') },
            { value: 'wind', label: t('wind') },
            { value: 'both', label: t('both') },
          ]}
        />
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2 text-sm">
          <Checkbox
            checked={form.terms}
            onCheckedChange={(v) => set('terms', Boolean(v))}
            aria-invalid={!!errors.terms}
            className="mt-0.5"
          />
          <span>
            {t('terms')}{' '}
            <Link href="/terms" target="_blank" className="font-medium underline underline-offset-4">
              {t('viewTerms')}
            </Link>
          </span>
        </label>
        {errors.terms && <p className="text-xs font-medium text-destructive" role="alert">{errors.terms}</p>}
      </div>

      <div className="flex flex-col gap-4">
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? t('signingUp') : t('signup')}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t('haveAccount')}{' '}
          <Link href="/auth/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            {t('login')}
          </Link>
        </p>
      </div>
    </form>
  )
}

function ChoiceGroup({
  name, label, options, value, onChange, error,
}: {
  name: string
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
  error?: string
}) {
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`} className="flex flex-col gap-2">
      <span id={`${name}-label`} className="text-sm font-medium">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40',
              value === o.value ? 'border-primary bg-accent' : 'border-input hover:bg-muted',
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span
              className={cn(
                'size-3 rounded-full border',
                value === o.value ? 'border-foreground bg-primary' : 'border-muted-foreground',
              )}
              aria-hidden="true"
            />
            {o.label}
          </label>
        ))}
      </div>
      {error && <p className="text-xs font-medium text-destructive" role="alert">{error}</p>}
    </div>
  )
}
