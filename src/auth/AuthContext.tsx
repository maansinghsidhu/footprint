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
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  type User,
} from 'firebase/auth'
import { auth, db } from '@/firebase'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'


/**
 * Who is signed in.
 *
 * The app works without an account. Everything the converter does is on the
 * device, and the saved profiles in phase four are kept on the device until
 * there is somebody to sync them to.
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

  const value = useMemo(
    () => ({ user, loading, error, signInWithGoogle, signUpWithEmail, signInWithEmail, signOut }),
    [user, loading, error, signInWithGoogle, signUpWithEmail, signInWithEmail, signOut],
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
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email address and password do not go together.'
    case 'auth/email-already-in-use':
      return 'There is already an account with that email address.'
    case 'auth/weak-password':
      return 'The password has to be at least six characters.'
    case 'auth/popup-closed-by-user':
      return 'The sign-in window was closed before it was finished.'
    case 'auth/popup-blocked':
      return 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.'
    case 'auth/operation-not-allowed':
      return 'Signing in with an email address is not switched on for this project yet.'
    case 'auth/network-request-failed':
      return 'There was no answer from the network. Check the connection and try again.'
    default:
      return code ? `That did not work: ${code.replace('auth/', '').replace(/-/g, ' ')}.` : 'That did not work.'
  }
}
