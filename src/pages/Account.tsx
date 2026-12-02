import { useRef, useState } from 'react'
import type { Category } from '@/engine'
import { useAuth } from '@/auth/AuthContext'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { useProfiles } from '@/lib/useProfiles'
import { useUserCharts } from '@/lib/useUserCharts'
import type { Route } from '@/lib/router'
import {
  clearLocalMeasurementCache,
  exportBackupJson,
  importBackupData,
  parseBackupJson,
} from '@/lib/backup'
import { Badge, Card, Segmented } from '@/components/ui'
import type { LegalDoc } from '@/components/LegalModal'

function initialsFor(nameOrEmail: string | null | undefined): string {
  if (!nameOrEmail) return 'FP'
  const parts = nameOrEmail.trim().split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return nameOrEmail.slice(0, 2).toUpperCase()
}

export function AccountPage({
  onNavigate,
  onOpenLegal,
}: {
  onNavigate: (route: Route) => void
  onOpenLegal: (doc: LegalDoc) => void
}) {
  const {
    flavor,
    supportEmail,
    rateUrl,
    user,
    loading,
    error,
    clearError,
    signOut,
    reauthenticateWithGoogle,
    reauthenticateWithPassword,
    deleteAccount,
  } = useAuth()
  const { refreshUserCharts } = useConvert()
  const { tier, setTier } = useEntitlements()
  const {
    preferences,
    setTheme,
    setLengthUnit,
    setDefaultCategory,
    setHaptics,
    refreshPreferences,
    vibrate,
  } = usePreferences()
  const {
    syncState: profileSyncState,
    syncsToCloud: profilesSyncActive,
    lastSyncedAt,
    load: syncProfilesNow,
    refreshLocal: refreshProfiles,
  } = useProfiles()
  const {
    syncState: chartSyncState,
    syncsToCloud: chartsSyncActive,
    syncNow: syncChartsNow,
  } = useUserCharts()

  const importRef = useRef<HTMLInputElement>(null)

  const [syncingNow, setSyncingNow] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2 | 'reauth'>(0)
  const [reauthPassword, setReauthPassword] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [backupError, setBackupError] = useState<string | null>(null)
  const [confirmClearCache, setConfirmClearCache] = useState(false)

  const combinedSyncState =
    profileSyncState === 'error' || chartSyncState === 'error'
      ? 'error'
      : syncingNow || profileSyncState === 'syncing' || chartSyncState === 'syncing'
        ? 'syncing'
        : 'idle'

  const handleSyncNow = async () => {
    vibrate()
    setSyncingNow(true)
    setNotice(null)
    if (!profilesSyncActive && !chartsSyncActive) {
      setSyncingNow(false)
      setNotice('Cloud sync is paused on the Free plan. Upgrade to Footprint Pro to sync across devices.')
      return
    }
    const [okProfiles, okCharts] = await Promise.all([syncProfilesNow(), syncChartsNow()])
    setSyncingNow(false)
    setNotice(
      okProfiles && okCharts
        ? 'Cloud sync completed.'
        : 'Unable to reach cloud sync right now. Local data stays safe on this device.',
    )
  }

  const handleLogoutConfirm = async () => {
    vibrate()
    await signOut()
    setConfirmLogout(false)
    setDeleteStep(0)
    setReauthPassword('')
    setNotice('Signed out. Your local measurements, people, and charts remain on this device.')
  }

  const handleDeleteFinal = async () => {
    vibrate()
    setDeleting(true)
    const result = await deleteAccount()
    setDeleting(false)
    if (result === 'deleted') {
      setDeleteStep(0)
      setReauthPassword('')
      setNotice('Your account and all synced cloud data have been deleted.')
    } else if (result === 'requires-recent-login') {
      setDeleteStep('reauth')
    }
  }

  const handleReauthPasswordAndDelete = async () => {
    if (!reauthPassword) return
    setDeleting(true)
    const ok = await reauthenticateWithPassword(reauthPassword)
    setDeleting(false)
    if (ok) {
      await handleDeleteFinal()
    }
  }

  const handleReauthGoogleAndDelete = async () => {
    setDeleting(true)
    const ok = await reauthenticateWithGoogle()
    setDeleting(false)
    if (ok) {
      await handleDeleteFinal()
    }
  }

  const handleExportBackup = () => {
    vibrate()
    setBackupError(null)
    const json = exportBackupJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const stamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `footprint-backup-${stamp}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setNotice('Local backup exported.')
  }

  const handleImportFile = async (file: File) => {
    setBackupError(null)
    setNotice(null)
    try {
      const raw = await file.text()
      const parsed = parseBackupJson(raw)
      const result = importBackupData(parsed)
      refreshProfiles()
      refreshUserCharts()
      refreshPreferences()
      setNotice(
        `Restored ${result.profilesCount} profile(s) and ${result.chartsCount} custom chart(s).`,
      )
    } catch (cause) {
      setBackupError(cause instanceof Error ? cause.message : 'Unable to import backup.')
    }
  }

  const handleShare = async () => {
    vibrate()
    const shareText =
      'Footprint converts shoe sizes across US, UK, EU, BR & JP using true foot length and compares 126 brands offline.'
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'Footprint — Shoe Size Converter',
          text: shareText,
          url: 'https://footprint-size.web.app',
        })
        return
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} https://footprint-size.web.app`)
        setNotice('App link copied to clipboard.')
        return
      }
    } catch {
      /* user cancelled share sheet */
    }
    setNotice('Share Footprint: https://footprint-size.web.app')
  }

  const hasPasswordProvider = user?.providerIds.includes('password') ?? false
  const hasGoogleProvider = user?.providerIds.includes('google.com') ?? false

  return (
    <div className="space-y-4">
      {notice && (
        <div
          className="rounded-xl border border-meadow-600/35 bg-meadow-600/10 p-3 text-sm text-meadow-400"
          data-testid="settings-notice"
          role="status"
        >
          {notice}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 1. Account & Cloud Sync */}
        {flavor === 'foss' ? (
          <Card
            title="Account & Storage"
            action={<Badge tone="good">100% Offline</Badge>}
          >
            <p className="text-sm text-ink-300">
              This FOSS edition runs completely offline with zero cloud accounts, zero Firebase, and
              zero telemetry. Use Export / Import Backup below to move saved people and custom
              charts between devices.
            </p>
          </Card>
        ) : loading ? (
          <Card title="Account & Cloud Sync">
            <p className="text-sm text-ink-400">Checking account status...</p>
          </Card>
        ) : user ? (
          <Card
            title="Account & Cloud Sync"
            action={
              <Badge
                tone={combinedSyncState === 'error' ? 'warn' : 'good'}
                testId="sync-badge"
              >
                {combinedSyncState === 'syncing'
                  ? 'Syncing'
                  : combinedSyncState === 'error'
                    ? 'Offline'
                    : 'Synced'}
              </Badge>
            }
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sole-500/20 font-serif text-sm font-bold text-sole-400 ring-1 ring-sole-500/40"
                aria-hidden="true"
              >
                {initialsFor(user.displayName || user.email)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-100">
                  {user.displayName || 'Footprint Member'}
                </p>
                {user.email && <p className="truncate text-xs text-ink-500">{user.email}</p>}
              </div>
            </div>

            <p className="mt-3 text-xs text-ink-400" data-testid="sync-state">
              {combinedSyncState === 'error'
                ? 'Cloud sync is paused offline. All changes are safely saved on this device.'
                : lastSyncedAt
                  ? `Last synced at ${new Date(lastSyncedAt).toLocaleTimeString()}.`
                  : 'Saved on this device and synced to your private Footprint cloud store.'}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary min-w-[8rem] flex-1"
                data-testid="sync-now"
                disabled={syncingNow}
                onClick={() => void handleSyncNow()}
              >
                {syncingNow ? 'Syncing...' : 'Sync Now'}
              </button>
              <button
                type="button"
                className="btn btn-ghost min-w-[8rem] flex-1"
                data-testid="sign-out"
                onClick={() => setConfirmLogout(true)}
              >
                Log Out
              </button>
            </div>

            {confirmLogout && (
              <div
                className="mt-3 space-y-2 rounded-xl border border-ink-700 bg-ink-850 p-3"
                data-testid="logout-confirm-dialog"
              >
                <p className="text-xs leading-relaxed text-ink-200">
                  Log out of this account? Your local measurements, household people, and custom
                  charts stay safe on this device. Cloud sync will pause until you sign back in.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary flex-1"
                    data-testid="sign-out-confirm"
                    onClick={() => void handleLogoutConfirm()}
                  >
                    Yes, log out
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost flex-1"
                    onClick={() => setConfirmLogout(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 border-t border-ink-800 pt-3">
              {deleteStep === 0 && (
                <button
                  type="button"
                  className="btn btn-danger w-full"
                  data-testid="delete-account-start"
                  onClick={() => {
                    clearError()
                    setDeleteStep(1)
                  }}
                >
                  Delete Account
                </button>
              )}

              {deleteStep === 1 && (
                <div className="space-y-2 rounded-xl border border-alert-600/40 bg-alert-600/10 p-3">
                  <p className="text-xs font-semibold text-alert-400">
                    Step 1 of 2: Permanent cloud deletion
                  </p>
                  <p className="text-xs leading-relaxed text-ink-200">
                    Deleting your account permanently removes your cloud login, synced people
                    profiles, and synced custom charts. On-device local data stays intact.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-danger flex-1"
                      data-testid="delete-account-step2"
                      onClick={() => setDeleteStep(2)}
                    >
                      Continue
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost flex-1"
                      onClick={() => setDeleteStep(0)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {deleteStep === 2 && (
                <div className="space-y-2 rounded-xl border border-alert-600/50 bg-alert-600/15 p-3">
                  <p className="text-xs font-semibold text-alert-400">
                    Step 2 of 2: Final confirmation
                  </p>
                  <p className="text-xs text-ink-200">
                    This cannot be undone. Permanently delete your Footprint cloud account now?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-danger flex-1"
                      data-testid="delete-account-confirm"
                      disabled={deleting}
                      onClick={() => void handleDeleteFinal()}
                    >
                      {deleting ? 'Deleting...' : 'Delete permanently'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost flex-1"
                      disabled={deleting}
                      onClick={() => setDeleteStep(0)}
                    >
                      Keep account
                    </button>
                  </div>
                </div>
              )}

              {deleteStep === 'reauth' && (
                <div
                  className="space-y-2.5 rounded-xl border border-sole-500/40 bg-ink-850 p-3"
                  data-testid="reauth-panel"
                >
                  <p className="text-xs font-semibold text-ink-100">
                    Verify your sign-in before deleting
                  </p>
                  <p className="text-xs text-ink-300">
                    No cloud data has been deleted yet. Confirm your identity to finish deleting
                    your account:
                  </p>
                  {(hasPasswordProvider || !hasGoogleProvider) && (
                    <div className="space-y-2">
                      <input
                        type="password"
                        className="field"
                        data-testid="reauth-password"
                        placeholder="Enter your password"
                        value={reauthPassword}
                        onChange={(e) => setReauthPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-danger w-full"
                        data-testid="reauth-password-submit"
                        disabled={deleting || !reauthPassword}
                        onClick={() => void handleReauthPasswordAndDelete()}
                      >
                        {deleting ? 'Verifying...' : 'Verify password & delete'}
                      </button>
                    </div>
                  )}
                  {hasGoogleProvider && (
                    <button
                      type="button"
                      className="btn btn-primary w-full"
                      data-testid="reauth-google-submit"
                      disabled={deleting}
                      onClick={() => void handleReauthGoogleAndDelete()}
                    >
                      Verify with Google &amp; delete
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost w-full"
                    disabled={deleting}
                    onClick={() => {
                      clearError()
                      setReauthPassword('')
                      setDeleteStep(0)
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm text-alert-400" data-testid="auth-error">
                {error}
              </p>
            )}
          </Card>
        ) : (
          <Card
            title="Account & Cloud Sync"
            action={<Badge tone="neutral">Offline Guest</Badge>}
          >
            <p className="text-sm text-ink-300">
              Everything works without an account. Sign in optionally to back up household foot
              profiles, label photos, and custom brand charts across devices.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="btn btn-primary flex-1"
                data-testid="open-auth"
                onClick={() => onNavigate('auth')}
              >
                Sign In / Create Account
              </button>
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => onNavigate('people')}
              >
                Saved People
              </button>
            </div>
          </Card>
        )}

        {/* 2. Subscription & Plan Management */}
        <Card
          title="Subscription & Plan"
          action={
            <Badge tone={tier === 'pro' ? 'good' : 'warn'}>
              {tier === 'pro' ? 'Footprint Pro' : 'Footprint Free'}
            </Badge>
          }
        >
          <p className="text-sm text-ink-300">
            {tier === 'pro'
              ? 'You have access to all 6 brand packs (126 brands), the cross-brand comparison matrix, custom brand charts, and household people profiles.'
              : 'Standard conversions, the Everyday brand pack, and camera foot measuring are unlocked. Upgrade to Pro for all 126 brands and household profiles.'}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              data-testid="open-subscription"
              onClick={() => onNavigate('subscription')}
            >
              Manage Plan &amp; Compare
            </button>
          </div>
        </Card>
      </div>

      {/* 3. App Preferences */}
      <Card title="App Preferences">
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented
            label="Theme"
            testId="pref-theme"
            value={preferences.theme}
            options={[
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            onChange={(next) => {
              vibrate()
              setTheme(next)
            }}
          />

          <Segmented
            label="Foot length unit"
            testId="pref-unit"
            value={preferences.lengthUnit}
            options={[
              { value: 'cm', label: 'Centimetres (cm)' },
              { value: 'in', label: 'Inches (in)' },
            ]}
            onChange={(next) => {
              vibrate()
              setLengthUnit(next)
            }}
          />

          <div>
            <label className="label" htmlFor="pref-category">
              Default fit category
            </label>
            <select
              id="pref-category"
              className="field"
              data-testid="pref-category"
              value={preferences.defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value as Category)}
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="kids">Children</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              role="switch"
              aria-checked={preferences.haptics}
              data-testid="pref-haptics"
              onClick={() => setHaptics(!preferences.haptics)}
              className="btn btn-ghost w-full justify-between"
            >
              <span>Haptic feedback</span>
              <Badge tone={preferences.haptics ? 'good' : 'neutral'}>
                {preferences.haptics ? 'On' : 'Off'}
              </Badge>
            </button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 4. Data & Privacy */}
        <Card title="Data & Privacy">
          <p className="text-sm text-ink-300">
            Export an offline JSON backup of your saved people, custom brand charts, and measurement
            history, or restore from a previous backup.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost min-w-[8rem] flex-1"
              data-testid="export-backup"
              onClick={handleExportBackup}
            >
              Export Backup
            </button>
            <button
              type="button"
              className="btn btn-ghost min-w-[8rem] flex-1"
              data-testid="import-backup"
              onClick={() => importRef.current?.click()}
            >
              Import Backup
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              data-testid="import-backup-input"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleImportFile(file)
                e.target.value = ''
              }}
            />
          </div>

          {backupError && (
            <p className="mt-2 text-xs text-alert-400" role="alert">
              {backupError}
            </p>
          )}

          <div className="mt-3 border-t border-ink-800 pt-3">
            {!confirmClearCache ? (
              <button
                type="button"
                className="btn btn-ghost w-full"
                data-testid="clear-cache"
                onClick={() => setConfirmClearCache(true)}
              >
                Clear Measurement History
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-danger flex-1"
                  data-testid="clear-cache-confirm"
                  onClick={() => {
                    clearLocalMeasurementCache()
                    setConfirmClearCache(false)
                    setNotice('Local measurement history cleared.')
                  }}
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  className="btn btn-ghost flex-1"
                  onClick={() => setConfirmClearCache(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <button
              type="button"
              data-testid="open-privacy"
              onClick={() => onOpenLegal('privacy')}
              className="inline-flex min-h-[44px] items-center font-semibold text-sole-400 hover:underline"
            >
              Privacy Policy
            </button>
            <span className="self-center text-ink-600" aria-hidden="true">
              &middot;
            </span>
            <button
              type="button"
              data-testid="open-terms"
              onClick={() => onOpenLegal('terms')}
              className="inline-flex min-h-[44px] items-center font-semibold text-sole-400 hover:underline"
            >
              Terms of Service
            </button>
          </div>
        </Card>

        {/* 5. About & Growth */}
        <Card title="About & Growth" action={<Badge tone="neutral">v1.0.0</Badge>}>
          <p className="text-sm text-ink-300">
            Footprint converts sizes by true millimetre foot length across published ISO &amp;
            Brannock standards and 126 brand charts.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a
              href={rateUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              data-testid="rate-app"
            >
              {flavor === 'play' ? 'Rate on Google Play' : 'View on GitHub'}
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              data-testid="share-app"
              onClick={() => void handleShare()}
            >
              Share Footprint
            </button>
            <a
              href={`mailto:${supportEmail}?subject=Footprint%20Feedback`}
              className="btn btn-ghost"
              data-testid="send-feedback"
            >
              Send Feedback
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              data-testid="open-licenses"
              onClick={() => onOpenLegal('licenses')}
            >
              Open-Source Licenses
            </button>
          </div>
        </Card>
      </div>

      {/* Discreet collapsible Developer / Preview section for QA tier switching */}
      <details
        className="card p-4"
        data-testid="developer-preview-section"
      >
        <summary className="flex min-h-[44px] cursor-pointer select-none items-center py-2 text-xs font-semibold uppercase tracking-wider text-ink-500 hover:text-ink-300">
          Developer &amp; Plan Preview
        </summary>
        <div className="mt-3 space-y-3">
          <p className="text-xs text-ink-400">
            Test Free and Pro feature gates directly on this device before Play Billing is enabled.
          </p>
          <Segmented
            label="Active preview tier"
            testId="tier-preview"
            value={tier}
            options={[
              { value: 'pro', label: 'Pro' },
              { value: 'free', label: 'Free' },
            ]}
            onChange={(next) => {
              vibrate()
              setTier(next)
            }}
          />
        </div>
      </details>
    </div>
  )
}
