import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flavorBackend } from '@flavor'
import type { AuthUser, DeleteAccountResult } from '@/flavor/types'
import { readableError } from './errors'

export type { AuthUser, DeleteAccountResult }

/**
 * Who is signed in.
 *
 * The app works without an account. Everything the converter does is on the
 * device, and saved profiles and added charts are kept on the device first
 * and synced to the cloud when signed in (`play` flavor only).
 */
export interface AuthState {
  flavor: 'play' | 'foss'
  isFirebaseConfigured: boolean
  supportEmail: string
  rateUrl: string
  user: AuthUser | null
  loading: boolean
  error: string | null
  clearError: () => void
  signInWithGoogle: () => Promise<boolean>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<boolean>
  signInWithEmail: (email: string, password: string) => Promise<boolean>
  sendPasswordReset: (email: string) => Promise<boolean>
  reauthenticateWithGoogle: () => Promise<boolean>
  reauthenticateWithPassword: (password: string) => Promise<boolean>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<DeleteAccountResult>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const syncedUid = useRef<string | null>(null)

  useEffect(() => {
    return flavorBackend.subscribeAuth((next) => {
      setUser(next)
      setLoading(false)

      if (!next) {
        syncedUid.current = null
        return
      }

      if (syncedUid.current !== next.uid) {
        syncedUid.current = next.uid
        void flavorBackend.touchUserDocument(next).catch(() => {
          // Non-fatal when offline.
        })
      }
    })
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const signInWithGoogle = useCallback(async () => {
    setError(null)
    try {
      await flavorBackend.signInWithGoogle()
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const signUpWithEmail = useCallback(async (email: string, password: string, name: string) => {
    setError(null)
    try {
      const next = await flavorBackend.signUpWithEmail(email, password, name)
      if (next) {
        setUser(next)
        syncedUid.current = next.uid
        void flavorBackend.touchUserDocument(next).catch(() => {})
      }
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setError(null)
    try {
      await flavorBackend.signInWithEmail(email, password)
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const sendPasswordReset = useCallback(async (email: string) => {
    setError(null)
    try {
      await flavorBackend.sendPasswordReset(email)
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const reauthenticateWithGoogle = useCallback(async () => {
    setError(null)
    try {
      const refreshed = await flavorBackend.reauthenticateWithGoogle()
      if (refreshed) setUser(refreshed)
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const reauthenticateWithPassword = useCallback(async (password: string) => {
    setError(null)
    try {
      const refreshed = await flavorBackend.reauthenticateWithPassword(password)
      if (refreshed) setUser(refreshed)
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const signOut = useCallback(async () => {
    setError(null)
    try {
      await flavorBackend.signOut()
    } catch (cause) {
      setError(readableError(cause))
    }
  }, [])

  const deleteAccount = useCallback(async (): Promise<DeleteAccountResult> => {
    setError(null)
    try {
      const result = await flavorBackend.deleteAccount()
      if (result === 'requires-recent-login') {
        setError('For your security, please verify your sign-in before deleting your account.')
      }
      return result
    } catch (cause) {
      const code = (cause as { code?: string })?.code ?? ''
      if (code === 'auth/requires-recent-login') {
        setError('For your security, please verify your sign-in before deleting your account.')
        return 'requires-recent-login'
      }
      setError(readableError(cause))
      return 'failed'
    }
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      flavor: flavorBackend.flavor,
      isFirebaseConfigured: flavorBackend.isFirebaseConfigured,
      supportEmail: flavorBackend.supportEmail,
      rateUrl: flavorBackend.rateUrl,
      user,
      loading,
      error,
      clearError,
      signInWithGoogle,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      reauthenticateWithGoogle,
      reauthenticateWithPassword,
      signOut,
      deleteAccount,
    }),
    [
      user,
      loading,
      error,
      clearError,
      signInWithGoogle,
      signUpWithEmail,
      signInWithEmail,
      sendPasswordReset,
      reauthenticateWithGoogle,
      reauthenticateWithPassword,
      signOut,
      deleteAccount,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth has to be used inside an AuthProvider.')
  return state
}
