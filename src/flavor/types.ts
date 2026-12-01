import type { Profile } from '@/lib/profiles'
import type { UserChart } from '@/lib/userCharts'

export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
  providerIds: string[]
  lastSignInTime: string | null
}

export type DeleteAccountResult = 'deleted' | 'requires-recent-login' | 'failed'

export interface FlavorBackend {
  readonly flavor: 'play' | 'foss'
  readonly firebaseTenantId: string | null
  readonly firestoreDatabaseId: string | null
  readonly isFirebaseConfigured: boolean
  readonly supportEmail: string
  readonly rateUrl: string
  subscribeAuth: (onChange: (user: AuthUser | null) => void) => () => void
  touchUserDocument: (user: AuthUser) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<AuthUser | null>
  sendPasswordReset: (email: string) => Promise<void>
  reauthenticateWithGoogle: () => Promise<AuthUser | null>
  reauthenticateWithPassword: (password: string) => Promise<AuthUser | null>
  signOut: () => Promise<void>
  deleteAccount: () => Promise<DeleteAccountResult>
  listCloudProfiles: (uid: string) => Promise<Profile[]>
  saveCloudProfile: (uid: string, profile: Profile) => Promise<void>
  deleteCloudProfile: (uid: string, id: string) => Promise<void>
  listCloudCharts: (uid: string) => Promise<UserChart[]>
  saveCloudChart: (uid: string, chart: UserChart) => Promise<void>
  deleteCloudChart: (uid: string, id: string) => Promise<void>
}
