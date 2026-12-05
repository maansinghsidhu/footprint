import { useEffect, useRef, useState } from 'react'
import { useHashRoute, type Route } from '@/lib/router'
import { App as CapacitorApp } from '@capacitor/app'
import { useConvert } from '@/state/ConvertContext'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { usePreferences } from '@/state/PreferencesContext'
import { useI18n, type MessageKey } from '@/i18n'
import { chartBrandLabel } from '@/i18n/engineDisplay'
import { ConvertPage } from '@/pages/Convert'
import { MeasurePage } from '@/pages/Measure'
import { ChartsPage } from '@/pages/Charts'
import { MatrixPage } from '@/pages/Matrix'
import { PeoplePage } from '@/pages/People'
import { AccountPage } from '@/pages/Account'
import { AuthPage } from '@/pages/AuthPage'
import { SubscriptionPage } from '@/pages/SubscriptionPage'
import { HelpPage } from '@/pages/Help'
import { LegalModal, type LegalDoc } from '@/components/LegalModal'
import { Badge } from '@/components/ui'

const TABS: { route: Route; labelKey: MessageKey; icon: string }[] = [
  {
    route: 'convert',
    labelKey: 'navConvert',
    icon: 'M4 7h7v7H4V7Zm9 0h7v7h-7V7ZM4 16h7v4H4v-4Zm9 0h7v4h-7v-4Z',
  },
  {
    route: 'measure',
    labelKey: 'navMeasure',
    icon: 'M4 6h4l2-2h4l2 2h4v13H4V6Zm8 3.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  },
  {
    route: 'charts',
    labelKey: 'navCharts',
    icon: 'M4 19h16v2H4v-2Zm2-6h3v4H6v-4Zm5-6h3v10h-3V7Zm5 3h3v7h-3v-7Z',
  },
  {
    route: 'matrix',
    labelKey: 'navCompare',
    icon: 'M4 4h7v7H4V4Zm9 0h7v4h-7V4ZM4 13h7v7H4v-7Zm9 6h7v4h-7v-4Z',
  },
  {
    route: 'people',
    labelKey: 'navPeople',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3 0-6 1.5-6 4.5 0 1 .8 1.4 1.9 1.1l1.1-.8 1.1.8c1.1.3 1.9-.1 1.9-1.1 0-3-3-4.5-6-4.5Z',
  },
  {
    route: 'help',
    labelKey: 'navHelp',
    icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm1.8-6.6-.9.9c-.7.7-1.1 1.3-1.1 2.7h-2v-.5c0-.9.4-1.7 1.1-2.4l1.2-1.3c.4-.3.6-.8.6-1.2 0-1-.8-1.7-1.7-1.7-.9 0-1.7.7-1.7 1.7H8c0-2 1.6-3.6 3.6-3.6s3.6 1.6 3.6 3.6c0 .8-.3 1.5-.8 2.1l-.6.7Z',
  },
  {
    route: 'account',
    labelKey: 'navSettings',
    icon: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.02 7.02 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.26.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2Z',
  },
]

const MOBILE_TABS: readonly Route[] = ['convert', 'measure', 'charts', 'people', 'account']

const PAGE_TITLE_KEYS: Record<Route, MessageKey> = {
  convert: 'pageTitleConvert',
  measure: 'pageTitleMeasure',
  charts: 'pageTitleCharts',
  matrix: 'pageTitleMatrix',
  people: 'pageTitlePeople',
  account: 'pageTitleAccount',
  auth: 'pageTitleAuth',
  subscription: 'pageTitleSubscription',
  help: 'pageTitleHelp',
}

export default function App() {
  const { route, navigate, canGoBack, goBack } = useHashRoute()
  const { chart } = useConvert()
  const { flavor, supportEmail, user } = useAuth()
  const { tier } = useEntitlements()
  const { vibrate } = usePreferences()
  const { t } = useI18n()
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null)

  const go = (next: Route) => {
    vibrate()
    setLegalDoc(null)
    navigate(next)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0 })
    }
  }

  const navStateRef = useRef({ canGoBack, goBack, legalDoc, navigate })
  useEffect(() => {
    navStateRef.current = { canGoBack, goBack, legalDoc, navigate }
  }, [canGoBack, goBack, legalDoc, navigate])

  useEffect(() => {
    let backListener: { remove: () => void } | undefined
    let urlListener: { remove: () => void } | undefined
    let cancelled = false

    void CapacitorApp.addListener('backButton', () => {
      const state = navStateRef.current
      if (state.legalDoc) {
        setLegalDoc(null)
        return
      }
      if (state.canGoBack) {
        state.goBack()
        return
      }
      void CapacitorApp.exitApp()
    }).then((handle) => {
      if (cancelled) handle.remove()
      else backListener = handle
    })

    const handleOpenUrl = (url: string) => {
      const target = url.replace(/^app\.footprint\.size:\/\//, '').replace(/^\/+/, '')
      if (target === 'measure' || target === 'charts' || target === 'people' || target === 'account') {
        navStateRef.current.navigate(target)
      }
    }

    void CapacitorApp.getLaunchUrl()
      .then((res) => {
        if (!cancelled && res?.url) handleOpenUrl(res.url)
      })
      .catch(() => {})

    void CapacitorApp.addListener('appUrlOpen', ({ url }) => {
      handleOpenUrl(url)
    }).then((handle) => {
      if (cancelled) handle.remove()
      else urlListener = handle
    })

    return () => {
      cancelled = true
      backListener?.remove()
      urlListener?.remove()
    }
  }, [])

  return (
    <div className="min-h-dvh bg-ink-950">
      <header className="no-print sticky top-0 z-30 border-b border-ink-800 bg-ink-900 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
          <button
            type="button"
            onClick={() => go('convert')}
            aria-label={t('appName')}
            className="flex min-h-[44px] items-center gap-2 text-start"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sole-500 text-[var(--color-sole-on-accent)] shadow-xs">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 3c2.5 0 4 2 4 5 0 2.5-.5 4-1 5.5-.4 1.2-.6 2-.6 3 0 2 1 2.5 2 2.5h3c1 0 1.6-.6 1.6-2V6h2v11c0 2.4-1.6 4-3.8 4H9c-2.8 0-4-1.8-4-4 0-1.6.4-2.7 1-4C6.8 11.4 7 10 7 8.5 7 5.5 5.5 3 3 3v2h4Z" />
              </svg>
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-base font-bold tracking-tight text-ink-100">
                {t('appName')}
              </span>
              <span
                aria-hidden="true"
                className="block truncate text-[10px] font-semibold uppercase tracking-widest text-sole-400"
              >
                {t('appTagline')}
              </span>
            </span>
          </button>

          <div className="ms-auto flex items-center gap-2">
            <span className="hidden sm:inline-flex">
              <Badge tone="neutral" className="max-w-[10rem] truncate">
                {chartBrandLabel(chart.brand, t)}
              </Badge>
            </span>
            {tier === 'free' && (
              <button
                type="button"
                onClick={() => go('subscription')}
                className="inline-flex min-h-[44px] items-center rounded-full"
                title={t('manageSubscriptionTitle')}
              >
                <Badge tone="warn">{t('freePlanBadge')}</Badge>
              </button>
            )}
            <button
              type="button"
              onClick={() => go('help')}
              aria-label={t('navHelp')}
              data-testid="nav-mobile-help"
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border text-xs font-bold md:hidden ${
                route === 'help'
                  ? 'border-sole-500 bg-sole-500/15 text-sole-400'
                  : 'border-ink-700 bg-ink-850 text-ink-300'
              }`}
            >
              ?
            </button>
            {user && (
              <button
                type="button"
                onClick={() => go('account')}
                className="hidden min-h-[44px] items-center sm:inline-flex"
              >
                <Badge tone="neutral" className="max-w-[11rem]">
                  <span className="min-w-0 truncate">{user.email ?? user.displayName}</span>
                </Badge>
              </button>
            )}

            <nav className="hidden items-center gap-1 md:flex" aria-label={t('mainNavigation')}>
              {TABS.map((tab) => {
                const active =
                  route === tab.route ||
                  (tab.route === 'account' && (route === 'auth' || route === 'subscription'))
                return (
                  <button
                    key={tab.route}
                    type="button"
                    onClick={() => go(tab.route)}
                    aria-current={active ? 'page' : undefined}
                    data-testid={`nav-${tab.route}`}
                    className={`inline-flex min-h-[44px] items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      active ? 'bg-ink-800 text-ink-100' : 'text-ink-400 hover:text-ink-200'
                    }`}
                  >
                    {t(tab.labelKey)}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-12">
        <h1 className="sr-only">{t('appSrHeading')}</h1>
        <span className="sr-only">{t(PAGE_TITLE_KEYS[route])}</span>

        {legalDoc ? (
          <LegalModal
            doc={legalDoc}
            isFoss={flavor === 'foss'}
            supportEmail={supportEmail}
            onClose={() => setLegalDoc(null)}
          />
        ) : null}

        <div className={legalDoc ? 'hidden' : undefined}>
          {route === 'convert' && <ConvertPage />}
          {route === 'measure' && <MeasurePage onNavigate={go} />}
          {route === 'charts' && <ChartsPage onNavigate={go} />}
          {route === 'matrix' && <MatrixPage onNavigate={go} />}
          {route === 'people' && <PeoplePage onNavigate={go} />}
          {route === 'help' && <HelpPage />}
          {route === 'account' && <AccountPage onNavigate={go} onOpenLegal={setLegalDoc} />}
          {route === 'auth' && (
            <AuthPage
              onNavigate={go}
              onContinueOffline={() => (canGoBack ? goBack() : go('convert'))}
            />
          )}
          {route === 'subscription' && (
            <SubscriptionPage onNavigate={go} onOpenLegal={setLegalDoc} />
          )}
        </div>
      </main>

      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-ink-800 bg-ink-900 pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label={t('mobileNavigation')}
      >
        <div className="grid grid-cols-5">
          {TABS.filter((tab) => (MOBILE_TABS as readonly string[]).includes(tab.route)).map(
            (tab) => {
              const active =
                route === tab.route ||
                (tab.route === 'account' && (route === 'auth' || route === 'subscription'))
              return (
                <button
                  key={tab.route}
                  type="button"
                  onClick={() => go(tab.route)}
                  aria-current={active ? 'page' : undefined}
                  data-testid={`nav-mobile-${tab.route}`}
                  className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[10px] font-semibold transition-colors sm:text-[11px] ${
                    active ? 'text-sole-400' : 'text-ink-400'
                  }`}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d={tab.icon} />
                  </svg>
                  <span className="max-w-full truncate">{t(tab.labelKey)}</span>
                </button>
              )
            },
          )}
        </div>
      </nav>
    </div>
  )
}
