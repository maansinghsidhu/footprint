import { useCallback, useEffect, useState } from 'react'

export type Route = 'convert' | 'measure' | 'charts' | 'matrix' | 'people' | 'account' | 'help'

const ROUTES: Route[] = ['convert', 'measure', 'charts', 'matrix', 'people', 'account', 'help']

function parse(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').split('?')[0]
  return (ROUTES as string[]).includes(clean) ? (clean as Route) : 'convert'
}

/**
 * The hash router.
 *
 * It keeps the places the person has been, because Android's back button
 * has to walk back through the app before it leaves the app. The browser's
 * own back button does the same thing on its own.
 */
export function useHashRoute(): {
  route: Route
  navigate: (route: Route) => void
  /** Whether there is somewhere to go back to. */
  canGoBack: boolean
  /** Go back one screen. */
  goBack: () => void
} {
  const [route, setRoute] = useState<Route>(() =>
    parse(typeof window === 'undefined' ? '' : window.location.hash),
  )
  const [history, setHistory] = useState<Route[]>([])

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback(
    (next: Route) => {
      setHistory((current) => (current[current.length - 1] === next ? current : [...current, next]))
      window.location.hash = `#/${next}`
      setRoute(next)
    },
    [],
  )

  const goBack = useCallback(() => {
    setHistory((current) => {
      if (current.length === 0) return current
      const previous = current[current.length - 2] ?? 'convert'
      window.location.hash = `#/${previous}`
      setRoute(previous)
      return current.slice(0, -1)
    })
  }, [])

  return { route, navigate, canGoBack: history.length > 0, goBack }
}
