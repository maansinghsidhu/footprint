import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  browserPopupRedirectResolver,
  connectAuthEmulator,
  getAuth,
  type Auth,
} from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

/**
 * Firebase project: app3-57cc0.
 *
 * The Web API key is a browser key limited to the Firebase APIs this app
 * calls and to the origins it is served from. The values come from VITE_
 * vars so the build can target a different project without a code change.
 */
const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ?? 'AIzaSyBOBWSpq5Z3C5Pl1hIZY5OQGxFmvpW7k_o',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'app3-57cc0.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'app3-57cc0',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? 'app3-57cc0.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '766263655663',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ?? '1:766263655663:web:05841dd135bec527196f1a',
}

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
  prototype: Record<string, unknown>
}
Object.defineProperty(resolverClass.prototype, '_shouldInitProactively', {
  get: () => false,
  configurable: true,
})

export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app)

export const PROJECT_ID = firebaseConfig.projectId
export const IS_EMULATOR = import.meta.env.VITE_USE_EMULATORS === '1'

if (IS_EMULATOR) {
  // The emulator suite runs on these ports, the same as the other apps.
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
