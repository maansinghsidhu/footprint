// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const firebaseMocks = vi.hoisted(() => {
  let subscriber: ((user: unknown) => void) | null = null
  const currentUserState: { value: Record<string, unknown> | null } = { value: null }

  const mockAuth = {
    tenantId: null as string | null,
    get currentUser() {
      return currentUserState.value
    },
  }

  return {
    currentUserState,
    mockAuth,
    emitAuth(user: Record<string, unknown> | null) {
      currentUserState.value = user
      subscriber?.(user)
    },
    setSubscriber(cb: ((user: unknown) => void) | null) {
      subscriber = cb
    },
    getDocs: vi.fn(async () => ({ docs: [] as { ref: unknown; id: string; data: () => unknown }[] })),
    deleteDoc: vi.fn(async () => undefined),
    setDoc: vi.fn(async () => undefined),
    deleteUser: vi.fn(async () => {
      currentUserState.value = null
      subscriber?.(null)
    }),
    firebaseSignOut: vi.fn(async () => {
      currentUserState.value = null
      subscriber?.(null)
    }),
  }
})

vi.mock('firebase/app', () => ({
  getApps: vi.fn(() => []),
  initializeApp: vi.fn(() => ({ name: 'mock-app' })),
}))

vi.mock('firebase/auth', () => {
  class GoogleAuthProvider {
    static credential = vi.fn((idToken: string) => ({ providerId: 'google.com', idToken }))
  }
  class EmailAuthProvider {
    static credential = vi.fn((email: string, password: string) => ({
      providerId: 'password',
      email,
      password,
    }))
  }
  class OAuthProvider {
    providerId: string
    constructor(providerId: string) {
      this.providerId = providerId
    }
    credential = vi.fn((opts: unknown) => ({ providerId: this.providerId, opts }))
  }
  return {
    GoogleAuthProvider,
    EmailAuthProvider,
    OAuthProvider,
    browserPopupRedirectResolver: { prototype: {} },
    connectAuthEmulator: vi.fn(),
    getAuth: vi.fn(() => firebaseMocks.mockAuth),
    onAuthStateChanged: vi.fn((_auth: unknown, cb: (user: unknown) => void) => {
      firebaseMocks.setSubscriber(cb)
      cb(firebaseMocks.currentUserState.value)
      return () => {
        firebaseMocks.setSubscriber(null)
      }
    }),
    createUserWithEmailAndPassword: vi.fn(),
    deleteUser: firebaseMocks.deleteUser,
    reauthenticateWithCredential: vi.fn(),
    reauthenticateWithPopup: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
    signInWithCredential: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signInWithPopup: vi.fn(),
    signOut: firebaseMocks.firebaseSignOut,
    updateProfile: vi.fn(),
  }
})

vi.mock('firebase/firestore', () => ({
  connectFirestoreEmulator: vi.fn(),
  getFirestore: vi.fn(() => ({ name: 'mock-db' })),
  collection: vi.fn((_db: unknown, ...segments: string[]) => ({ path: segments.join('/') })),
  doc: vi.fn((_dbOrCol: unknown, ...segments: string[]) => ({ path: segments.join('/') })),
  query: vi.fn((col: unknown) => col),
  orderBy: vi.fn(),
  limit: vi.fn(),
  getDocs: firebaseMocks.getDocs,
  deleteDoc: firebaseMocks.deleteDoc,
  setDoc: firebaseMocks.setDoc,
  serverTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
}))

import { AuthProvider } from '@/auth/AuthContext'
import { readableError } from '@/auth/errors'
import { flavorBackend as fossBackend } from '@/foss/index'
import {
  FIREBASE_PROJECT_ID,
  FIREBASE_TENANT_ID,
  FIRESTORE_DATABASE_ID,
} from '@/play/firebase'
import { flavorBackend as playBackend, isSessionRecent } from '@/play/index'
import { AccountPage } from '@/pages/Account'
import { EntitlementProvider } from '@/state/EntitlementContext'
import { ConvertProvider } from '@/state/ConvertContext'
import { PreferencesProvider } from '@/state/PreferencesContext'

function makeFirebaseUser(lastSignInTime: string | null) {
  return {
    uid: 'user-123',
    email: 'tester@example.com',
    displayName: 'Test Runner',
    providerData: [{ providerId: 'password' }],
    metadata: { lastSignInTime },
  }
}

describe('Firebase isolation & auth helpers', () => {
  it('exports the isolated project, tenant, and named Firestore database IDs', () => {
    expect(FIREBASE_PROJECT_ID).toBe('maani-apps')
    expect(FIREBASE_TENANT_ID).toBe('footprint-size-bfe7d')
    expect(FIRESTORE_DATABASE_ID).toBe('footprint')
  })

  it('evaluates isSessionRecent against the 3-minute re-authentication window', () => {
    const now = Date.UTC(2026, 0, 1, 12, 0, 0)
    expect(isSessionRecent(null, now)).toBe(false)
    expect(isSessionRecent(undefined, now)).toBe(false)
    expect(isSessionRecent('not-a-date', now)).toBe(false)

    // > 3 minutes old -> expired
    const fiveMinutesAgo = new Date(now - 5 * 60 * 1000).toISOString()
    expect(isSessionRecent(fiveMinutesAgo, now)).toBe(false)

    const justOverThreeMinutes = new Date(now - 3 * 60 * 1000 - 1).toISOString()
    expect(isSessionRecent(justOverThreeMinutes, now)).toBe(false)

    // <= 3 minutes old -> fresh
    const twoMinutesAgo = new Date(now - 2 * 60 * 1000).toISOString()
    expect(isSessionRecent(twoMinutesAgo, now)).toBe(true)

    const exactlyThreeMinutes = new Date(now - 3 * 60 * 1000).toISOString()
    expect(isSessionRecent(exactlyThreeMinutes, now)).toBe(true)
  })

  it('translates auth errors into friendly copy without exposing raw Firebase codes', () => {
    const cases: [string, RegExp][] = [
      ['auth/requires-recent-login', /verify your sign-in/i],
      ['auth/invalid-credential', /do not match/i],
      ['auth/email-already-in-use', /already exists/i],
      ['auth/network-request-failed', /offline|connection/i],
      ['CANCELLED', /cancelled/i],
    ]

    for (const [code, expectedPattern] of cases) {
      const message = readableError({ code })
      expect(message).toMatch(expectedPattern)
      expect(message).not.toContain('auth/')
      expect(message).not.toContain(code)
    }
  })

  it('keeps the FOSS backend 100% offline with null tenant/database and immediate null auth', () => {
    expect(fossBackend.flavor).toBe('foss')
    expect(fossBackend.firebaseTenantId).toBeNull()
    expect(fossBackend.firestoreDatabaseId).toBeNull()
    expect(fossBackend.isFirebaseConfigured).toBe(false)

    const onChange = vi.fn()
    const unsubscribe = fossBackend.subscribeAuth(onChange)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(null)
    expect(() => unsubscribe()).not.toThrow()
  })
})

describe('AuthProvider + AccountPage lifecycle', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    window.localStorage.clear()
    firebaseMocks.getDocs.mockClear()
    firebaseMocks.deleteDoc.mockClear()
    firebaseMocks.setDoc.mockClear()
    firebaseMocks.deleteUser.mockClear()
    firebaseMocks.firebaseSignOut.mockClear()
    firebaseMocks.currentUserState.value = null

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  async function renderAccountPage() {
    await act(async () => {
      root.render(
        createElement(
          PreferencesProvider,
          null,
          createElement(
            EntitlementProvider,
            null,
            createElement(
              AuthProvider,
              null,
              createElement(
                ConvertProvider,
                null,
                createElement(AccountPage, {
                  onNavigate: vi.fn(),
                  onOpenLegal: vi.fn(),
                }),
              ),
            ),
          ),
        ),
      )
    })
  }

  it('preserves local profiles and measurement history when signing out', async () => {
    const savedProfiles = JSON.stringify([
      {
        id: 'p-1',
        name: 'Marnie',
        sizes: [],
        createdAt: 1000,
        updatedAt: 2000,
      },
    ])
    const savedHistory = JSON.stringify([
      {
        id: 'h-1',
        lengthMm: 270,
        widthMm: 98,
        foot: 'left',
        at: 3000,
        confidence: 'high',
      },
    ])
    window.localStorage.setItem('footprint.profiles.v1', savedProfiles)
    window.localStorage.setItem('footprint.measurements.v1', savedHistory)

    firebaseMocks.currentUserState.value = makeFirebaseUser(new Date().toISOString())
    await renderAccountPage()

    const signOutBtn = container.querySelector('[data-testid="sign-out"]') as HTMLButtonElement
    expect(signOutBtn).not.toBeNull()

    await act(async () => {
      signOutBtn.click()
    })

    const confirmBtn = container.querySelector(
      '[data-testid="sign-out-confirm"]',
    ) as HTMLButtonElement
    expect(confirmBtn).not.toBeNull()

    await act(async () => {
      confirmBtn.click()
    })

    expect(firebaseMocks.firebaseSignOut).toHaveBeenCalledTimes(1)
    expect(window.localStorage.getItem('footprint.profiles.v1')).toBe(savedProfiles)
    expect(window.localStorage.getItem('footprint.measurements.v1')).toBe(savedHistory)
  })

  it('returns requires-recent-login BEFORE wiping Firestore documents when session is stale', async () => {
    const staleSignIn = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    firebaseMocks.currentUserState.value = makeFirebaseUser(staleSignIn)

    // Direct backend check
    const directResult = await playBackend.deleteAccount()
    expect(directResult).toBe('requires-recent-login')
    expect(firebaseMocks.getDocs).not.toHaveBeenCalled()
    expect(firebaseMocks.deleteDoc).not.toHaveBeenCalled()
    expect(firebaseMocks.deleteUser).not.toHaveBeenCalled()

    // Full AuthProvider + AccountPage check
    await renderAccountPage()
    firebaseMocks.getDocs.mockClear()
    firebaseMocks.deleteDoc.mockClear()

    const startBtn = container.querySelector(
      '[data-testid="delete-account-start"]',
    ) as HTMLButtonElement
    await act(async () => {
      startBtn.click()
    })

    const step2Btn = container.querySelector(
      '[data-testid="delete-account-step2"]',
    ) as HTMLButtonElement
    await act(async () => {
      step2Btn.click()
    })

    const confirmDeleteBtn = container.querySelector(
      '[data-testid="delete-account-confirm"]',
    ) as HTMLButtonElement
    await act(async () => {
      confirmDeleteBtn.click()
    })

    expect(firebaseMocks.getDocs).not.toHaveBeenCalled()
    expect(firebaseMocks.deleteDoc).not.toHaveBeenCalled()
    expect(firebaseMocks.deleteUser).not.toHaveBeenCalled()
    expect(container.querySelector('[data-testid="reauth-panel"]')).not.toBeNull()
  })
})
