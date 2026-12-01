import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import {
  browserPopupRedirectResolver,
  connectAuthEmulator,
  getAuth,
  type Auth,
} from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

/**
 * Isolated Firebase configuration for Footprint (`app.footprint.size`).
 *
 * Project: `maani-apps`
 * Auth Tenant: `footprint-size-bfe7d`
 * Named Firestore Database: `footprint`
 */
export const FIREBASE_PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'maani-apps'
export const FIREBASE_TENANT_ID =
  import.meta.env.VITE_FIREBASE_TENANT_ID ?? 'footprint-size-bfe7d'
export const FIRESTORE_DATABASE_ID = 'footprint'

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ?? 'AIzaSyDo9cosLNd5GqmRsfiPL55GXskdGb-UBsI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'maani-apps.firebaseapp.com',
  projectId: FIREBASE_PROJECT_ID,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'maani-apps.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '873321321204',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ?? '1:873321321204:web:0901e4e7275522d321c4a1',
}

export const IS_EMULATOR = import.meta.env.VITE_USE_EMULATORS === '1'
const LOCAL_PREVIEW_ONLY = import.meta.env.VITE_FIREBASE_LOCAL_PREVIEW === '1'

export const isFirebaseConfigured = Boolean(
  !LOCAL_PREVIEW_ONLY &&
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
)

// Prevent Firebase Auth from eagerly loading gapi.iframes inside mobile WebViews.
const resolverClass = browserPopupRedirectResolver as unknown as {
  prototype?: Record<string, unknown>
}
if (resolverClass?.prototype) {
  Object.defineProperty(resolverClass.prototype, '_shouldInitProactively', {
    get: () => false,
    configurable: true,
  })
}

let _app: FirebaseApp | null = null
let _auth: Auth | null = null
let _db: Firestore | null = null

if (isFirebaseConfigured) {
  try {
    _app = getApps()[0] ?? initializeApp(firebaseConfig)
    _auth = getAuth(_app)
    _auth.tenantId = FIREBASE_TENANT_ID
    _db = getFirestore(_app, FIRESTORE_DATABASE_ID)

    if (IS_EMULATOR) {
      connectAuthEmulator(_auth, 'http://127.0.0.1:9099', { disableWarnings: true })
      connectFirestoreEmulator(_db, '127.0.0.1', 8080)
    }
  } catch {
    _app = null
    _auth = null
    _db = null
  }
}

export const app = _app
export const auth = _auth
export const db = _db
