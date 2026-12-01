import { useEffect } from 'react'
import { useHashRoute, type Route } from '@/lib/router'
import { App as CapacitorApp } from '@capacitor/app'
import { useConvert } from '@/state/ConvertContext'
import { useAuth } from '@/auth/AuthContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { ConvertPage } from '@/pages/Convert'
import { MeasurePage } from '@/pages/Measure'
import { ChartsPage } from '@/pages/Charts'
import { MatrixPage } from '@/pages/Matrix'
import { PeoplePage } from '@/pages/People'
import { AccountPage } from '@/pages/Account'
import { HelpPage } from '@/pages/Help'
import { Badge } from '@/components/ui'

const TABS: { route: Route; label: string; icon: string }[] = [
  {
    route: 'convert',
    label: 'Convert',
    icon: 'M4 7h7v7H4V7Zm9 0h7v7h-7V7ZM4 16h7v4H4v-4Zm9 0h7v4h-7v-4Z',
  },
  {
    route: 'measure',
    label: 'Measure',
    icon: 'M4 6h4l2-2h4l2 2h4v13H4V6Zm8 3.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  },
  {
    route: 'charts',
    label: 'Charts',
    icon: 'M4 19h16v2H4v-2Zm2-6h3v4H6v-4Zm5-6h3v10h-3V7Zm5 3h3v7h-3v-7Z',
  },
  {
    route: 'matrix',
    label: 'Compare',
    icon: 'M4 4h7v7H4V4Zm9 0h7v4h-7V4ZM4 13h7v7H4v-7Zm9 6h7v4h-7v-4Z',
  },
  {
    route: 'people',
    label: 'People',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3 0-6 1.5-6 4.5 0 1 .8 1.4 1.9 1.1l1.1-.8 1.1.8c1.1.3 1.9-.1 1.9-1.1 0-3-3-4.5-6-4.5Z',
  },
  {
    route: 'help',
    label: 'Help',
    icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm1.8-6.6-.9.9c-.7.7-1.1 1.3-1.1 2.7h-2v-.5c0-.9.4-1.7 1.1-2.4l1.2-1.3c.4-.3.6-.8.6-1.2 0-1-.8-1.7-1.7-1.7-.9 0-1.7.7-1.7 1.7H8c0-2 1.6-3.6 3.6-3.6s3.6 1.6 3.6 3.6c0 .8-.3 1.5-.8 2.1l-.6.7Z',
  },
  {
    route: 'account',
    label: 'Account',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5Z',
  },
]

const MOBILE_TABS: readonly Route[] = ['convert', 'measure', 'charts', 'people', 'account']

/** The name of every screen, for screen readers. */
const PAGE_TITLES: Record<Route, string> = {
  convert: 'Convert a size',
  measure: 'Measure a foot',
  charts: 'Size charts',
  matrix: 'Compare the brands',
  people: 'The people',
  account: 'Account',
  help: 'Help',
}

export default function App() {
  const { route, navigate, canGoBack, goBack } = useHashRoute()
  const { chart } = useConvert()
  const { user } = useAuth()
  const { tier } = useEntitlements()

  // Android's back button walks back through the app before it leaves the
  // app, which is what a person expects of a back button.
  useEffect(() => {
    let listener: { remove: () => void } | undefined
    let cancelled = false

    void CapacitorApp.addListener('backButton', () => {
      if (canGoBack) {
        goBack()
        return
      }
      void CapacitorApp.exitApp()
    }).then((handle) => {
      if (cancelled) handle.remove()
      else listener = handle
    })

    return () => {
      cancelled = true
      listener?.remove()
    }
  }, [canGoBack, goBack])

  return (
    <div className="min-h-dvh bg-ink-950">
      <header className="no-print sticky top-0 z-30 border-b border-ink-800 bg-ink-900/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => navigate('convert')}
            className="flex items-center gap-2 text-left"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-sole-500 text-[#fffdf9] shadow-xs">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 3c2.5 0 4 2 4 5 0 2.5-.5 4-1 5.5-.4 1.2-.6 2-.6 3 0 2 1 2.5 2 2.5h3c1 0 1.6-.6 1.6-2V6h2v11c0 2.4-1.6 4-3.8 4H9c-2.8 0-4-1.8-4-4 0-1.6.4-2.7 1-4C6.8 11.4 7 10 7 8.5 7 5.5 5.5 3 3 3v2h4Z" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-base font-bold tracking-tight text-ink-100">
                Footprint
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-sole-400">
                Brannock Ledger
              </span>
            </span>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <Badge tone="neutral" className="hidden sm:inline-flex">
              {chart.brand}
            </Badge>
            {tier === 'free' && <Badge tone="warn">Free preview</Badge>}
            <button
              type="button"
              onClick={() => navigate('help')}
              aria-label="Help"
              data-testid="nav-mobile-help"
              className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-bold md:hidden ${
                route === 'help'
                  ? 'border-sole-500 bg-sole-500/15 text-sole-400'
                  : 'border-ink-700 bg-ink-850 text-ink-400'
              }`}
            >
              ?
            </button>
            {user && (
              <Badge tone="neutral" className="hidden max-w-[11rem] sm:inline-flex">
                <span className="min-w-0 truncate">{user.email}</span>
              </Badge>
            )}

            <nav className="hidden items-center gap-1 md:flex">
              {TABS.map((tab) => (
                <button
                  key={tab.route}
                  type="button"
                  onClick={() => navigate(tab.route)}
                  aria-current={route === tab.route ? 'page' : undefined}
                  data-testid={`nav-${tab.route}`}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    route === tab.route
                      ? 'bg-ink-800 text-ink-100'
                      : 'text-ink-400 hover:text-ink-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 md:pb-12">
        {route === 'convert' && <ConvertPage />}
        {route === 'measure' && <MeasurePage onNavigate={(r) => navigate(r)} />}
        {route === 'charts' && <ChartsPage onNavigate={(r) => navigate(r)} />}
        {route === 'matrix' && <MatrixPage />}
        {route === 'people' && <PeoplePage />}
        {route === 'help' && <HelpPage />}
        {route === 'account' && <AccountPage onNavigate={(r) => navigate(r)} />}
      </main>

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-ink-800 bg-ink-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="grid grid-cols-5">
          {TABS.filter((tab) => (MOBILE_TABS as readonly string[]).includes(tab.route)).map((tab) => {
            const active = route === tab.route
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => navigate(tab.route)}
                aria-current={active ? 'page' : undefined}
                data-testid={`nav-mobile-${tab.route}`}
                className={`flex flex-col items-center gap-0.5 px-1 py-2.5 text-[11px] font-semibold transition-colors ${
                  active ? 'text-sole-400' : 'text-ink-400'
                }`}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            )
          })}
        </div>
      </nav>

      <h1 className="sr-only">Footprint, a shoe size converter</h1>
      <span className="sr-only">{PAGE_TITLES[route]}</span>
    </div>
  )
}
