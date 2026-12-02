import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import type { Route } from '@/lib/router'
import { AuthHeroIllustration } from '@/components/BrandMark'
import { Badge, Card, Segmented } from '@/components/ui'

export function AuthPage({
  onNavigate,
  onContinueOffline,
}: {
  onNavigate: (route: Route) => void
  onContinueOffline: () => void
}) {
  const {
    flavor,
    isFirebaseConfigured,
    user,
    error,
    clearError,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
  } = useAuth()

  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [localMessage, setLocalMessage] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  if (flavor === 'foss') {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <AuthHeroIllustration isFoss />
        <Card
          title="100% Offline Edition"
          action={<Badge tone="good">FOSS Pure</Badge>}
        >
          <p className="text-sm leading-relaxed text-ink-300">
            This FOSS build of Footprint has zero accounts, zero cloud services, zero analytics, and
            zero Google Play dependencies. All measurements, household people, and custom charts stay
            strictly on this device.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => onNavigate('account')}
            >
              Manage Local Backups
            </button>
            <button
              type="button"
              className="btn btn-ghost flex-1"
              data-testid="continue-offline"
              onClick={onContinueOffline}
            >
              Continue to Converter
            </button>
          </div>
        </Card>
      </div>
    )
  }

  if (user) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <AuthHeroIllustration />
        <Card
          title="You are signed in"
          action={<Badge tone="good">Cloud Sync Ready</Badge>}
        >
          <p className="text-sm text-ink-200">
            Signed in as <strong>{user.displayName || user.email}</strong>
            {user.email && user.displayName ? ` (${user.email})` : ''}.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => onNavigate('account')}
            >
              Open Settings &amp; Sync
            </button>
            <button
              type="button"
              className="btn btn-ghost flex-1"
              onClick={onContinueOffline}
            >
              Back to App
            </button>
          </div>
        </Card>
      </div>
    )
  }

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()
    setLocalError(null)
    setLocalMessage(null)

    if (!validateEmail(email)) {
      setLocalError('Please enter a valid email address.')
      return
    }

    if (mode === 'reset') {
      setBusy(true)
      const ok = await sendPasswordReset(email)
      setBusy(false)
      if (ok) {
        setLocalMessage(`Password reset instructions have been sent to ${email.trim()}.`)
      }
      return
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.')
      return
    }

    setBusy(true)
    const ok =
      mode === 'signup'
        ? await signUpWithEmail(email, password, name)
        : await signInWithEmail(email, password)
    setBusy(false)
    if (ok) {
      onNavigate('account')
    }
  }

  const handleGoogle = async () => {
    clearError()
    setLocalError(null)
    setLocalMessage(null)
    setBusy(true)
    const ok = await signInWithGoogle()
    setBusy(false)
    if (ok) {
      onNavigate('account')
    }
  }

  const shownError = localError ?? error

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <AuthHeroIllustration />

      <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <Card
          title={
            mode === 'signup'
              ? 'Create your account'
              : mode === 'reset'
                ? 'Reset your password'
                : 'Sign in to sync'
          }
          action={
            !isFirebaseConfigured ? <Badge tone="warn">Preview Mode</Badge> : undefined
          }
        >
          {!isFirebaseConfigured && (
            <div className="mb-3 rounded-lg border border-sole-500/35 bg-sole-500/10 p-3 text-xs text-ink-200">
              Cloud sign-in is currently running in Local Preview mode. You can continue using all
              measurement and conversion features offline.
            </div>
          )}

          {mode !== 'reset' && (
            <>
              <button
                type="button"
                className="btn btn-primary w-full"
                data-testid="sign-in-google"
                disabled={busy}
                onClick={() => void handleGoogle()}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="my-4 flex items-center gap-3 text-xs text-ink-500">
                <span className="h-px flex-1 bg-ink-800" />
                or with email
                <span className="h-px flex-1 bg-ink-800" />
              </div>

              <Segmented
                label="Account mode"
                testId="auth-mode"
                value={mode}
                options={[
                  { value: 'signin', label: 'Sign in' },
                  { value: 'signup', label: 'Create account' },
                ]}
                onChange={(next) => {
                  clearError()
                  setLocalError(null)
                  setLocalMessage(null)
                  setMode(next)
                }}
              />
            </>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-3 space-y-3" noValidate>
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="auth-name">
                  Display name (optional)
                </label>
                <input
                  id="auth-name"
                  className="field"
                  data-testid="name"
                  autoComplete="name"
                  placeholder="Alex Mercer"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="label" htmlFor="auth-email">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                className="field"
                data-testid="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="label mb-0" htmlFor="auth-password">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      data-testid="forgot-password"
                      onClick={() => {
                        clearError()
                        setLocalError(null)
                        setLocalMessage(null)
                        setMode('reset')
                      }}
                      className="inline-flex min-h-[44px] items-center px-1 text-xs font-semibold text-sole-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    className="field pr-20"
                    data-testid="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    data-testid="toggle-password"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-1 top-1/2 inline-flex min-h-[40px] -translate-y-1/2 items-center rounded-md px-2.5 text-xs font-semibold text-ink-400 hover:text-ink-100"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              data-testid="sign-in-email"
              disabled={busy}
            >
              {busy
                ? 'Working...'
                : mode === 'signup'
                  ? 'Create account'
                  : mode === 'reset'
                    ? 'Send reset email'
                    : 'Sign in'}
            </button>

            {mode === 'reset' && (
              <button
                type="button"
                className="btn btn-ghost w-full"
                onClick={() => {
                  clearError()
                  setLocalError(null)
                  setLocalMessage(null)
                  setMode('signin')
                }}
              >
                Back to sign in
              </button>
            )}
          </form>

          {localMessage && (
            <p className="mt-3 rounded-lg border border-meadow-600/35 bg-meadow-600/10 p-2.5 text-sm text-meadow-400">
              {localMessage}
            </p>
          )}

          {shownError && (
            <p className="mt-3 text-sm text-alert-400" data-testid="auth-error" role="alert">
              {shownError}
            </p>
          )}

          <div className="mt-4 border-t border-ink-800 pt-3">
            <button
              type="button"
              className="btn btn-ghost w-full"
              data-testid="continue-offline"
              onClick={onContinueOffline}
            >
              Continue offline (no account needed)
            </button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title="Optional cloud backup">
            <ul className="space-y-2 text-sm text-ink-300">
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>
                  Keep household people profiles, shoe-label photos, and custom brand charts synced
                  across phones.
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>
                  Foot measurement photographs never leave your phone — camera math runs 100% on
                  device.
                </span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>Works offline anytime. Delete your account and cloud data in two taps.</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
