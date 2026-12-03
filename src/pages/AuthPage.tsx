import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useI18n } from '@/i18n'
import { translateErrorMessage } from '@/i18n/engineDisplay'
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
  const { t } = useI18n()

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
          title={t('authFossTitle')}
          action={<Badge tone="good">{t('authFossBadge')}</Badge>}
        >
          <p className="text-sm leading-relaxed text-ink-300">{t('authFossBody')}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => onNavigate('account')}
            >
              {t('authManageLocalBackups')}
            </button>
            <button
              type="button"
              className="btn btn-ghost flex-1"
              data-testid="continue-offline"
              onClick={onContinueOffline}
            >
              {t('authContinueConverter')}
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
          title={t('authSignedInTitle')}
          action={<Badge tone="good">{t('authCloudSyncReadyBadge')}</Badge>}
        >
          <p className="text-sm text-ink-200">
            {t('authSignedInAs')} <strong>{user.displayName || user.email}</strong>
            {user.email && user.displayName ? ` (${user.email})` : ''}.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              onClick={() => onNavigate('account')}
            >
              {t('authOpenSettingsSync')}
            </button>
            <button
              type="button"
              className="btn btn-ghost flex-1"
              onClick={onContinueOffline}
            >
              {t('authBackToApp')}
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
      setLocalError(t('authErrInvalidEmail'))
      return
    }

    if (mode === 'reset') {
      setBusy(true)
      const ok = await sendPasswordReset(email)
      setBusy(false)
      if (ok) {
        setLocalMessage(t('authResetSent', { email: email.trim() }))
      }
      return
    }

    if (password.length < 6) {
      setLocalError(t('authErrShortPassword'))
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

  const shownError = localError ?? (error ? translateErrorMessage(error, t) : null)

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <AuthHeroIllustration />

      <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <Card
          title={
            mode === 'signup'
              ? t('authTitleSignup')
              : mode === 'reset'
                ? t('authTitleReset')
                : t('authTitleSignin')
          }
          action={
            !isFirebaseConfigured ? (
              <Badge tone="warn">{t('authPreviewModeBadge')}</Badge>
            ) : undefined
          }
        >
          {!isFirebaseConfigured && (
            <div className="mb-3 rounded-lg border border-sole-500/35 bg-sole-500/10 p-3 text-xs text-ink-200">
              {t('authPreviewModeNotice')}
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
                {t('authContinueGoogle')}
              </button>

              <div className="my-4 flex items-center gap-3 text-xs text-ink-500">
                <span className="h-px flex-1 bg-ink-800" />
                {t('authOrWithEmail')}
                <span className="h-px flex-1 bg-ink-800" />
              </div>

              <Segmented
                label={t('authAccountMode')}
                testId="auth-mode"
                value={mode}
                options={[
                  { value: 'signin', label: t('authTabSignin') },
                  { value: 'signup', label: t('authTabSignup') },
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
                  {t('authDisplayNameLabel')}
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
                {t('authEmailLabel')}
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
                    {t('authPasswordLabel')}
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
                      {t('authForgotPassword')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    className="field pe-20"
                    data-testid="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder={t('authPasswordPlaceholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    data-testid="toggle-password"
                    aria-label={showPassword ? t('authHidePasswordAria') : t('authShowPasswordAria')}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-1 top-1/2 inline-flex min-h-[40px] -translate-y-1/2 items-center rounded-md px-2.5 text-xs font-semibold text-ink-400 hover:text-ink-100"
                  >
                    {showPassword ? t('authHideBtn') : t('authShowBtn')}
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
                ? t('authWorkingBtn')
                : mode === 'signup'
                  ? t('authTabSignup')
                  : mode === 'reset'
                    ? t('authSendResetBtn')
                    : t('authTabSignin')}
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
                {t('authBackToSigninBtn')}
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
              {t('authContinueOfflineBtn')}
            </button>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title={t('authOptionalBackupTitle')}>
            <ul className="space-y-2 text-sm text-ink-300">
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>{t('authBackupBullet1')}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>{t('authBackupBullet2')}</span>
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="text-sole-400">
                  &middot;
                </span>
                <span>{t('authBackupBullet3')}</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
