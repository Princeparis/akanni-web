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
import { BrandMark, BrandWordmark } from './Brand'
import { INTRO_ATTRIBUTE, INTRO_RELEASE_WATCHDOG_MS, INTRO_STORAGE_KEY } from './intro-bootstrap'
import './intro.css'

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
    const deadline = window.setTimeout(
      () => finish(document.activeElement === skip.current),
      INTRO_RELEASE_WATCHDOG_MS,
    )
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
      <div className="ray-contact-scene" aria-hidden="true">
        <div className="ray-contact-stock" />
        <div className="ray-contact-portrait">
          <div className="ray-contact-negative" />
          <div className="ray-contact-positive" />
        </div>
        <div className="ray-contact-prints">
          <div className="ray-contact-print">
            <div className="ray-contact-frame ray-contact-fx" />
            <span>01 / FXAPP</span>
          </div>
          <div className="ray-contact-print">
            <div className="ray-contact-frame ray-contact-pulsate" />
            <span>02 / PULSATE</span>
          </div>
        </div>
        <div className="ray-contact-lockup">
          <div className="ray-contact-credit">
            <span>YUSUFF RIDWAN</span>
            <em>Creative engineer</em>
          </div>
          <div className="ray-contact-type">
            <BrandWordmark className="ray-contact-echo" />
            <BrandWordmark className="ray-contact-wordmark" />
          </div>
          <div className="ray-contact-note">
            <span>DESIGN / CODE / IMAGE</span>
            <span>NG ↗ WORLDWIDE</span>
          </div>
        </div>
        <div className="ray-contact-id">
          <BrandMark className="ray-intro-mark" />
          <span>
            RAYAB
            <br /> SELECTED WORK
          </span>
        </div>
      </div>
      <button ref={skip} type="button" className="ray-intro-skip" onClick={() => finish(true)}>
        Skip intro <span aria-hidden="true">↗</span>
      </button>
      <span className="ray-contact-handoff" aria-hidden="true" onAnimationStart={reveal} />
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
  const reveal = useCallback(() => {
    const root = document.documentElement
    if (root.getAttribute(INTRO_ATTRIBUTE) !== 'playing') return
    root.setAttribute(INTRO_ATTRIBUTE, 'revealing')
    setRevealing(true)
  }, [])
  const checked = useRef(false)
  const moveFocus = useRef(false)
  const active = introPath === pathname

  useLayoutEffect(() => {
    if (checked.current) return
    checked.current = true
    const root = document.documentElement
    // If hydration arrived after the first-paint budget, don't pop a loader
    // over content the visitor can already see.
    if (root.getAttribute(INTRO_ATTRIBUTE) !== 'primed') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.removeAttribute(INTRO_ATTRIBUTE)
      return
    }
    root.setAttribute(INTRO_ATTRIBUTE, 'playing')
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true')
    } catch {
      // The document guard prevents replays when storage is unavailable.
    }
    setIntroPath(pathname)
  }, [pathname])

  const finish = useCallback((focus = false) => {
    document.documentElement.removeAttribute(INTRO_ATTRIBUTE)
    moveFocus.current = focus
    setIntroPath(null)
  }, [])

  useLayoutEffect(() => {
    if (active) {
      lenis?.stop()
      return () => {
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

  useLayoutEffect(() => {
    if (introPath && introPath !== pathname) finish()
  }, [finish, introPath, pathname])

  return (
    <IntroContext.Provider value={!active || revealing}>
      {active && <BrandLoader finish={finish} reveal={reveal} />}
      <div className="site-content" inert={active} aria-hidden={active ? true : undefined}>
        {children}
      </div>
    </IntroContext.Provider>
  )
}
