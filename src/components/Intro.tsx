'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import { useLenis } from 'lenis/react'
import { BrandMark } from './Brand'
import { isStandaloneExperience } from './site-routes'
import './intro.css'

const STORAGE_KEY = 'akanni-intro-seen'
const IntroContext = createContext(true)
export const useIntroReady = () => useContext(IntroContext)

function BrandLoader({
  finish,
  reveal,
}: {
  finish: (moveFocus?: boolean) => void
  reveal: () => void
}) {
  const skip = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const onPreference = () => {
      if (media.matches) finish(document.activeElement === skip.current)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        finish(true)
      } else if (event.key === 'Tab') {
        event.preventDefault()
        skip.current?.focus()
      }
    }
    media.addEventListener('change', onPreference)
    window.addEventListener('keydown', onKey)
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body)
      skip.current?.focus()
    onPreference()
    // The sequence must never leave the page blocked if CSS animations don't complete.
    const deadline = window.setTimeout(() => finish(document.activeElement === skip.current), 1450)
    return () => {
      clearTimeout(deadline)
      media.removeEventListener('change', onPreference)
      window.removeEventListener('keydown', onKey)
    }
  }, [finish])

  return (
    <div
      className="brand-intro ray-intro"
      data-testid="brand-intro"
      aria-label="Rayab introduction"
      role="dialog"
      aria-modal="true"
    >
      <div className="ray-intro-panel ray-intro-panel-a" onAnimationStart={reveal} />
      <div className="ray-intro-panel ray-intro-panel-b" />
      <div className="ray-intro-art" aria-hidden="true">
        <div className="ray-intro-plane" />
        <div className="ray-intro-axis" />
        <div className="ray-intro-plate">
          <i />
          <i />
          <i />
          <i />
          <BrandMark className="ray-intro-echo" />
          <BrandMark className="ray-intro-mark" />
        </div>
      </div>
      <div className="ray-intro-chrome">
        <div className="ray-intro-top">
          <div className="ray-intro-index" aria-hidden="true">
            <span className="ray-intro-pip" />
            <span>RAYAB</span>
            <span className="ray-intro-slash">/</span>
            <span>PORTFOLIO</span>
          </div>
          <button ref={skip} type="button" className="ray-intro-skip" onClick={() => finish(true)}>
            Skip intro <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="ray-intro-bottom" aria-hidden="true">
          <div>
            <span>YUSUFF RIDWAN AKANNI</span>
            <small>STRATEGY · CRAFT · SOFTWARE</small>
          </div>
          <div>
            <span>NG ↗ WORLDWIDE</span>
            <small>INDEPENDENT BY DESIGN</small>
          </div>
        </div>
      </div>
      <span
        className="ray-intro-clock"
        aria-hidden="true"
        onAnimationEnd={(event) => {
          if (event.animationName === 'ray-intro-clock')
            finish(document.activeElement === skip.current)
        }}
      />
    </div>
  )
}

export default function Intro({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const lenis = useLenis()
  const [introPath, setIntroPath] = useState<string | null>(null)
  const [revealing, setRevealing] = useState(false)
  const reveal = useCallback(() => setRevealing(true), [])
  const checked = useRef(false)
  const moveFocus = useRef(false)
  const active = introPath === pathname

  useLayoutEffect(() => {
    if (checked.current) return
    checked.current = true
    if (
      isStandaloneExperience(pathname) ||
      location.hash ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return
      sessionStorage.setItem(STORAGE_KEY, 'true')
    } catch {
      // Storage is optional. The document guard still prevents a replay on route changes.
    }
    setIntroPath(pathname)
  }, [pathname])

  const finish = useCallback((focus = false) => {
    moveFocus.current = focus
    setIntroPath(null)
  }, [])

  useLayoutEffect(() => {
    if (active) {
      const root = document.documentElement
      const previousOverflow = root.style.overflow
      root.style.overflow = 'hidden'
      lenis?.stop()
      return () => {
        root.style.overflow = previousOverflow
        lenis?.start()
      }
    }
    if (moveFocus.current) {
      moveFocus.current = false
      const main = document.getElementById('main')
      if (main) {
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
        main.focus({ preventScroll: true })
      }
    }
  }, [active, lenis])

  return (
    <IntroContext.Provider value={!active || revealing}>
      {active && <BrandLoader finish={finish} reveal={reveal} />}
      <div className="site-content" inert={active} aria-hidden={active ? true : undefined}>
        {children}
      </div>
    </IntroContext.Provider>
  )
}
