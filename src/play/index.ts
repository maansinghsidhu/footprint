import {
  EmailAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type AuthCredential,
  type User,
} from 'firebase/auth'
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore'
import type { AuthUser, DeleteAccountResult, FlavorBackend } from '@/flavor/types'
import {
  FIREBASE_TENANT_ID,
  FIRESTORE_DATABASE_ID,
  auth,
  db,
  isFirebaseConfigured,
} from './firebase'
import { isNativePlatform, signInWithGoogleNative } from './googleNative'
import {
  deleteCloudChart,
  deleteCloudProfile,
  listCloudCharts,
  listCloudProfiles,
  saveCloudChart,
  saveCloudProfile,
} from './cloudSync'

const RECENT_LOGIN_WINDOW_MS = 3 * 60 * 1000
const REAUTH_TRUST_WINDOW_MS = 2 * 60 * 1000

let lastVerifiedReauth: { uid: string; at: number } | null = null

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) return null
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    providerIds: user.providerData.map((p) => p.providerId),
    lastSignInTime: user.metadata?.lastSignInTime ?? null,
  }
}

async function googleCredential(): Promise<AuthCredential> {
  const { idToken, rawNonce } = await signInWithGoogleNative()
  return rawNonce
    ? new OAuthProvider('google.com').credential({ idToken, rawNonce })
    : GoogleAuthProvider.credential(idToken)
}

function ensureConfigured() {
  if (!auth || !db || !isFirebaseConfigured) {
    throw new Error('Cloud sync is in Local Preview mode. Configure Firebase to sign in.')
  }
  if (auth.tenantId !== FIREBASE_TENANT_ID) {
    auth.tenantId = FIREBASE_TENANT_ID
  }
  return { auth, db }
}

export function isSessionRecent(lastSignInTime: string | null | undefined, now = Date.now()): boolean {
  if (!lastSignInTime) return false
  const parsed = Date.parse(lastSignInTime)
  if (!Number.isFinite(parsed)) return false
  return now - parsed <= RECENT_LOGIN_WINDOW_MS
}

export const flavorBackend: FlavorBackend = {
  flavor: 'play',
  firebaseTenantId: FIREBASE_TENANT_ID,
  firestoreDatabaseId: FIRESTORE_DATABASE_ID,
  isFirebaseConfigured: Boolean(isFirebaseConfigured && auth && db),
  supportEmail: 'support@maani-apps.firebaseapp.com',
  rateUrl: 'https://play.google.com/store/apps/details?id=app.footprint.size',

  subscribeAuth(onChange) {
    if (!auth) {
      onChange(null)
      return () => {}
    }
    return onAuthStateChanged(auth, (next) => {
      if (!next) lastVerifiedReauth = null
      onChange(toAuthUser(next))
    })
  },

  async touchUserDocument(user) {
    if (!db) return
    await setDoc(
      doc(db, 'users', user.uid),
      {
        displayName: user.displayName ?? '',
        lastSeenAt: serverTimestamp(),
      },
      { merge: true },
    )
  },

  async signInWithGoogle() {
    const { auth: activeAuth } = ensureConfigured()
    if (isNativePlatform()) {
      const credential = await googleCredential()
      await signInWithCredential(activeAuth, credential)
      return
    }
    await signInWithPopup(activeAuth, new GoogleAuthProvider())
  },

  async signInWithEmail(email, password) {
    const { auth: activeAuth } = ensureConfigured()
    await signInWithEmailAndPassword(activeAuth, email.trim(), password)
  },

  async signUpWithEmail(email, password, name) {
    const { auth: activeAuth } = ensureConfigured()
    const credential = await createUserWithEmailAndPassword(activeAuth, email.trim(), password)
    if (name.trim()) {
      await updateProfile(credential.user, { displayName: name.trim() })
    }
    return toAuthUser(credential.user)
  },

  async sendPasswordReset(email) {
    const { auth: activeAuth } = ensureConfigured()
    await sendPasswordResetEmail(activeAuth, email.trim())
  },

  async reauthenticateWithGoogle() {
    const { auth: activeAuth } = ensureConfigured()
    const current = activeAuth.currentUser
    if (!current) throw new Error('No signed-in account.')
    if (isNativePlatform()) {
      const credential = await googleCredential()
      await reauthenticateWithCredential(current, credential)
    } else {
      await reauthenticateWithPopup(current, new GoogleAuthProvider())
    }
    lastVerifiedReauth = { uid: current.uid, at: Date.now() }
    return toAuthUser(current)
  },

  async reauthenticateWithPassword(password) {
    const { auth: activeAuth } = ensureConfigured()
    const current = activeAuth.currentUser
    if (!current || !current.email) {
      throw new Error('Password re-authentication is unavailable for this account.')
    }
    const credential = EmailAuthProvider.credential(current.email, password)
    await reauthenticateWithCredential(current, credential)
    lastVerifiedReauth = { uid: current.uid, at: Date.now() }
    return toAuthUser(current)
  },

  async signOut() {
    lastVerifiedReauth = null
    if (!auth) return
    await firebaseSignOut(auth)
  },

  async deleteAccount(): Promise<DeleteAccountResult> {
    const { auth: activeAuth, db: activeDb } = ensureConfigured()
    const current = activeAuth.currentUser
    if (!current) {
      throw new Error('No signed-in account to delete.')
    }

    const reauthedRecently =
      lastVerifiedReauth !== null &&
      lastVerifiedReauth.uid === current.uid &&
      Date.now() - lastVerifiedReauth.at <= REAUTH_TRUST_WINDOW_MS

    // Verify recent sign-in BEFORE wiping Firestore data so we never leave an
    // active user with orphaned/wiped cloud records if Firebase demands re-auth.
    if (!reauthedRecently && !isSessionRecent(current.metadata?.lastSignInTime)) {
      return 'requires-recent-login'
    }

    const uid = current.uid
    const profilesSnap = await getDocs(collection(activeDb, 'users', uid, 'profiles'))
    for (const d of profilesSnap.docs) {
      await deleteDoc(d.ref)
    }
    const chartsSnap = await getDocs(collection(activeDb, 'users', uid, 'charts'))
    for (const d of chartsSnap.docs) {
      await deleteDoc(d.ref)
    }
    await deleteDoc(doc(activeDb, 'users', uid)).catch(() => {})

    try {
      await deleteUser(current)
      lastVerifiedReauth = null
      return 'deleted'
    } catch (cause) {
      const code = (cause as { code?: string })?.code ?? ''
      if (code === 'auth/requires-recent-login') {
        lastVerifiedReauth = null
        return 'requires-recent-login'
      }
      throw cause
    }
  },

  async listCloudProfiles(uid) {
    if (!db) return []
    return listCloudProfiles(db, uid)
  },

  async saveCloudProfile(uid, profile) {
    if (!db) return
    await saveCloudProfile(db, uid, profile)
  },

  async deleteCloudProfile(uid, id) {
    if (!db) return
    await deleteCloudProfile(db, uid, id)
  },

  async listCloudCharts(uid) {
    if (!db) return []
    return listCloudCharts(db, uid)
  },

  async saveCloudChart(uid, chart) {
    if (!db) return
    await saveCloudChart(db, uid, chart)
  },

  async deleteCloudChart(uid, id) {
    if (!db) return
    await deleteCloudChart(db, uid, id)
  },
}
