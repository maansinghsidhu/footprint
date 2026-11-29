/// <reference types="vite/client" />

/**
 * The environment variables the app reads.
 *
 * They are declared here so a misspelled name is a type error rather than an
 * `undefined` that only shows up at runtime.
 */
interface ImportMetaEnv {
  /** The browser key for this app's web app. */
  readonly VITE_FIREBASE_API_KEY: string
  /** The domain Firebase Auth signs in on. */
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  /** The project the app talks to. */
  readonly VITE_FIREBASE_PROJECT_ID: string
  /** The bucket Cloud Storage would use. */
  readonly VITE_FIREBASE_STORAGE_BUCKET: string
  /** The number the messaging sender id is built from. */
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
  /** The web app registration. */
  readonly VITE_FIREBASE_APP_ID: string
  /** The tenant that holds this app's accounts. */
  readonly VITE_FIREBASE_TENANT_ID: string
  /** Set to 1 to point the SDKs at the local emulator suite. */
  readonly VITE_USE_EMULATORS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
