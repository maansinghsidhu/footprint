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
import {
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { auth, db } from '@/firebase'
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import { isNativePlatform, signInWithGoogleNative } from './googleNative'

/**
 * Who is signed in.
 *
 * The app works without an account. Everything the converter does is on the
 * device, and saved profiles and added charts are kept on the device first
 * and synced to the cloud when signed in.
 */
interface AuthState {
  /** The signed in person, or null. */
  user: User | null
  /** True while the answer is being worked out. */
  loading: boolean
  /** The last thing that went wrong. */
  error: string | null
  /** Sign in with Google. */
  signInWithGoogle: () => Promise<void>
  /** Make an account with an email address and a password. */
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>
  /** Sign in with an email address and a password. */
  signInWithEmail: (email: string, password: string) => Promise<void>
  /** Sign out. */
  signOut: () => Promise<void>
  /** Delete the signed-in account and its synced cloud data. */
  deleteAccount: () => Promise<boolean>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const syncedUid = useRef<string | null>(null)

  useEffect(() => {
    return onAuthStateChanged(auth, (next) => {
      setUser(next)
      setLoading(false)

      if (!next) {
        syncedUid.current = null
        return
      }

      // Keep a document for the account. It is cheap, it is idempotent, and
      // it is where the saved people and the added charts hang from.
      if (syncedUid.current !== next.uid) {
        syncedUid.current = next.uid
        void setDoc(
          doc(db, 'users', next.uid),
          {
            displayName: next.displayName ?? '',
            lastSeenAt: serverTimestamp(),
          },
          { merge: true },
        ).catch(() => {
          // The account still works without it. The rules allow the write,
          // but the network does not always.
        })
      }
    })
  }, [])

  const signInWithGoogle = useCallback(async () => {
    setError(null)
    try {
      if (isNativePlatform()) {
        const { idToken, rawNonce } = await signInWithGoogleNative()
        const credential = rawNonce
          ? new OAuthProvider('google.com').credential({ idToken, rawNonce })
          : GoogleAuthProvider.credential(idToken)
        await signInWithCredential(auth, credential)
        return
      }
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (cause) {
      setError(readableError(cause))
    }
  }, [])

  const signUpWithEmail = useCallback(async (email: string, password: string, name: string) => {
    setError(null)
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() })
    } catch (cause) {
      setError(readableError(cause))
    }
  }, [])

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setError(null)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (cause) {
      setError(readableError(cause))
    }
  }, [])

  const signOut = useCallback(async () => {
    setError(null)
    try {
      await firebaseSignOut(auth)
    } catch (cause) {
      setError(readableError(cause))
    }
  }, [])

  const deleteAccount = useCallback(async () => {
    setError(null)
    const current = auth.currentUser
    if (!current) {
      setError('No signed-in account to delete.')
      return false
    }

    try {
      const uid = current.uid
      const profilesSnap = await getDocs(collection(db, 'users', uid, 'profiles'))
      for (const d of profilesSnap.docs) {
        await deleteDoc(d.ref)
      }
      const chartsSnap = await getDocs(collection(db, 'users', uid, 'charts'))
      for (const d of chartsSnap.docs) {
        await deleteDoc(d.ref)
      }
      await deleteDoc(doc(db, 'users', uid)).catch(() => {})
      await deleteUser(current)
      return true
    } catch (cause) {
      setError(readableError(cause))
      return false
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      signInWithGoogle,
      signUpWithEmail,
      signInWithEmail,
      signOut,
      deleteAccount,
    }),
    [user, loading, error, signInWithGoogle, signUpWithEmail, signInWithEmail, signOut, deleteAccount],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** The signed in person. */
export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth has to be used inside an AuthProvider.')
  return state
}

/** The Firebase errors, said the way a person would say them. */
function readableError(cause: unknown): string {
  const code = (cause as { code?: string })?.code ?? ''
  const rawMessage = cause instanceof Error ? cause.message : ''
  switch (code) {
    case 'CANCELLED':
      return 'Google sign-in was cancelled.'
    case 'NO_CREDENTIAL':
      return rawMessage || 'No Google account is available on this device.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email address and password do not go together.'
    case 'auth/email-already-in-use':
      return 'There is already an account with that email address.'
    case 'auth/weak-password':
      return 'The password has to be at least six characters.'
    case 'auth/requires-recent-login':
      return 'For security, sign out and sign back in before deleting your account.'
    case 'auth/popup-closed-by-user':
      return 'The sign-in window was closed before it was finished.'
    case 'auth/popup-blocked':
      return 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.'
    case 'auth/operation-not-allowed':
      return 'Signing in with an email address is not switched on for this project yet.'
    case 'auth/network-request-failed':
      return 'There was no answer from the network. Check the connection and try again.'
    default:
      return code
        ? `That did not work: ${code.replace('auth/', '').replace(/-/g, ' ')}.`
        : rawMessage || 'That did not work.'
  }
}
