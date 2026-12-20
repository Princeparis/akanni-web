'use client'

import Image from 'next/image'
import Link from '@/components/RayLink'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { BrandMark } from '@/components/Brand'
import { ibadanChapters, ibadanEdition, ibadanSources } from '@/data/ibadan'
import { filmMovements } from './ibadan-film-story'
import './ibadan-film.css'

type Drawer = 'evidence' | 'reader'
const artPath = (name: string) => `/ibadan/film/${name}.jpg`
const mapoLaterViews = [
  [
    'Duckworth’s aerial view, 1955–1960',
    'https://findingaids.library.northwestern.edu/repositories/4/archival_objects/639648',
  ],
  [
    'Pemberton’s view from the hall, 1972',
    'https://africa.si.edu/archives/object/sova-eepa-2014-003-ref3013',
  ],
] as const
const storyByChapter: Record<string, string> = {
  origins: 'arrival',
  command: 'arrival',
  osogbo: 'arrival',
  learning: 'efunsetan',
  ijaiye: 'efunsetan',
  kiriji: 'efunsetan',
  agreement: 'mapo',
  rail: 'mapo',
  university: 'wntv',
  mbari: 'wntv',
  crisis: 'wntv',
  cocoa: 'wntv',
  state: 'water',
}

export default function IbadanFilm() {
  const root = useRef<HTMLElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const focusBefore = useRef<HTMLElement | null>(null)
  const [drawer, open] = useState<Drawer | null>(null)
  const [active, setActive] = useState(-1)
  const [mapoShot, setMapoShot] = useState<'street' | 'veranda'>('street')

  useEffect(() => {
    const node = root.current
    if (!node) return
    const plates = Array.from(node.querySelectorAll<HTMLElement>('[data-film-plate]'))
    const chapterNodes = Array.from(node.querySelectorAll<HTMLElement>('[data-film-movement]'))
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let current = -2
    const redraw = () => {
      raf = 0
      const height = window.innerHeight
      let found = -1
      chapterNodes.forEach((item, i) => {
        const box = item.getBoundingClientRect()
        if (box.top < height * 0.55 && box.bottom > height * 0.35) found = i
      })
      if (current !== found) {
        current = found
        setActive(found)
      }
      const progress = window.scrollY / Math.max(1, document.documentElement.scrollHeight - height)
      node.style.setProperty('--film-progress', String(Math.min(1, Math.max(0, progress))))
      for (const plate of plates) {
        const box = plate.getBoundingClientRect()
        if (media.matches) plate.style.removeProperty('--film-drift')
        else if (box.bottom > -60 && box.top < height + 60) {
          const travel = Math.max(
            -1,
            Math.min(1, (height * 0.5 - (box.top + box.height * 0.5)) / height),
          )
          plate.style.setProperty('--film-drift', travel.toFixed(3))
        }
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(redraw)
    }
    const query = new URLSearchParams(window.location.search).get('chapter')
    const destination = query ? document.getElementById(storyByChapter[query] ?? query) : null
    if (destination && !window.location.hash) destination.scrollIntoView({ behavior: 'instant' })
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    media.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      media.removeEventListener('change', schedule)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const node = modal.current
    if (drawer && node && !node.open) {
      node.showModal()
      node.scrollTop = 0
    } else if (!drawer && node?.open) {
      node.close()
    }
  }, [drawer])

  const show = (panel: Drawer) => {
    focusBefore.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    open(panel)
  }
  const didClose = () => {
    open(null)
    focusBefore.current?.focus({ preventScroll: true })
    focusBefore.current = null
  }
  const pointer = (event: MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / Math.max(1, box.width) - 0.5
    const y = (event.clientY - box.top) / Math.max(1, box.height) - 0.5
    event.currentTarget.style.setProperty('--film-pointer-x', x.toFixed(3))
    event.currentTarget.style.setProperty('--film-pointer-y', y.toFixed(3))
  }
  const reset = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty('--film-pointer-x')
    event.currentTarget.style.removeProperty('--film-pointer-y')
  }

  return (
    <main className="ibf" id="main" ref={root}>
      <div className="ibf-progress" aria-hidden="true" />
      <header className="ibf-top" aria-label="Film navigation">
        <Link href="/" className="ibf-brand" aria-label="Back to Rayab">
          <BrandMark />
          <span>
            RAYAB
            <br />
            FIELD FILMS
          </span>
        </Link>
        <span className="ibf-issue" aria-hidden="true">
          {active < 0 ? 'IBADAN / 001' : `${filmMovements[active].number} / 05`}
        </span>
        <button type="button" onClick={() => show('reader')}>
          Transcript <span aria-hidden="true">↗</span>
        </button>
      </header>
      <section
        className="ibf-hero"
        aria-labelledby="ibf-title"
        data-film-plate
        onMouseMove={pointer}
        onMouseLeave={reset}
      >
        <div className="ibf-image ibf-image--hero" aria-hidden="true">
          <Image
            className="ibf-back"
            src={artPath('arrival')}
            alt=""
            fill
            unoptimized
            priority
            sizes="100vw"
          />
          <div className="ibf-front">
            <Image src={artPath('arrival')} alt="" fill unoptimized priority sizes="100vw" />
          </div>
        </div>
        <div className="ibf-hero-copy">
          <span className="ibf-slate">
            FIELD FILM 001 <i /> SOUTHWESTERN NIGERIA
          </span>
          <h1 id="ibf-title">
            What a city
            <br />
            <em>carries.</em>
          </h1>
          <p>Five movements through the history of Ìbàdàn.</p>
          <a className="ibf-begin" href="#arrival">
            Begin the film <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="ibf-hero-guide" aria-hidden="true">
          <span>SCROLL TO PLAY</span>
          <span>01—05</span>
        </div>
      </section>
      <div className="ibf-movements">
        {filmMovements.map((movement) => (
          <section
            className={`ibf-movement ibf-movement--${movement.art}`}
            id={movement.id}
            key={movement.id}
            data-film-movement
            aria-labelledby={`ibf-title-${movement.id}`}
          >
            <div className="ibf-chapter">
              <div
                className="ibf-frame"
                data-film-plate
                data-mapo-shot={movement.art === 'mapo' ? mapoShot : undefined}
                onMouseMove={pointer}
                onMouseLeave={reset}
              >
                <div className={`ibf-image ibf-image--${movement.art}`} aria-hidden="true">
                  <Image
                    className="ibf-back"
                    src={artPath(movement.art)}
                    alt=""
                    fill
                    unoptimized
                    sizes={movement.art === 'market' ? '(max-width: 760px) 100vw, 56vw' : '100vw'}
                  />
                  <div className="ibf-front">
                    <Image src={artPath(movement.art)} alt="" fill unoptimized sizes="100vw" />
                  </div>
                </div>
                {movement.art === 'mapo' && (
                  <div className="ibf-image ibf-image--mapo-street" aria-hidden="true">
                    <Image
                      className="ibf-back"
                      src={artPath('mapo-street')}
                      alt=""
                      fill
                      unoptimized
                      sizes="100vw"
                    />
                    <div className="ibf-front">
                      <Image src={artPath('mapo-street')} alt="" fill unoptimized sizes="100vw" />
                    </div>
                  </div>
                )}
                <span className="ibf-film-code" aria-hidden="true">
                  R / {movement.number} <i />
                </span>
                {movement.art === 'signal' && <span className="ibf-scanline" aria-hidden="true" />}
              </div>
              <div className="ibf-copy">
                <span className="ibf-slate">
                  <b>{movement.number}</b>
                  <i /> {movement.year} <i /> {movement.label}
                </span>
                <h2 id={`ibf-title-${movement.id}`}>{movement.title}</h2>
                <p className="ibf-line">{movement.line}</p>
                <p className="ibf-body">{movement.copy}</p>
                {movement.art === 'mapo' && (
                  <div className="ibf-cut-controls" aria-label="Change the Mapo shot">
                    <button
                      type="button"
                      aria-pressed={mapoShot === 'street'}
                      onClick={() => setMapoShot('street')}
                    >
                      01 / Look up from the street
                    </button>
                    <button
                      type="button"
                      aria-pressed={mapoShot === 'veranda'}
                      onClick={() => setMapoShot('veranda')}
                    >
                      02 / Look out from the hall
                    </button>
                    <span className="ibf-hidden" role="status">
                      {mapoShot === 'street'
                        ? 'Illustration of the hall as seen from the street'
                        : 'Illustration of the city as seen from the veranda'}
                    </span>
                  </div>
                )}
                <span className="ibf-credit">{movement.credit}</span>
                {movement.id === 'mapo' && (
                  <details className="ibf-map-note">
                    <summary>See the two later archive views</summary>
                    <p>
                      These records are later views, not evidence of the 1929 commissioning. The
                      image here is an original interpretation.
                    </p>
                    {mapoLaterViews.map(([title, url]) => (
                      <a href={url} key={url} target="_blank" rel="noreferrer">
                        {title} ↗
                      </a>
                    ))}
                  </details>
                )}
              </div>
            </div>
            <p className="ibf-echo">{movement.echo}</p>
          </section>
        ))}
      </div>
      <footer className="ibf-credit-roll">
        <span className="ibf-slate">
          ÌBÀDÀN <i /> END OF FIELD FILM 001
        </span>
        <p>
          Made and
          <br />
          <em>remade.</em>
        </p>
        <div>
          <button type="button" onClick={() => show('evidence')}>
            Evidence &amp; sources ↗
          </button>
          <button type="button" onClick={() => show('reader')}>
            Read the full chronology ↗
          </button>
          <Link href="/">Return to Rayab ↗</Link>
        </div>
      </footer>
      <dialog
        ref={modal}
        className="ibf-dialog"
        onClose={didClose}
        onCancel={() => open(null)}
        aria-labelledby="ibf-drawer-title"
        data-lenis-prevent
      >
        <div className="ibf-dialog-top">
          <span className="ibf-slate">FIELD FILM 001</span>
          <button type="button" onClick={() => open(null)} aria-label="Close notes">
            ×
          </button>
        </div>
        <h2 id="ibf-drawer-title">
          {drawer === 'evidence' ? 'Evidence & sources.' : 'The reading room.'}
        </h2>
        {drawer === 'evidence' ? (
          <>
            <p>
              All images are original AI-assisted interpretive illustrations, not archive
              photographs or measured historical reconstructions. Read the provenance and access
              limits of the written research below.
            </p>
            {filmMovements.map((movement) => {
              const chapter = ibadanChapters.find((item) => item.id === movement.id)
              const sourceIds = [
                ...new Set(
                  chapter?.historicalClaims.flatMap((claim) => claim.sourceIds) ?? movement.sources,
                ),
              ]
              return (
                <details key={movement.id}>
                  <summary>
                    {movement.year} · {movement.label}
                  </summary>
                  {chapter?.historicalClaims.map((claim) => (
                    <div key={claim.text} className="ibf-claim">
                      <span>{claim.evidenceStatus}</span>
                      <p>{claim.text}</p>
                    </div>
                  ))}
                  {chapter?.uncertainties.map((limit) => (
                    <p key={limit}>{limit}</p>
                  ))}
                  {ibadanSources
                    .filter((source) => sourceIds.includes(source.id))
                    .map((source) => (
                      <div key={source.id} className="ibf-claim">
                        <span>{source.id}</span>
                        <h3>{source.title}</h3>
                        <p>{source.consultation}</p>
                        {source.urls.map((url, i) => (
                          <a key={url} href={url} target="_blank" rel="noreferrer">
                            Read source {i + 1} ↗
                          </a>
                        ))}
                      </div>
                    ))}
                </details>
              )
            })}
            <details>
              <summary>How the history was researched</summary>
              <p>{ibadanEdition.notice}</p>
            </details>
          </>
        ) : (
          <>
            <p>
              Read all eighteen chapters of the original chronology, independently of the film and
              without sound or motion.
            </p>
            {ibadanChapters.map((chapter) => (
              <details key={chapter.id}>
                <summary>
                  {chapter.dateLabel} · {chapter.title}
                </summary>
                <p>{chapter.narration}</p>
                {chapter.people.map((person) => (
                  <p key={person.name}>
                    <b>{person.name}.</b> {person.role}
                  </p>
                ))}
                <p>
                  Evidence:{' '}
                  {[...new Set(chapter.historicalClaims.flatMap((claim) => claim.sourceIds))].join(
                    ' · ',
                  )}
                </p>
              </details>
            ))}
            <button className="ibf-drawer-source" type="button" onClick={() => open('evidence')}>
              Open evidence &amp; sources ↗
            </button>
          </>
        )}
      </dialog>
    </main>
  )
}
