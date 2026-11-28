import { useState } from 'react'
import { useAuth } from '@/auth/AuthContext'
import { useProfiles } from '@/lib/useProfiles'
import { Card, Segmented } from '@/components/ui'

export function AccountPage({ onNavigate }: { onNavigate: (route: 'people') => void }) {
  const { user, loading, error, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut } =
    useAuth()
  const { syncState } = useProfiles()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')

  if (loading) {
    return (
      <Card>
        <p className="text-sm text-ink-400">Looking to see who is signed in...</p>
      </Card>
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
          <button
            type="button"
            className="btn btn-ghost mt-4"
            data-testid="sign-out"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </Card>
        <Card title="What the account is for">
          <p className="text-sm text-ink-300">
            The converter works without an account. An account is for keeping the sizes of more
            than one person, and for having them on more than one phone.
          </p>
          <p className="mt-2 text-sm text-ink-300">
            Saved people are kept on this phone first and in the cloud second, so a slow connection
            never stops the app working.
          </p>
          <button
            type="button"
            className="btn btn-ghost mt-4"
            onClick={() => onNavigate('people')}
          >
            The people
          </button>
        </Card>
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
            if (mode === 'signup') void signUpWithEmail(email, password, name)
            else void signInWithEmail(email, password)
          }}
        >
          {mode === 'signup' ? 'Make the account' : 'Sign in'}
        </button>

        {error && (
          <p className="mt-3 text-sm text-alert-400" data-testid="auth-error">
            {error}
          </p>
        )}
      </Card>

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
    </div>
  )
}
