import { useCallback, useEffect, useState } from 'react'

export type Route =
  | 'convert'
  | 'measure'
  | 'charts'
  | 'matrix'
  | 'people'
  | 'account'
  | 'auth'
  | 'subscription'
  | 'help'

const ROUTES: Route[] = [
  'convert',
  'measure',
  'charts',
  'matrix',
  'people',
  'account',
  'auth',
  'subscription',
  'help',
]

function parse(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').split('?')[0]
  return (ROUTES as string[]).includes(clean) ? (clean as Route) : 'convert'
}

export function useHashRoute(): {
  route: Route
  navigate: (route: Route) => void
  canGoBack: boolean
  goBack: () => void
} {
  const [history, setHistory] = useState<Route[]>(() => [
    parse(typeof window === 'undefined' ? '' : window.location.hash),
  ])

  const route = history[history.length - 1] ?? 'convert'

  useEffect(() => {
    const target = `#/${route}`
    if (typeof window !== 'undefined' && window.location.hash !== target) {
      window.location.hash = target
    }
  }, [route])

  useEffect(() => {
    const onChange = () => {
      const next = parse(window.location.hash)
      setHistory((current) =>
        current[current.length - 1] === next ? current : [...current, next],
      )
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: Route) => {
    setHistory((current) => (current[current.length - 1] === next ? current : [...current, next]))
  }, [])

  const goBack = useCallback(() => {
    setHistory((current) => (current.length <= 1 ? current : current.slice(0, -1)))
  }, [])

  return { route, navigate, canGoBack: history.length > 1, goBack }
}
