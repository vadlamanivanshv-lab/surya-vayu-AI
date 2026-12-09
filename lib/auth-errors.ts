type AuthLikeError = { code?: string; status?: number; message?: string } | null | undefined

export type AuthErrorKey =
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'rateLimited'
  | 'weakPassword'
  | 'generic'

export function mapAuthError(error: AuthLikeError): AuthErrorKey {
  if (!error) return 'generic'
  const code = error.code ?? ''
  const msg = (error.message ?? '').toLowerCase()
  if (code === 'email_not_confirmed' || msg.includes('not confirmed')) return 'emailNotConfirmed'
  if (error.status === 429 || code.includes('rate_limit') || msg.includes('rate limit')) return 'rateLimited'
  if (code === 'weak_password' || msg.includes('weak') || msg.includes('password should')) return 'weakPassword'
  if (
    code === 'invalid_credentials' ||
    code === 'user_already_exists' ||
    msg.includes('invalid login') ||
    msg.includes('already registered')
  )
    return 'invalidCredentials'
  return 'generic'
}

export function authRedirectUrl(next = '/') {
  const base =
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
  if (next === '/') return base
  const url = new URL(base)
  url.searchParams.set('next', next)
  return url.toString()
}
