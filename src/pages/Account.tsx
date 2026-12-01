import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { useProfiles } from '@/lib/useProfiles'
import { Badge, Card, Segmented } from '@/components/ui'

export function AccountPage({ onNavigate }: { onNavigate: (route: 'people') => void }) {
  const {
    user,
    loading,
    error,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    deleteAccount,
  } = useAuth()
  const { tier, setTier } = useEntitlements()
  const { syncState } = useProfiles()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deletedNotice, setDeletedNotice] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const ok = await deleteAccount()
    setDeleting(false)
    if (ok) {
      setConfirmDelete(false)
      setDeletedNotice(true)
    }
  }

  const tierPreviewCard = (
    <Card
      title="Tier preview (local testing)"
      action={
        <Badge tone={tier === 'pro' ? 'good' : 'warn'}>
          {tier === 'pro' ? 'Pro preview' : 'Free preview'}
        </Badge>
      }
    >
      <p className="text-sm text-ink-300">
        Switch between Free and Pro locally without Google Play Billing. Standard scales, the
        Everyday brand pack, and on-device camera foot measurement stay unlocked in both modes; Pro
        preview also unlocks all 6 brand packs, Cross-brand Compare, custom charts, and household
        People profiles.
      </p>
      <div className="mt-3">
        <Segmented
          label="Active preview tier"
          testId="tier-preview"
          value={tier}
          options={[
            { value: 'pro', label: 'Pro preview' },
            { value: 'free', label: 'Free preview' },
          ]}
          onChange={setTier}
        />
      </div>
    </Card>
  )

  if (loading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="text-sm text-ink-400">Looking to see who is signed in...</p>
        </Card>
        {tierPreviewCard}
      </div>
    )
  }

  if (user) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Signed in">
          <p className="text-sm text-ink-300">{user.displayName ?? user.email}</p>
          <p className="mt-1 text-xs text-ink-500">{user.email}</p>
          <p className="mt-3 text-sm text-ink-300" data-testid="sync-state">
            {syncState === 'syncing'
              ? 'Syncing with the cloud.'
              : syncState === 'error'
                ? 'Not syncing. The cloud copy is not available right now, and everything is still saved on this phone.'
                : 'Saved on this phone and in the cloud.'}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              data-testid="sign-out"
              onClick={() => void signOut()}
            >
              Sign out
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                className="btn btn-ghost text-alert-400"
                data-testid="delete-account-start"
                onClick={() => setConfirmDelete(true)}
              >
                Delete account
              </button>
            ) : (
              <div className="space-y-2 rounded-xl border border-alert-600/40 bg-alert-600/10 p-3">
                <p className="text-xs text-ink-200">
                  Delete your account and all synced cloud profiles and custom charts? Items kept
                  locally on this phone remain untouched.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn btn-ghost flex-1 text-alert-400"
                    data-testid="delete-account-confirm"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                  >
                    {deleting ? 'Deleting...' : 'Yes, delete'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost flex-1"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
          {error && (
            <p className="mt-3 text-sm text-alert-400" data-testid="auth-error">
              {error}
            </p>
          )}
        </Card>
        <div className="space-y-4">
          <Card title="What the account is for">
            <p className="text-sm text-ink-300">
              The converter works without an account. An account is for keeping the sizes of more
              than one person, and for having them on more than one phone.
            </p>
            <p className="mt-2 text-sm text-ink-300">
              Saved people are kept on this phone first and in the cloud second, so a slow
              connection never stops the app working.
            </p>
            <button
              type="button"
              className="btn btn-ghost mt-4"
              onClick={() => onNavigate('people')}
            >
              The people
            </button>
          </Card>
          {tierPreviewCard}
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Sign in">
        <button
          type="button"
          className="btn btn-primary w-full"
          data-testid="sign-in-google"
          onClick={() => void signInWithGoogle()}
        >
          Continue with Google
        </button>

        <div className="my-4 flex items-center gap-3 text-xs text-ink-500">
          <span className="h-px flex-1 bg-ink-800" />
          or
          <span className="h-px flex-1 bg-ink-800" />
        </div>

        <Segmented
          label="With an email address"
          testId="auth-mode"
          value={mode}
          options={[
            { value: 'signin', label: 'Sign in' },
            { value: 'signup', label: 'Make an account' },
          ]}
          onChange={setMode}
        />

        {mode === 'signup' && (
          <div className="mt-3">
            <label className="label" htmlFor="name">
              The name
            </label>
            <input
              id="name"
              className="field"
              data-testid="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        )}

        <div className="mt-3">
          <label className="label" htmlFor="email">
            The email address
          </label>
          <input
            id="email"
            className="field"
            data-testid="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="mt-3">
          <label className="label" htmlFor="password">
            The password
          </label>
          <input
            id="password"
            className="field"
            data-testid="password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn btn-primary mt-4 w-full"
          data-testid="sign-in-email"
          onClick={() => {
            setDeletedNotice(false)
            if (mode === 'signup') void signUpWithEmail(email, password, name)
            else void signInWithEmail(email, password)
          }}
        >
          {mode === 'signup' ? 'Make the account' : 'Sign in'}
        </button>

        {deletedNotice && (
          <p className="mt-3 text-sm text-ink-300">
            Your account and synced cloud data have been deleted.
          </p>
        )}

        {error && (
          <p className="mt-3 text-sm text-alert-400" data-testid="auth-error">
            {error}
          </p>
        )}
      </Card>

      <div className="space-y-4">
        <Card title="Why there is an account at all">
          <p className="text-sm text-ink-300">
            There does not have to be one. The converter runs on the phone and the size charts are
            built into the app, so it works with no account and no signal.
          </p>
          <p className="mt-2 text-sm text-ink-300">
            An account is only for keeping the sizes of several people and having them follow you to
            another phone.
          </p>
        </Card>
        {tierPreviewCard}
      </div>
    </div>
  )
}
