'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { BrandMark } from '@/components/Brand'
import { ibadanActs, ibadanChapters, ibadanEdition, ibadanSources } from '@/data/ibadan'
import { ibadanGallery } from '@/data/ibadan-gallery'
import { archiveRooms } from './archive-rooms'
import type { mountArchiveWorld } from './archive-world'
import type { IbadanAudio } from './ibadan-audio'
import './archive.css'

type World = ReturnType<typeof mountArchiveWorld>
type Panel = 'chronology' | 'evidence' | 'reader'
const pad = (value: number) => String(value).padStart(2, '0')
const mapoArchives = [
  {
    title: 'Duckworth: the hall seen from above',
    years: '1955–1960',
    url: 'https://findingaids.library.northwestern.edu/repositories/4/archival_objects/639648',
    copy: 'A later aerial view catalogued with the hall in the foreground. It helps frame the relationship between the building, hill and surrounding city, not the hall’s opening day.',
  },
  {
    title: 'Pemberton: looking out from the hall',
    years: '1972',
    url: 'https://africa.si.edu/archives/object/sova-eepa-2014-003-ref3013',
    copy: 'A later view taken from Mapo Hall. The original 3D staging reverses the gaze to ask who and what the institution looked out over.',
  },
]
const mapoText = [
  { title: 'One building against the city', text: mapoArchives[0].copy },
  { title: 'What authority looks out over', text: mapoArchives[1].copy },
  {
    title: 'Authority meets everyday life',
    text: 'Follow the streets and compound roofs back down the hill. The hall belongs to this twentieth-century chapter; the streets and rooftops shown here are an interpretation, not a surveyed plan.',
  },
]

export default function ArchiveExperience() {
  const [chapter, setChapter] = useState(0)
  const [entered, setEntered] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle')
  const [view, setView] = useState(-1)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [sound, setSound] = useState(false)
  const [audioNotice, setAudioNotice] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const pins = useRef<(HTMLButtonElement | null)[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const world = useRef<World | null>(null)
  const soundEngine = useRef<IbadanAudio | null>(null)
  const soundIntent = useRef(false)
  const soundRequest = useRef(0)
  const chapterRef = useRef(chapter)
  const viewRef = useRef(view)
  const focusReturn = useRef<HTMLElement | null>(null)
  const chapterHeading = useRef<HTMLHeadingElement>(null)
  const current = ibadanChapters[chapter]
  const act = ibadanActs[current.act - 1]
  const room = archiveRooms[current.form]
  const exhibit = ibadanGallery[current.id]
  const perspective =
    view < 0
      ? null
      : current.id === 'mapo'
        ? mapoText[view]
        : current.viewpoints.find(
            (item) => item.focus === (['place', 'people', 'routes'] as const)[view],
          )
  const sources = ibadanSources.filter((s) =>
    current.historicalClaims.some((c) => c.sourceIds.includes(s.id)),
  )

  useEffect(() => {
    const sync = () => {
      const query = new URLSearchParams(window.location.search).get('chapter')
      if (!query) {
        setEntered(false)
        setChapter(0)
        setView(-1)
        return
      }
      const index = ibadanChapters.findIndex((item) => item.id === query)
      if (index < 0) return
      setChapter(index)
      setView(-1)
      setEntered(true)
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    chapterRef.current = chapter
    if (world.current) world.current.show(ibadanChapters[chapter].form, chapter)
    soundEngine.current?.setChapter(chapter)
  }, [chapter])

  useEffect(() => {
    viewRef.current = view
    world.current?.seek(view)
  }, [view])

  useEffect(() => {
    const node = host.current
    if (!node || !enabled || !entered) return
    let cancelled = false
    let scene: World | null = null
    let failed = false
    const fallback = () => {
      if (cancelled || failed) return
      failed = true
      setState('fallback')
    }
    setState('loading')
    const deadline = window.setTimeout(fallback, 8000)
    void import('./archive-world')
      .then((module) => {
        if (cancelled || failed) return
        scene = module.mountArchiveWorld(node, fallback)
        world.current = scene
        const active = chapterRef.current
        scene.show(ibadanChapters[active].form, active)
        scene.pins(pins.current.filter((pin): pin is HTMLButtonElement => pin !== null))
        scene.seek(viewRef.current)
        setState('ready')
      })
      .catch(fallback)
      .finally(() => clearTimeout(deadline))
    return () => {
      cancelled = true
      clearTimeout(deadline)
      scene?.dispose()
      if (world.current === scene) world.current = null
    }
  }, [entered, enabled])

  useEffect(() => {
    if (state === 'fallback' && world.current) {
      world.current.dispose()
      world.current = null
    }
  }, [state])

  useEffect(() => {
    const node = dialog.current
    if (panel && node && !node.open) {
      node.showModal()
      node.scrollTop = 0
    }
    if (!panel && node?.open) node.close()
  }, [panel])

  useEffect(() => {
    const requestRef = soundRequest
    const visibility = () => {
      if (document.hidden) soundEngine.current?.pause()
      else if (soundIntent.current) void soundEngine.current?.start()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      requestRef.current++
      soundIntent.current = false
      document.removeEventListener('visibilitychange', visibility)
      soundEngine.current?.dispose()
      soundEngine.current = null
    }
  }, [])

  const toggleAudio = async () => {
    const request = ++soundRequest.current
    setAudioNotice(false)
    if (soundIntent.current) {
      soundIntent.current = false
      soundEngine.current?.pause()
      setSound(false)
      return
    }
    soundIntent.current = true
    try {
      const audio = await import('./ibadan-audio')
      if (request !== soundRequest.current) return
      soundEngine.current ??= new audio.IbadanAudio()
      soundEngine.current.setChapter(chapterRef.current)
      const started = await soundEngine.current.start()
      if (request !== soundRequest.current) return
      soundIntent.current = started
      setSound(started)
      setAudioNotice(!started)
    } catch {
      if (request !== soundRequest.current) return
      soundIntent.current = false
      setAudioNotice(true)
    }
  }

  const openPanel = (value: Panel) => {
    focusReturn.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setPanel(value)
  }
  const closePanel = () => setPanel(null)
  const choose = (index: number, focus = false, mode: 'push' | 'replace' = 'push') => {
    if (index < 0 || index >= ibadanChapters.length) return
    const next = `/ibadan?chapter=${ibadanChapters[index].id}`
    if (window.location.pathname + window.location.search !== next) {
      if (mode === 'replace') window.history.replaceState(window.history.state, '', next)
      else window.history.pushState(window.history.state, '', next)
    }
    setChapter(index)
    setView(-1)
    setEntered(true)
    setPanel(null)
    if (focus) {
      focusReturn.current = null
      requestAnimationFrame(() => {
        if (window.matchMedia('(max-width: 760px)').matches)
          window.scrollTo({ top: 0, behavior: 'instant' })
        chapterHeading.current?.focus({ preventScroll: true })
      })
    }
  }
  const select = (index: number) => {
    setView(index)
    world.current?.seek(index)
  }
  const finishDialog = () => {
    setPanel(null)
    focusReturn.current?.focus({ preventScroll: true })
    focusReturn.current = null
  }

  return (
    <main className="ida" id="main" data-mode={entered ? 'journey' : 'cover'}>
      <header className="ida-top">
        <Link className="ida-brand" href="/" aria-label="Return to Rayab">
          <BrandMark />
          <span>
            RAYAB
            <br />
            FIELD NOTES / 001
          </span>
        </Link>
        <span className="ida-edition">
          A spatial documentary
          <br />
          Ìbàdàn / Ọ̀yọ́ State
        </span>
        <div className="ida-menu">
          <button type="button" aria-pressed={sound} onClick={toggleAudio}>
            <i aria-hidden="true" />
            Sound {sound ? 'on' : 'off'}
          </button>
          <button type="button" onClick={() => openPanel('chronology')}>
            Index <span aria-hidden="true">↗</span>
          </button>
        </div>
      </header>
      {audioNotice && (
        <p className="ida-audio-note" role="status">
          Sound isn’t available on this device. All story content remains available.
        </p>
      )}
      {!entered ? (
        <section className="ida-cover" aria-labelledby="ida-title">
          <div className="ida-cover-art" aria-hidden="true">
            <svg viewBox="0 0 900 700">
              {Array.from({ length: 22 }, (_, i) => (
                <ellipse
                  key={i}
                  cx={520 - i * 4}
                  cy={344 + i * 2}
                  rx={92 + i * 20}
                  ry={53 + i * 12}
                  transform={`rotate(${-32 + i * 0.78} 470 350)`}
                />
              ))}
              <path d="M85 584 358 374 446 423 768 193" />
              <circle cx="446" cy="423" r="6" />
            </svg>
            <span>7°23′ N / 3°55′ E</span>
          </div>
          <div className="ida-cover-copy">
            <p className="ida-kicker">
              <span>001</span> Rayab / The living archive
            </p>
            <h1 id="ida-title">
              Ìbàdàn<span>.</span>
            </h1>
            <p className="ida-cover-line">
              A city made
              <br />
              <em>and remade.</em>
            </p>
            <p className="ida-cover-deck">
              Walk through the places, power and people that made a city. Six acts, eighteen
              chapters, built to explore at your own pace.
            </p>
            <div className="ida-actions">
              <button className="ida-primary" type="button" onClick={() => choose(0, true)}>
                Enter the landscape <span aria-hidden="true">↗</span>
              </button>
              <button className="ida-secondary" type="button" onClick={() => openPanel('reader')}>
                Read the archive
              </button>
            </div>
          </div>
          <div className="ida-cover-foot">
            <span>06 ACTS / 18 CHAPTERS</span>
            <span>INTERPRETIVE 3D / SOURCED TEXT</span>
          </div>
        </section>
      ) : (
        <section className="ida-journey" aria-label="Ibadan spatial journey">
          <div className="ida-screen" data-render={enabled ? state : 'text'}>
            <div ref={host} className="ida-canvas"></div>
            <div className="ida-pins" aria-label="Viewpoints on the scene">
              {room.sights.map((s, i) => (
                <button
                  type="button"
                  key={i}
                  ref={(el) => {
                    pins.current[i] = el
                  }}
                  tabIndex={-1}
                  hidden={state !== 'ready' || view !== -1 || !enabled}
                  aria-label={s}
                  onClick={() => select(i)}
                >
                  {pad(i + 1)}
                </button>
              ))}
            </div>
            {(state !== 'ready' || !enabled) && (
              <div
                className="ida-poster"
                aria-hidden="true"
                style={{ backgroundImage: `url('/ibadan/posters/${exhibit.sculpture}.webp')` }}
              />
            )}
            <div className="ida-view-label">
              <b>FIG. {pad(chapter + 1)}</b>
              <span>{room.name}</span>
            </div>
            <div className="ida-view-edge">
              <span>ÌBÀDÀN</span>
              <span>RAYAB / 001</span>
            </div>
            <div className="ida-scene-footer">
              <span role="status">
                {state === 'loading'
                  ? 'Assembling the diorama…'
                  : state === 'fallback' && enabled
                    ? '3D unavailable · illustrated edition'
                    : enabled
                      ? 'Drag to look around'
                      : 'Illustrated edition'}
              </span>
              {state === 'ready' && enabled && (
                <div className="ida-orbit">
                  <button
                    type="button"
                    aria-label="Turn scene left"
                    onClick={() => world.current?.turn(-0.35)}
                  >
                    ←
                  </button>
                  <button type="button" aria-label="Recenter scene" onClick={() => select(-1)}>
                    ○
                  </button>
                  <button
                    type="button"
                    aria-label="Turn scene right"
                    onClick={() => world.current?.turn(0.35)}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
          <article className="ida-chapter" aria-label="Chapter story" data-lenis-prevent>
            <p className="ida-kicker">
              <span>ACT {pad(current.act)}</span> {act.title}
            </p>
            <div className="ida-heading" key={current.id}>
              <span className="ida-date">{current.dateLabel}</span>
              <h1 ref={chapterHeading} tabIndex={-1}>
                {current.title}
              </h1>
              <p>{current.text}</p>
            </div>
            <div className="ida-sights">
              <div className="ida-sights-top">
                <span>FIELD OF VIEW</span>
                <button type="button" aria-pressed={view === -1} onClick={() => select(-1)}>
                  Overview
                </button>
              </div>
              {room.sights.map((label, index) => (
                <button
                  type="button"
                  className="ida-sight"
                  key={label}
                  aria-pressed={index === view}
                  onClick={() => select(index)}
                >
                  <span>{pad(index + 1)}</span>
                  <strong>{label}</strong>
                  <b aria-hidden="true">{view === index ? '●' : '↗'}</b>
                </button>
              ))}
              {perspective && (
                <div className="ida-field-note" aria-live="polite">
                  <h2>{perspective.title}</h2>
                  <p>{perspective.text}</p>
                  {current.id === 'mapo' && view < 2 && (
                    <a href={mapoArchives[view].url} target="_blank" rel="noreferrer">
                      Archive view / {mapoArchives[view].years} ↗
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="ida-story-options">
              <button type="button" onClick={() => openPanel('evidence')}>
                Evidence &amp; sources ↗
              </button>
              <button type="button" onClick={() => openPanel('reader')}>
                Read this chapter ↗
              </button>
              <button
                type="button"
                onClick={() => {
                  if (enabled && state === 'fallback') {
                    setEnabled(false)
                    requestAnimationFrame(() => setEnabled(true))
                    return
                  }
                  setState('idle')
                  setEnabled(!enabled)
                }}
              >
                {enabled ? (state === 'fallback' ? 'Retry 3D' : 'Turn off 3D') : 'Turn on 3D'}
              </button>
            </div>
            <p className="ida-disclaimer">
              Interpretive diorama. Not a surveyed or authenticated reconstruction.
            </p>
          </article>
          <footer className="ida-transport" aria-label="Navigate chapters">
            <button
              type="button"
              onClick={() => choose(chapter - 1, true)}
              disabled={chapter === 0}
              aria-label="Previous chapter"
            >
              ← <span>Previous</span>
            </button>
            <div className="ida-act-track" aria-label="Jump to an act">
              {ibadanActs.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  data-current={a.id === current.act}
                  aria-label={`Act ${a.id}: ${a.title}`}
                  aria-current={a.id === current.act ? 'step' : undefined}
                  onClick={() =>
                    choose(
                      ibadanChapters.findIndex((item) => item.act === a.id),
                      true,
                    )
                  }
                >
                  {pad(a.id)}
                </button>
              ))}
            </div>
            <span className="ida-progress">
              {pad(chapter + 1)} / {ibadanChapters.length}
            </span>
            <button
              type="button"
              onClick={() => choose(chapter + 1, true)}
              disabled={chapter === ibadanChapters.length - 1}
              aria-label="Next chapter"
            >
              <span>Next chapter</span> →
            </button>
          </footer>
        </section>
      )}
      <dialog
        className="ida-dialog"
        ref={dialog}
        onClose={finishDialog}
        onCancel={closePanel}
        aria-labelledby="ida-panel-title"
      >
        <div className="ida-dialog-top">
          <p className="ida-kicker">
            <span>FIELD NOTES</span> Ìbàdàn / {pad(chapter + 1)}
          </p>
          <button type="button" onClick={closePanel} aria-label="Close panel" autoFocus>
            ×
          </button>
        </div>
        {panel === 'chronology' ? (
          <>
            <h2 id="ida-panel-title">The chronology.</h2>
            <p>Choose a chapter to enter its diorama.</p>
            <div className="ida-index">
              {ibadanActs.map((a) => (
                <section key={a.id}>
                  <span>
                    ACT {pad(a.id)} · {a.years}
                  </span>
                  <h3>{a.title}</h3>
                  {ibadanChapters.map(
                    (c, i) =>
                      c.act === a.id && (
                        <button key={c.id} type="button" onClick={() => choose(i, true)}>
                          <span>{c.dateLabel}</span>
                          {c.title}
                          <b aria-hidden="true">↗</b>
                        </button>
                      ),
                  )}
                </section>
              ))}
            </div>
          </>
        ) : panel === 'evidence' ? (
          <>
            <h2 id="ida-panel-title">Evidence &amp; sources.</h2>
            <p>{current.question}</p>
            {current.historicalClaims.map((item, i) => (
              <section className="ida-source" key={i}>
                <span>
                  {item.evidenceStatus} / {item.sourceIds.join(' · ')}
                </span>
                <p>{item.text}</p>
              </section>
            ))}
            <h3>Limits of the reconstruction</h3>
            <ul>
              {current.uncertainties.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            {current.id === 'mapo' && (
              <>
                <h3>Later archival viewpoints</h3>
                <p>
                  Neither record depicts the 1929 commissioning. The archive photographs are not
                  reproduced here.
                </p>
                {mapoArchives.map((archive) => (
                  <section className="ida-source" key={archive.url}>
                    <span>{archive.years}</span>
                    <h4>
                      <a href={archive.url} target="_blank" rel="noreferrer">
                        {archive.title} ↗
                      </a>
                    </h4>
                    <p>{archive.copy}</p>
                  </section>
                ))}
              </>
            )}
            {sources.map((source) => (
              <section className="ida-source" key={source.id}>
                <span>{source.id}</span>
                <h4>{source.title}</h4>
                <p>{source.consultation}</p>
                {source.urls.map((url, i) => (
                  <a href={url} key={url} target="_blank" rel="noreferrer">
                    Source {i + 1} ↗
                  </a>
                ))}
              </section>
            ))}
            <details>
              <summary>Research and interpretation</summary>
              <p>{ibadanEdition.notice}</p>
            </details>
          </>
        ) : panel === 'reader' ? (
          <>
            <h2 id="ida-panel-title">The reading room.</h2>
            <p>All eighteen chapters, no WebGL or sound required.</p>
            {ibadanChapters.map((c, i) => (
              <details key={c.id} open={i === chapter}>
                <summary>
                  {c.dateLabel} · {c.title}
                </summary>
                <p>{c.narration}</p>
                <h4>People &amp; perspectives</h4>
                {c.people.map((p) => (
                  <p key={p.name}>
                    <b>{p.name}</b> · {p.role}
                  </p>
                ))}
                {c.viewpoints.map((p) => (
                  <p key={p.id}>
                    <b>{p.title}</b> {p.text}
                  </p>
                ))}
                <p>
                  Sources:{' '}
                  {[...new Set(c.historicalClaims.flatMap((h) => h.sourceIds))].join(' · ')}
                </p>
                <button type="button" onClick={() => choose(i, true)}>
                  Open this diorama ↗
                </button>
              </details>
            ))}
          </>
        ) : (
          <h2 id="ida-panel-title" hidden>
            Ibadan archive
          </h2>
        )}
      </dialog>
    </main>
  )
}
