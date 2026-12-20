'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { IBADAN_ROUTE } from './site-routes'
import './route-turn.css'

type Options = { replace?: boolean; scroll?: boolean }
type Navigation = (href: string, options?: Options) => boolean
type Pending = {
  target: string
  transition?: ViewTransition
  releaseCapture: () => void
  navigate: () => void
  watchdog?: number
  cancelled?: boolean
}

const TurnContext = createContext<Navigation>(() => false)
export const useTurnNavigation = () => useContext(TurnContext)

const NETWORK_BUDGET_MS = 1100
const isPortfolioPath = (path: string) =>
  path === '/' ||
  path === '/gallery' ||
  path === IBADAN_ROUTE ||
  /^\/(portfolio|playground)(\/[a-z0-9-]+)?$/.test(path)

export default function RouteTurn({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const live = useRef<Pending | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const focusTarget = useRef<string | null>(null)

  const finish = useCallback((pending: Pending, skip = false) => {
    if (live.current !== pending) return
    pending.releaseCapture()
    window.clearTimeout(pending.watchdog)
    if (skip) pending.transition?.skipTransition()
    live.current = null
    delete document.documentElement.dataset.rayTurn
    if (frame.current) frame.current.inert = false
  }, [])

  const focusArrival = useCallback((route: string) => {
    if (focusTarget.current !== route || live.current) return
    focusTarget.current = null
    const main = document.querySelector<HTMLElement>('main')
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
      main.focus({ preventScroll: true })
    }
  }, [])

  const begin = useCallback<Navigation>(
    (destination, options) => {
      if (!destination.startsWith('/') || destination.startsWith('//')) return false
      const target = new URL(destination, location.origin)
      if (
        !document.startViewTransition ||
        target.origin !== location.origin ||
        target.hash ||
        target.pathname === pathname ||
        !isPortfolioPath(pathname) ||
        !isPortfolioPath(target.pathname) ||
        document.documentElement.hasAttribute('data-ray-intro') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return false
      if (live.current) return true

      const route = target.pathname + target.search
      const scroll = options?.scroll
      let releaseCapture = () => {}
      const committed = new Promise<void>((resolve) => {
        releaseCapture = resolve
      })
      let navigationStarted = false
      const pending: Pending = {
        target: target.pathname,
        releaseCapture,
        navigate: () => {
          if (pending.cancelled || navigationStarted) return
          navigationStarted = true
          if (options?.replace) router.replace(route, { scroll })
          else router.push(route, { scroll })
        },
      }
      live.current = pending
      document.documentElement.dataset.rayTurn = target.pathname === '/' ? 'return' : 'forward'
      focusTarget.current = pending.target
      pending.transition = document.startViewTransition(() => {
        // The browser captured the real previous page. Keep it in place until
        // Next commits the destination, then let the browser capture that too.
        if (pending.cancelled) return
        if (live.current === pending && frame.current) frame.current.inert = true
        pending.navigate()
        return committed
      })
      // A delayed fetch should never make the old page feel frozen indefinitely.
      pending.watchdog = window.setTimeout(() => {
        finish(pending, true)
        pending.navigate()
        focusArrival(location.pathname)
      }, NETWORK_BUDGET_MS)
      void pending.transition.ready.catch(() => {})
      void pending.transition.finished
        .catch(() => {})
        .then(() => {
          finish(pending)
          focusArrival(location.pathname)
        })
      return true
    },
    [pathname, router, finish, focusArrival],
  )

  useLayoutEffect(() => {
    const pending = live.current
    if (pending?.target === pathname) {
      window.clearTimeout(pending.watchdog)
      pending.releaseCapture()
    }
    focusArrival(pathname)
  }, [pathname, focusArrival])

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => {
      const pending = live.current
      if (pending) {
        finish(pending, true)
        pending.navigate()
        focusArrival(location.pathname)
      }
    }
    const back = () => {
      focusTarget.current = null
      if (live.current) live.current.cancelled = true
      skip()
    }
    const preference = () => {
      if (reduced.matches) skip()
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && live.current) {
        event.preventDefault()
        skip()
      }
    }
    window.addEventListener('popstate', back)
    window.addEventListener('keydown', key)
    reduced.addEventListener('change', preference)
    return () => {
      window.removeEventListener('popstate', back)
      window.removeEventListener('keydown', key)
      reduced.removeEventListener('change', preference)
      if (live.current) live.current.cancelled = true
      skip()
    }
  }, [finish, focusArrival])

  return (
    <TurnContext.Provider value={begin}>
      <div ref={frame}>{children}</div>
    </TurnContext.Provider>
  )
}
