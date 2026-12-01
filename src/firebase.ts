import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  browserPopupRedirectResolver,
  connectAuthEmulator,
  getAuth,
  type Auth,
} from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

/**
 * Firebase project: maani-apps.
 *
 * Footprint shares the project with Fence Planner Pro and Tile Planner Pro,
 * but it has its own tenant for signing in and its own database for its data,
 * so the three apps do not see each other's accounts or each other's work.
 *
 * The Web API key is a browser key limited to the Firebase APIs this app
 * calls and to the origins it is served from. The values come from VITE_
 * vars so the build can target a different project without a code change.
 */
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ?? 'AIzaSyDo9cosLNd5GqmRsfiPL55GXskdGb-UBsI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'maani-apps.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'maani-apps',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'maani-apps.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '873321321204',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ?? '1:873321321204:web:0901e4e7275522d321c4a1',
}

/** The tenant that holds this app's accounts. */
const TENANT_ID = import.meta.env.VITE_FIREBASE_TENANT_ID ?? 'footprint-size-bfe7d'

/** The database that holds this app's data. */
const DATABASE_ID = 'footprint'

export const app: FirebaseApp = initializeApp(firebaseConfig)

/**
 * On Android and iOS user agents Firebase Auth eagerly opens its Google
 * sign-in iframe while it starts up, because that is how it picks up a
 * redirect that came back from Google. The iframe needs gapi.iframes, which
 * can take a very long time to load inside a WebView, and Firebase delays
 * telling the app who is signed in until it settles. That left the account
 * page stuck on "Loading..." on Android.
 *
 * We only use the popup flow, never a redirect, so nothing is lost by
 * waiting until the user actually taps "Sign in".
 */
const resolverClass = browserPopupRedirectResolver as unknown as {
  prototype?: Record<string, unknown>
}
if (resolverClass?.prototype) {
  Object.defineProperty(resolverClass.prototype, '_shouldInitProactively', {
    get: () => false,
    configurable: true,
  })
}

export const auth: Auth = getAuth(app)

/**
 * The tenant is this app's own user pool.
 *
 * It is set here, on the Auth instance, and every sign-in and sign-up request
 * carries it. The SDK does not remember the tenant across a reload, so it has
 * to be set every time the app starts, which is what this does.
 */
auth.tenantId = TENANT_ID

/**
 * The database is this app's own store, so this app's `users` collection is
 * not the one the other two apps use.
 */
export const db: Firestore = getFirestore(app, DATABASE_ID)

export const IS_EMULATOR = import.meta.env.VITE_USE_EMULATORS === '1'

if (IS_EMULATOR) {
  // The emulator suite runs on these ports, the same as the other apps.
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
