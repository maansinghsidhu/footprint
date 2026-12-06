import { useEffect, useRef, useState } from 'react'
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
import {
  displayNameForLocaleTag,
  SUPPORTED_LOCALES,
  SYSTEM_DEFAULT_TAG,
  useI18n,
} from '@/i18n'
import { translateErrorMessage } from '@/i18n/engineDisplay'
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
  const { t, intlLocale, selectedTag, setLocaleTag } = useI18n()

  const importRef = useRef<HTMLInputElement>(null)

  const [syncingNow, setSyncingNow] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2 | 'reauth'>(0)
  const [reauthPassword, setReauthPassword] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [dataNotice, setDataNotice] = useState<string | null>(null)
  const [backupError, setBackupError] = useState<string | null>(null)
  const [confirmClearCache, setConfirmClearCache] = useState(false)
  const [showLanguageDialog, setShowLanguageDialog] = useState(false)

  useEffect(() => {
    if (!showLanguageDialog) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLanguageDialog(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showLanguageDialog])

  const combinedSyncState =
    profileSyncState === 'error' || chartSyncState === 'error'
      ? 'error'
      : syncingNow || profileSyncState === 'syncing' || chartSyncState === 'syncing'
        ? 'syncing'
        : 'idle'

  const currentLanguageLabel = displayNameForLocaleTag(
    selectedTag,
    t('settingsLanguageSystemDefault'),
  )

  const handleSyncNow = async () => {
    vibrate()
    setSyncingNow(true)
    setNotice(null)
    if (!profilesSyncActive && !chartsSyncActive) {
      setSyncingNow(false)
      setNotice(t('noticeCloudSyncFree'))
      return
    }
    const [okProfiles, okCharts] = await Promise.all([syncProfilesNow(), syncChartsNow()])
    setSyncingNow(false)
    setNotice(okProfiles && okCharts ? t('noticeSyncCompleted') : t('noticeSyncFailed'))
  }

  const handleLogoutConfirm = async () => {
    vibrate()
    await signOut()
    setConfirmLogout(false)
    setDeleteStep(0)
    setReauthPassword('')
    setNotice(t('noticeSignedOut'))
  }

  const handleDeleteFinal = async () => {
    vibrate()
    setDeleting(true)
    const result = await deleteAccount()
    setDeleting(false)
    if (result === 'deleted') {
      setDeleteStep(0)
      setReauthPassword('')
      setNotice(t('noticeAccountDeleted'))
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
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    setNotice(t('noticeBackupExported'))
    setDataNotice(t('noticeBackupExported'))
  }

  const handleImportFile = async (file: File) => {
    setBackupError(null)
    setNotice(null)
    setDataNotice(null)
    try {
      const raw = await file.text()
      const parsed = parseBackupJson(raw)
      const result = importBackupData(parsed)
      refreshProfiles()
      refreshUserCharts()
      refreshPreferences()
      const restoredMsg = t('noticeBackupRestored', {
        profiles: result.profilesCount,
        charts: result.chartsCount,
      })
      setNotice(restoredMsg)
      setDataNotice(restoredMsg)
    } catch (cause) {
      setBackupError(
        cause instanceof Error
          ? translateErrorMessage(cause.message, t)
          : t('noticeBackupFailed'),
      )
    }
  }

  const handleShare = async () => {
    vibrate()
    const shareText = t('noticeShareText')
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: t('noticeShareTitle'),
          text: shareText,
          url: 'https://footprint-size.web.app',
        })
        return
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} https://footprint-size.web.app`)
        setNotice(t('noticeLinkCopied'))
        return
      }
    } catch {
      /* user cancelled share sheet */
    }
    setNotice(t('noticeShareFallback'))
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
            title={t('settingsAccountStorageTitle')}
            action={<Badge tone="good">{t('settingsFossBadge')}</Badge>}
          >
            <p className="text-sm text-ink-300">{t('settingsFossDesc')}</p>
          </Card>
        ) : loading ? (
          <Card title={t('settingsAccountSyncTitle')}>
            <p className="text-sm text-ink-400">{t('settingsCheckingAccount')}</p>
          </Card>
        ) : user ? (
          <Card
            title={t('settingsAccountSyncTitle')}
            action={
              <Badge
                tone={combinedSyncState === 'error' ? 'warn' : 'good'}
                testId="sync-badge"
              >
                {combinedSyncState === 'syncing'
                  ? t('settingsSyncBadgeSyncing')
                  : combinedSyncState === 'error'
                    ? t('settingsSyncBadgeOffline')
                    : t('settingsSyncBadgeSynced')}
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
                  {user.displayName || t('settingsDefaultMember')}
                </p>
                {user.email && <p className="truncate text-xs text-ink-500">{user.email}</p>}
              </div>
            </div>

            <p className="mt-3 text-xs text-ink-400" data-testid="sync-state">
              {combinedSyncState === 'error'
                ? t('settingsSyncPausedMsg')
                : lastSyncedAt
                  ? t('settingsLastSyncedAt', {
                      time: new Date(lastSyncedAt).toLocaleTimeString(intlLocale),
                    })
                  : t('settingsSyncActiveMsg')}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary min-w-[8rem] flex-1"
                data-testid="sync-now"
                disabled={syncingNow}
                onClick={() => void handleSyncNow()}
              >
                {syncingNow ? t('settingsSyncingBtn') : t('settingsSyncNowBtn')}
              </button>
              <button
                type="button"
                className="btn btn-ghost min-w-[8rem] flex-1"
                data-testid="sign-out"
                onClick={() => setConfirmLogout(true)}
              >
                {t('settingsLogOutBtn')}
              </button>
            </div>

            {confirmLogout && (
              <div
                className="mt-3 space-y-2 rounded-xl border border-ink-700 bg-ink-850 p-3"
                data-testid="logout-confirm-dialog"
              >
                <p className="text-xs leading-relaxed text-ink-200">
                  {t('settingsLogoutConfirmText')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary flex-1"
                    data-testid="sign-out-confirm"
                    onClick={() => void handleLogoutConfirm()}
                  >
                    {t('settingsLogoutConfirmYes')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost flex-1"
                    onClick={() => setConfirmLogout(false)}
                  >
                    {t('settingsCancelBtn')}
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
                  {t('settingsDeleteAccountBtn')}
                </button>
              )}

              {deleteStep === 1 && (
                <div className="space-y-2 rounded-xl border border-alert-600/40 bg-alert-600/10 p-3">
                  <p className="text-xs font-semibold text-alert-400">
                    {t('settingsDeleteStep1Title')}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-200">
                    {t('settingsDeleteStep1Body')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-danger flex-1"
                      data-testid="delete-account-step2"
                      onClick={() => setDeleteStep(2)}
                    >
                      {t('settingsContinueBtn')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost flex-1"
                      onClick={() => setDeleteStep(0)}
                    >
                      {t('settingsCancelBtn')}
                    </button>
                  </div>
                </div>
              )}

              {deleteStep === 2 && (
                <div className="space-y-2 rounded-xl border border-alert-600/50 bg-alert-600/15 p-3">
                  <p className="text-xs font-semibold text-alert-400">
                    {t('settingsDeleteStep2Title')}
                  </p>
                  <p className="text-xs text-ink-200">{t('settingsDeleteStep2Body')}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-danger flex-1"
                      data-testid="delete-account-confirm"
                      disabled={deleting}
                      onClick={() => void handleDeleteFinal()}
                    >
                      {deleting ? t('settingsDeletingBtn') : t('settingsDeletePermanentlyBtn')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost flex-1"
                      disabled={deleting}
                      onClick={() => setDeleteStep(0)}
                    >
                      {t('settingsKeepAccountBtn')}
                    </button>
                  </div>
                </div>
              )}

              {deleteStep === 'reauth' && (
                <div
                  className="space-y-2.5 rounded-xl border border-sole-500/40 bg-ink-850 p-3"
                  data-testid="reauth-panel"
                >
                  <p className="text-xs font-semibold text-ink-100">{t('settingsReauthTitle')}</p>
                  <p className="text-xs text-ink-300">{t('settingsReauthBody')}</p>
                  {(hasPasswordProvider || !hasGoogleProvider) && (
                    <div className="space-y-2">
                      <input
                        type="password"
                        className="field"
                        data-testid="reauth-password"
                        placeholder={t('settingsReauthPasswordPlaceholder')}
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
                        {deleting ? t('settingsVerifyingBtn') : t('settingsReauthPasswordBtn')}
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
                      {t('settingsReauthGoogleBtn')}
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
                    {t('settingsCancelBtn')}
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm text-alert-400" data-testid="auth-error">
                {translateErrorMessage(error, t)}
              </p>
            )}
          </Card>
        ) : (
          <Card
            title={t('settingsAccountSyncTitle')}
            action={<Badge tone="neutral">{t('settingsOfflineGuestBadge')}</Badge>}
          >
            <p className="text-sm text-ink-300">{t('settingsGuestDesc')}</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="btn btn-primary flex-1"
                data-testid="open-auth"
                onClick={() => onNavigate('auth')}
              >
                {t('settingsSignInOpenBtn')}
              </button>
              <button
                type="button"
                className="btn btn-ghost flex-1"
                onClick={() => onNavigate('people')}
              >
                {t('settingsSavedPeopleBtn')}
              </button>
            </div>
          </Card>
        )}

        {/* 2. Subscription & Plan Management */}
        <Card
          title={t('settingsSubscriptionTitle')}
          action={
            <Badge tone={tier === 'pro' ? 'good' : 'warn'}>
              {tier === 'pro' ? t('settingsPlanProName') : t('settingsPlanFreeName')}
            </Badge>
          }
        >
          <p className="text-sm text-ink-300">
            {tier === 'pro' ? t('settingsPlanProDesc') : t('settingsPlanFreeDesc')}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1"
              data-testid="open-subscription"
              onClick={() => onNavigate('subscription')}
            >
              {t('settingsManagePlanBtn')}
            </button>
          </div>
        </Card>
      </div>

      {/* 3. App Preferences */}
      <Card title={t('settingsPreferencesTitle')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented
            label={t('settingsThemeLabel')}
            testId="pref-theme"
            value={preferences.theme}
            options={[
              { value: 'system', label: t('settingsThemeSystem') },
              { value: 'light', label: t('settingsThemeLight') },
              { value: 'dark', label: t('settingsThemeDark') },
            ]}
            onChange={(next) => {
              vibrate()
              setTheme(next)
            }}
          />

          <Segmented
            label={t('settingsLengthUnitLabel')}
            testId="pref-unit"
            value={preferences.lengthUnit}
            options={[
              { value: 'cm', label: t('settingsUnitCmOption') },
              { value: 'in', label: t('settingsUnitInOption') },
            ]}
            onChange={(next) => {
              vibrate()
              setLengthUnit(next)
            }}
          />

          <div>
            <span className="label">{t('settingsLanguageLabel')}</span>
            <button
              type="button"
              data-testid="language-selector"
              onClick={() => {
                vibrate()
                setShowLanguageDialog(true)
              }}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-start transition-colors hover:border-ink-600"
            >
              <span className="truncate text-sm font-medium text-ink-100">
                {currentLanguageLabel}
              </span>
              <span className="shrink-0 text-xs font-semibold text-sole-400">
                {selectedTag || t('settingsLanguageAutoTag')}
              </span>
            </button>
            <p className="mt-1 text-xs text-ink-500">{t('settingsLanguageHint')}</p>
          </div>

          <div>
            <label className="label" htmlFor="pref-category">
              {t('settingsDefaultCategoryLabel')}
            </label>
            <select
              id="pref-category"
              className="field"
              data-testid="pref-category"
              value={preferences.defaultCategory}
              onChange={(e) => setDefaultCategory(e.target.value as Category)}
            >
              <option value="men">{t('categoryMen')}</option>
              <option value="women">{t('categoryWomen')}</option>
              <option value="kids">{t('categoryKids')}</option>
              <option value="unisex">{t('categoryUnisex')}</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-2">
            <button
              type="button"
              role="switch"
              aria-checked={preferences.haptics}
              data-testid="pref-haptics"
              onClick={() => setHaptics(!preferences.haptics)}
              className="btn btn-ghost w-full justify-between"
            >
              <span>{t('settingsHapticsLabel')}</span>
              <Badge tone={preferences.haptics ? 'good' : 'neutral'}>
                {preferences.haptics ? t('settingsHapticsOn') : t('settingsHapticsOff')}
              </Badge>
            </button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 4. Data & Privacy */}
        <Card title={t('settingsDataPrivacyTitle')}>
          <p className="text-sm text-ink-300">{t('settingsDataPrivacyDesc')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-ghost min-w-[8rem] flex-1"
              data-testid="export-backup"
              onClick={handleExportBackup}
            >
              {t('settingsExportBackupBtn')}
            </button>
            <button
              type="button"
              className="btn btn-ghost min-w-[8rem] flex-1"
              data-testid="import-backup"
              onClick={() => importRef.current?.click()}
            >
              {t('settingsImportBackupBtn')}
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

          {dataNotice && (
            <p
              className="mt-3 rounded-xl border border-meadow-600/35 bg-meadow-600/10 p-2.5 text-sm text-meadow-400"
              data-testid="data-privacy-notice"
              role="status"
            >
              {dataNotice}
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
                {t('settingsClearHistoryBtn')}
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
                    setNotice(t('noticeHistoryCleared'))
                    setDataNotice(t('noticeHistoryCleared'))
                  }}
                >
                  {t('settingsConfirmClearBtn')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost flex-1"
                  onClick={() => setConfirmClearCache(false)}
                >
                  {t('settingsCancelBtn')}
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
              {t('settingsPrivacyPolicyLink')}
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
              {t('settingsTermsLink')}
            </button>
          </div>
        </Card>

        {/* 5. About & Growth */}
        <Card title={t('settingsAboutTitle')} action={<Badge tone="neutral">v1.0.0</Badge>}>
          <p className="text-sm text-ink-300">{t('settingsAboutDesc')}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <a
              href={rateUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost"
              data-testid="rate-app"
            >
              {flavor === 'play' ? t('settingsRatePlay') : t('settingsViewGithub')}
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              data-testid="share-app"
              onClick={() => void handleShare()}
            >
              {t('settingsShareBtn')}
            </button>
            <a
              href={`mailto:${supportEmail}?subject=Footprint%20Feedback`}
              className="btn btn-ghost"
              data-testid="send-feedback"
            >
              {t('settingsSendFeedbackBtn')}
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              data-testid="open-licenses"
              onClick={() => onOpenLegal('licenses')}
            >
              {t('settingsLicensesBtn')}
            </button>
          </div>
        </Card>
      </div>

      {/* Discreet collapsible Developer / Preview section for QA tier switching */}
      <details className="card p-4" data-testid="developer-preview-section">
        <summary className="flex min-h-[44px] cursor-pointer select-none items-center py-2 text-xs font-semibold uppercase tracking-wider text-ink-500 hover:text-ink-300">
          {t('settingsDevPreviewTitle')}
        </summary>
        <div className="mt-3 space-y-3">
          <p className="text-xs text-ink-400">{t('settingsDevPreviewDesc')}</p>
          <Segmented
            label={t('settingsActiveTierLabel')}
            testId="tier-preview"
            value={tier}
            options={[
              { value: 'pro', label: t('settingsTierPro') },
              { value: 'free', label: t('settingsTierFree') },
            ]}
            onChange={(next) => {
              vibrate()
              setTier(next)
            }}
          />
        </div>
      </details>

      {/* Language Picker Modal */}
      {showLanguageDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="language-dialog-title"
          data-testid="language-dialog"
          onClick={() => setShowLanguageDialog(false)}
        >
          <div
            className="card max-h-[85vh] w-full max-w-md overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-ink-800 pb-3">
              <h2 id="language-dialog-title" className="font-serif text-lg font-bold text-ink-100">
                {t('settingsLanguageLabel')}
              </h2>
              <button
                type="button"
                className="btn btn-ghost px-3 py-1.5 text-xs"
                onClick={() => setShowLanguageDialog(false)}
              >
                {t('legalCloseBtn')}
              </button>
            </div>
            <div className="space-y-1.5">
              <button
                type="button"
                data-testid="language-option-system"
                onClick={() => {
                  vibrate()
                  setLocaleTag(SYSTEM_DEFAULT_TAG)
                  setShowLanguageDialog(false)
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                  selectedTag === SYSTEM_DEFAULT_TAG
                    ? 'border-sole-500 bg-sole-500/12 text-ink-100'
                    : 'border-ink-800 bg-ink-850 text-ink-200 hover:border-ink-700'
                }`}
              >
                <span className="text-sm font-semibold">{t('settingsLanguageSystemDefault')}</span>
                {selectedTag === SYSTEM_DEFAULT_TAG && (
                  <Badge tone="good">{t('settingsLanguageAutoTag')}</Badge>
                )}
              </button>

              {SUPPORTED_LOCALES.map((loc) => {
                const active = selectedTag === loc.tag
                return (
                  <button
                    key={loc.tag}
                    type="button"
                    data-testid={`language-option-${loc.tag}`}
                    onClick={() => {
                      vibrate()
                      setLocaleTag(loc.tag)
                      setShowLanguageDialog(false)
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-colors ${
                      active
                        ? 'border-sole-500 bg-sole-500/12 text-ink-100'
                        : 'border-ink-800 bg-ink-850 text-ink-200 hover:border-ink-700'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{loc.nativeName}</span>
                      <span className="block text-[11px] text-ink-400">{loc.englishName}</span>
                    </span>
                    <span className="text-xs font-mono text-ink-400">{loc.tag}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
