import type { FlavorBackend } from '@/flavor/types'

/**
 * Pure FOSS backend: zero Firebase, zero Google Identity, zero Play Services.
 * All data stays strictly on this device and can be exported/imported as JSON.
 */
export const flavorBackend: FlavorBackend = {
  flavor: 'foss',
  firebaseTenantId: null,
  firestoreDatabaseId: null,
  isFirebaseConfigured: false,
  supportEmail: 'support@footprint.size',
  rateUrl: 'https://github.com/maansinghsidhu/footprint',

  subscribeAuth(onChange) {
    onChange(null)
    return () => {}
  },

  async touchUserDocument() {},

  async signInWithGoogle() {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async signInWithEmail() {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async signUpWithEmail(): Promise<null> {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async sendPasswordReset() {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async reauthenticateWithGoogle(): Promise<null> {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async reauthenticateWithPassword(): Promise<null> {
    throw new Error('Cloud accounts are disabled in the offline FOSS build.')
  },

  async signOut() {},

  async deleteAccount() {
    return 'failed'
  },

  async listCloudProfiles() {
    return []
  },

  async saveCloudProfile() {},

  async deleteCloudProfile() {},

  async listCloudCharts() {
    return []
  },

  async saveCloudChart() {},

  async deleteCloudChart() {},
}
