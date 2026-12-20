'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { projects } from '@/data/projects'
import { BrandMark } from './Brand'
import { IBADAN_ROUTE } from './site-routes'
import './route-splice.css'

type Options = { replace?: boolean; scroll?: boolean }
type Navigation = (href: string, options?: Options) => boolean
type Film = { from: string; to: string; phase: 'close' | 'hold' | 'open'; ticket: number }
type Pending = {
  origin: string
  target: string
  ticket: number
  push: () => void
  delivered: boolean
  timers: number[]
  focus: HTMLElement | null
  watchdog?: number
}
const SpliceContext = createContext<Navigation>(() => false)
export const useSpliceNavigation = () => useContext(SpliceContext)

const CLOSE_MS = 305
const MIN_FRAME_MS = 400
const OPEN_MS = 530
const NETWORK_BUDGET_MS = 1650

const routeName = (path: string) => {
  if (path === '/')
    return {
      name: 'Rayab',
      kind: 'Home',
      index: '01',
      image: '/images/hero-poster.jpg',
      accent: '#d9fe62',
    }
  if (path === '/portfolio')
    return {
      name: 'Selected work',
      kind: 'Portfolio',
      index: '02',
      image: '/stories/Story-fxapp.webp',
      accent: '#d9fe62',
    }
  if (path === '/gallery')
    return {
      name: 'Visual diary',
      kind: 'Gallery',
      index: '03',
      image: '/assets/generated/nocturne.webp',
      accent: '#d9fe62',
    }
  if (path === '/playground')
    return {
      name: 'Playground',
      kind: 'Experiments',
      index: '04',
      image: '/assets/playground/matter-preview.webp',
      accent: '#d9fe62',
    }
  const slug = path.split('/').at(-1) || 'rayab'
  const project = path.startsWith('/portfolio/')
    ? projects.find((item) => item.slug === slug)
    : undefined
  return {
    name: project?.name || slug.replace(/-/g, ' '),
    kind: project?.discipline || 'Experiment',
    index: project ? String(projects.indexOf(project) + 1).padStart(2, '0') : '04',
    image: project?.image,
    accent: project?.color || '#d9fe62',
  }
}
const isPortfolioPath = (path: string) =>
  path === '/' || path === '/gallery' || /^\/(portfolio|playground)(\/[a-z0-9-]+)?$/.test(path)

function Frame({ film }: { film: Film }) {
  const out = routeName(film.from)
  const into = routeName(film.to)
  return (
    <div
      className="ray-splice"
      data-ray-splice={film.phase}
      data-testid="ray-splice"
      aria-hidden="true"
    >
      <div className="ray-splice-gate" />
      <div className="ray-splice-stock" style={{ '--splice-tint': into.accent } as CSSProperties}>
        <div className="ray-splice-perf ray-splice-perf-top" />
        <div className="ray-splice-stock-id">
          <BrandMark />
          <span>Rayab / Motion index</span>
        </div>
        <div className="ray-splice-composition">
          <div className="ray-splice-card ray-splice-card-out">
            <div
              className="ray-splice-card-window"
              style={out.image ? { backgroundImage: `url("${out.image}")` } : undefined}
            >
              <span>{out.index}</span>
            </div>
            <div>
              <span>OUT / {out.kind}</span>
              <span>{out.name}</span>
            </div>
          </div>
          <div className="ray-splice-card ray-splice-card-in">
            <div
              className="ray-splice-card-window"
              style={into.image ? { backgroundImage: `url("${into.image}")` } : undefined}
            >
              <span>{into.index}</span>
            </div>
            <div>
              <span>IN / {into.kind}</span>
              <span>{into.name}</span>
            </div>
          </div>
          <div className="ray-splice-seam" />
        </div>
        <div className="ray-splice-destination">
          <span>Developing frame / {into.index}</span>
          <strong>{into.name}</strong>
        </div>
        <div className="ray-splice-perf ray-splice-perf-bottom" />
      </div>
    </div>
  )
}

export default function RouteSplice({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [film, setFilm] = useState<Film | null>(null)
  const live = useRef<Pending | null>(null)
  const nextTicket = useRef(0)
  const arrival = useRef<number | null>(null)
  const restore = useRef<HTMLElement | null>(null)

  const stop = useCallback((pending?: Pending, restoreFocus = false) => {
    if (!pending || live.current !== pending) return
    for (const id of pending.timers) window.clearTimeout(id)
    live.current = null
    setFilm(null)
    if (restoreFocus && !pending.delivered) restore.current = pending.focus
  }, [])

  const begin = useCallback<Navigation>(
    (destination, options) => {
      if (!destination.startsWith('/') || destination.startsWith('//')) return false
      const target = new URL(destination, location.origin)
      if (
        target.origin !== location.origin ||
        target.hash ||
        target.pathname === pathname ||
        pathname === IBADAN_ROUTE ||
        target.pathname === IBADAN_ROUTE ||
        !isPortfolioPath(pathname) ||
        !isPortfolioPath(target.pathname) ||
        document.documentElement.hasAttribute('data-ray-intro') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return false
      if (live.current) return true
      const route = target.pathname + target.search
      const ticket = ++nextTicket.current
      const scroll = options?.scroll
      const pending: Pending = {
        origin: pathname,
        target: target.pathname,
        ticket,
        delivered: false,
        timers: [],
        focus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
        push: () => {
          if (pending.delivered) return
          pending.delivered = true
          if (options?.replace) router.replace(route, { scroll })
          else router.push(route, { scroll })
        },
      }
      live.current = pending
      setFilm({ from: pathname, to: pending.target, phase: 'close', ticket })
      pending.timers.push(
        window.setTimeout(() => {
          if (live.current !== pending) return
          setFilm((frame) => (frame?.ticket === ticket ? { ...frame, phase: 'hold' } : frame))
          pending.push()
        }, CLOSE_MS),
      )
      pending.watchdog = window.setTimeout(() => stop(pending), CLOSE_MS + NETWORK_BUDGET_MS)
      pending.timers.push(pending.watchdog)
      return true
    },
    [pathname, router, stop],
  )

  useLayoutEffect(() => {
    const pending = live.current
    if (!pending || pathname === pending.origin) return
    if (pathname !== pending.target) {
      stop(pending)
      return
    }
    if (pending.watchdog !== undefined) window.clearTimeout(pending.watchdog)
    // Reveal the new route only after React has committed it and Next has run
    // its scroll restoration. Two frames also preserve the registration pose.
    let second = 0
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        if (live.current !== pending) return
        pending.timers.push(
          window.setTimeout(() => {
            if (live.current !== pending) return
            setFilm((frame) =>
              frame?.ticket === pending.ticket ? { ...frame, phase: 'open' } : frame,
            )
            arrival.current = pending.ticket
            pending.timers.push(window.setTimeout(() => stop(pending), OPEN_MS))
          }, MIN_FRAME_MS - CLOSE_MS),
        )
      })
    })
    return () => {
      window.cancelAnimationFrame(first)
      window.cancelAnimationFrame(second)
    }
  }, [pathname, stop])

  useLayoutEffect(() => {
    if (film) return
    const previous = restore.current
    restore.current = null
    if (arrival.current === null) {
      if (previous?.isConnected) previous.focus({ preventScroll: true })
      return
    }
    arrival.current = null
    const main = document.querySelector<HTMLElement>('main')
    if (main) {
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
      main.focus({ preventScroll: true })
    }
  }, [film])

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const skip = () => {
      const pending = live.current
      if (!pending) return
      pending.push()
      stop(pending)
    }
    const back = () => stop(live.current || undefined, true)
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
      live.current?.timers.forEach(window.clearTimeout)
      live.current = null
    }
  }, [stop])

  return (
    <SpliceContext.Provider value={begin}>
      <div className="ray-splice-content" inert={Boolean(film)} aria-busy={film ? true : undefined}>
        {children}
      </div>
      {film && <Frame film={film} />}
    </SpliceContext.Provider>
  )
}
