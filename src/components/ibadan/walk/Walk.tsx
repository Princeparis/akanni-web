'use client'

import { useEffect, useRef, useState } from 'react'
import RayLink from '@/components/RayLink'
import { BrandMark } from '@/components/Brand'
import type { mountWalk } from './world'
import './walk.css'

type World = ReturnType<typeof mountWalk>
const phases = [
  [
    '01 / THE STREET',
    'Start where the city starts.',
    'Scroll to climb toward Mapo Hall. Stop anywhere, or switch to Explore and take the street at your own pace.',
  ],
  [
    '02 / THE CLIMB',
    'Look up from the steps.',
    'The hall commands the hill because the stairs put you below it. Keep scrolling, or go back down the way you came.',
  ],
  [
    '03 / THE LANDING',
    'Step into the shade.',
    'Leave the route and walk along the veranda. An indigo cloth waits at the side landing.',
  ],
  [
    '04 / THE VIEW OUT',
    'The city beyond the hall.',
    'Turn back. From here the rooftops bring the scale of Ibadan back into view.',
  ],
] as const
function phase(n: number) {
  return n < 0.27 ? 0 : n < 0.66 ? 1 : n < 0.91 ? 2 : 3
}

export default function Walk({ returnToTimeline = false }: { returnToTimeline?: boolean }) {
  const route = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const infoRef = useRef<HTMLDialogElement>(null)
  const world = useRef<World | null>(null)
  const move = useRef<{
    x: number
    y: number
    lx: number
    ly: number
    id: number
    moved: boolean
  } | null>(null)
  const desired = useRef(0)
  const [graphics, setGraphics] = useState<'loading' | 'live' | 'still'>('loading')
  const [field, setField] = useState(0)
  const [percent, setPercent] = useState(0)
  const [explore, setExplore] = useState(false)
  const [quality, setQuality] = useState(false)
  const [touch, setTouch] = useState(false)
  const [clothOpen, setClothOpen] = useState(false)
  const [nearby, setNearby] = useState(false)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const ptr = matchMedia('(pointer: coarse)')
    setTouch(ptr.matches)
    const change = () => setTouch(ptr.matches)
    ptr.addEventListener('change', change)
    return () => ptr.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    let active = true,
      raf = 0
    const sync = () => {
      raf = 0
      const node = route.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const range = Math.max(1, node.offsetHeight - window.innerHeight)
      const n = Math.max(0, Math.min(1, -rect.top / range))
      desired.current = n
      world.current?.scroll(n)
      setField(phase(n))
      setPercent(Math.round(n * 100))
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(sync)
    }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
    setGraphics('loading')
    import('./world')
      .then(({ mountWalk }) => {
        if (!active || !host.current) return
        const w = mountWalk(
          host.current,
          () => {
            if (active) {
              w.destroy()
              world.current = null
              setGraphics('still')
              setExplore(false)
            }
          },
          (value) => {
            if (active) setNearby(value)
          },
        )
        world.current = w
        w.scroll(desired.current)
        setGraphics('live')
      })
      .catch(() => {
        if (active) {
          setGraphics('still')
          host.current?.replaceChildren()
        }
      })
    const blur = () => world.current?.stop()
    window.addEventListener('blur', blur)
    return () => {
      active = false
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      window.removeEventListener('blur', blur)
      cancelAnimationFrame(raf)
      world.current?.destroy()
      world.current = null
    }
  }, [version])
  function begin() {
    if (!world.current) return
    world.current.begin()
    setExplore(true)
    surface.current?.focus({ preventScroll: true })
  }
  function follow() {
    const w = world.current,
      node = route.current
    if (!w || !node) return
    const t = w.nearest()
    w.follow(t)
    window.scrollTo({
      top:
        Math.round(node.getBoundingClientRect().top + window.scrollY) +
        t * Math.max(1, node.offsetHeight - window.innerHeight),
      behavior: 'instant',
    })
    setExplore(false)
    toggle.current?.focus({ preventScroll: true })
  }
  function info() {
    world.current?.stop()
    infoRef.current?.showModal()
  }
  const current = phases[field]
  return (
    <main
      id="main"
      className="ib-walk"
      data-mode={graphics}
      data-navigation={explore ? 'explore' : 'guided'}
    >
      <div className="walk-track" ref={route}>
        <section className="walk-stage" aria-label="Mapo Hill movement study">
          <div className="walk-still" aria-hidden="true" />
          <div className="walk-scene" ref={host} />
          <div className="walk-grade" aria-hidden="true" />
          <div
            className="walk-input"
            ref={surface}
            tabIndex={explore ? 0 : -1}
            aria-label="Explore Mapo on foot. Use the arrow keys or W A S D to move. Drag to look. Escape returns to the guided route."
            onKeyDown={(ev) => {
              if (ev.key === 'Escape') {
                ev.preventDefault()
                follow()
              } else if (world.current?.key(ev.key, true)) ev.preventDefault()
            }}
            onKeyUp={(ev) => {
              if (world.current?.key(ev.key, false)) ev.preventDefault()
            }}
            onBlur={() => world.current?.stop()}
            onPointerDown={(ev) => {
              if (!explore || ev.button !== 0) return
              move.current = {
                x: ev.clientX,
                y: ev.clientY,
                lx: ev.clientX,
                ly: ev.clientY,
                id: ev.pointerId,
                moved: false,
              }
              ev.currentTarget.setPointerCapture(ev.pointerId)
            }}
            onPointerMove={(ev) => {
              const p = move.current
              if (!p || p.id !== ev.pointerId) return
              if (Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > 6) p.moved = true
              if (p.moved) world.current?.turn(ev.clientX - p.lx, ev.clientY - p.ly)
              p.lx = ev.clientX
              p.ly = ev.clientY
            }}
            onPointerUp={(ev) => {
              const p = move.current
              move.current = null
              if (p && p.id === ev.pointerId && !p.moved) world.current?.tap(ev.clientX, ev.clientY)
            }}
            onPointerCancel={() => {
              move.current = null
              world.current?.stop()
            }}
          />
          <header className="walk-mast">
            <RayLink href="/" className="walk-brand" aria-label="Rayab home">
              <BrandMark />
              <span>RAYAB</span>
            </RayLink>
            <RayLink href="/ibadan?edition=timeline&chapter=mapo" className="walk-timeline">
              <span aria-hidden="true">← </span>Timeline
            </RayLink>
            <button type="button" onClick={info}>
              About this study ↗
            </button>
          </header>
          {!explore && (
            <div className="walk-copy">
              <span className="walk-label">{current[0]}</span>
              {field === 0 ? (
                <>
                  <h1>
                    Ìbàdàn
                    <br />
                    <span>On foot.</span>
                  </h1>
                  <p>{current[2]}</p>
                </>
              ) : (
                <>
                  <h2>{current[1]}</h2>
                  <p>{current[2]}</p>
                </>
              )}
              {graphics === 'still' && (
                <div className="walk-fallback">
                  <span>Still view · 3D unavailable</span>
                  <button onClick={() => setVersion((v) => v + 1)}>Try 3D</button>
                  <a href="#walk-reading">Read the study</a>
                </div>
              )}
            </div>
          )}
          {explore && (
            <div className="walk-explore-cue" aria-hidden="true">
              Explore mode <span>·</span>{' '}
              {touch
                ? 'Tap the ground to walk. Drag to look.'
                : 'WASD or arrows to walk. Drag to look.'}
            </div>
          )}
          <footer className="walk-controls">
            <div
              className="walk-progress"
              role="progressbar"
              aria-label="Guided route progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              style={{ '--walk-progress': percent + '%' } as React.CSSProperties}
            >
              <i />
              <span>{String(percent).padStart(2, '0')}%</span>
            </div>
            {graphics === 'live' && (
              <button
                type="button"
                className="walk-explore"
                ref={toggle}
                onClick={explore ? follow : begin}
              >
                {explore ? 'Rejoin the route' : 'Explore on foot'}{' '}
                <b aria-hidden="true">{explore ? '↶' : '↗'}</b>
              </button>
            )}
            {graphics === 'live' && (
              <button
                type="button"
                onClick={() => {
                  world.current?.quality(!quality)
                  setQuality(!quality)
                }}
                aria-pressed={quality}
              >
                Light mode
              </button>
            )}
            {graphics === 'live' && explore && nearby && (
              <button
                className="walk-hem"
                type="button"
                onClick={() => {
                  world.current?.inspect(!clothOpen)
                  setClothOpen(!clothOpen)
                }}
                aria-pressed={clothOpen}
              >
                Turn the cloth
              </button>
            )}
          </footer>
        </section>
      </div>
      <section className="walk-reading" id="walk-reading">
        <span>INTERPRETIVE STUDY / MAPO HILL</span>
        <h2>A city seen from both sides.</h2>
        <p>
          This is a movement study, not a survey or a period reconstruction. The hall, stairs and
          roofs share one continuous world. The textile on the side landing is an original study,
          not a copy of a museum object. Its maker references are separate records.
        </p>
        <p>
          <a href="https://www.vam.ac.uk/articles/adire-tied-and-dyed-indigo-textiles/">
            V&amp;A: Ibadan dun and the Mapo pillars
          </a>
          <br />
          <a href="https://africa.si.edu/collection/object/nmafa_96-1-18">
            Smithsonian: Madame Samuroh’s wrapper
          </a>
        </p>
        {returnToTimeline && (
          <p>
            <RayLink href="/ibadan?edition=timeline&chapter=mapo">
              Return to the chronology at 1929 ↗
            </RayLink>
          </p>
        )}
        <a href="/ibadan?edition=archive&chapter=mapo&view=read">
          Open the existing reading edition ↗
        </a>
      </section>
      <dialog className="walk-dialog" ref={infoRef}>
        <button autoFocus type="button" onClick={() => infoRef.current?.close()}>
          Close ×
        </button>
        <h2>One uninterrupted walk</h2>
        <p>
          Scroll to walk the route. Reverse to go back. Switch to Explore at any point to turn,
          leave the marked path, or walk the veranda. This preview prioritizes movement; materials
          and archive interpretation are still in review.
        </p>
        {returnToTimeline && (
          <p>
            <RayLink href="/ibadan?edition=timeline&chapter=mapo">
              Return to the chronology at 1929 ↗
            </RayLink>
          </p>
        )}
        <p>
          <a href="#walk-reading" onClick={() => infoRef.current?.close()}>
            Read the context and sources
          </a>
        </p>
      </dialog>
    </main>
  )
}
