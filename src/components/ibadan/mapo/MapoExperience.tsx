'use client'

import Image from 'next/image'
import Link from '@/components/RayLink'
import { useEffect, useRef, useState } from 'react'
import { BrandMark } from '@/components/Brand'
import { ibadanChapters, ibadanSources } from '@/data/ibadan'
import type { mountMapoWorld } from './mapo-world'
import './mapo-scene.css'

const beats = [
  {
    label: 'The street',
    eyebrow: '01 / MAPO HALL · STREET LEVEL',
    title: 'Look up.',
    emphasized: 'Who gets seen?',
    text: 'Ibadan, 1929. From the street, the stairs and columns make the new civic hall impossible to miss. But the city was making decisions long before the hall was built.',
    action: 'Climb to the veranda',
    still: '/ibadan/film/mapo-street.jpg',
  },
  {
    label: 'The veranda',
    eyebrow: '02 / IN THE SHADE',
    title: 'Cross the',
    emphasized: 'threshold.',
    text: 'From the top of the stair, the building changes scale. The columns cut off the glare. Step into the shade and the street drops out of sight. Stay a moment. Then turn around.',
    action: 'Turn toward the city',
    still: '/ibadan/film/mapo.jpg',
  },
  {
    label: 'The city',
    eyebrow: '03 / THE VIEW OUT',
    title: 'Look back.',
    emphasized: 'Who made the city?',
    text: 'Past the balustrade, the roofs return: homes, workshops, markets. The hall can command the skyline. It cannot tell you who kept the city running below.',
    action: 'Read the archive',
    still: '/ibadan/film/present.jpg',
  },
] as const

const archives = [
  {
    label: 'Front of Mapo Hall, 2017',
    href: 'https://commons.wikimedia.org/wiki/File:Front_view_of_Mapo_hall,_Ibadan.jpg',
  },
  {
    label: 'Duckworth aerial view, 1955–1960',
    href: 'https://findingaids.library.northwestern.edu/repositories/4/archival_objects/639648',
  },
  {
    label: 'Pemberton’s view from the hall, 1972',
    href: 'https://africa.si.edu/archives/object/sova-eepa-2014-003-ref3013',
  },
]

export default function MapoExperience() {
  const canvasHost = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const world = useRef<ReturnType<typeof mountMapoWorld> | null>(null)
  const latest = useRef(0)
  const returnFocus = useRef<HTMLElement | null>(null)
  const [beat, setBeat] = useState(0)
  const [graphics, setGraphics] = useState<'loading' | 'live' | 'still'>('loading')
  const [chapter, setChapter] = useState('mapo')
  const [reading, setReading] = useState(false)
  const scene = beats[beat]

  useEffect(() => {
    let mounted = true
    const id = new URLSearchParams(location.search).get('chapter')
    if (id && id !== 'mapo' && ibadanChapters.some((item) => item.id === id)) {
      setChapter(id)
      setReading(true)
    }
    import('./mapo-world')
      .then(({ mountMapoWorld }) => {
        if (!mounted || !canvasHost.current) return
        world.current = mountMapoWorld(
          canvasHost.current,
          () => {
            if (mounted) setGraphics('live')
          },
          () => {
            if (mounted) setGraphics('still')
          },
        )
        world.current.pick(latest.current)
      })
      .catch(() => {
        if (mounted) setGraphics('still')
      })
    return () => {
      mounted = false
      world.current?.dispose()
      world.current = null
    }
  }, [])

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (reading && !node.open) node.showModal()
    if (!reading && node.open) node.close()
  }, [reading])

  useEffect(() => {
    if (!reading) return
    const node = document.getElementById('folio-' + chapter) as HTMLDetailsElement | null
    if (node) {
      node.open = true
      const frame = requestAnimationFrame(() => node.scrollIntoView({ block: 'nearest' }))
      return () => cancelAnimationFrame(frame)
    }
  }, [chapter, reading])

  function choose(index: number) {
    if (index === beat) return
    latest.current = index
    setBeat(index)
    world.current?.pick(index)
  }
  function show(id = 'mapo') {
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setChapter(id)
    setReading(true)
  }
  return (
    <main id="main" className="mapo-film" data-mapo-webgl={graphics} data-mapo-beat={beat + 1}>
      <div className="mapo-stage">
        <div className="mapo-background" aria-hidden="true">
          <Image src={scene.still} alt="" fill sizes="100vw" priority={beat === 0} unoptimized />
        </div>
        <div className="mapo-canvas" ref={canvasHost} aria-hidden="true" />
        <div className="mapo-grade" aria-hidden="true" />
        <header className="mapo-mast">
          <Link href="/" aria-label="Back to Rayab" className="mapo-logo">
            <BrandMark />
            <span>
              RAYAB
              <br />
              FIELD STUDIES
            </span>
          </Link>
          <p>MAPO HALL&nbsp; / &nbsp;ÌBÀDÀN, 1929</p>
          <button onClick={() => show()} type="button" className="mapo-archive">
            Archive <span aria-hidden="true">↗</span>
          </button>
        </header>
        <div className="mapo-scene-copy" key={beat} aria-live="polite">
          <p className="mapo-kicker">
            <span /> {scene.eyebrow}
          </p>
          {beat === 0 ? (
            <h1>
              {scene.title}
              <br />
              <em>{scene.emphasized}</em>
            </h1>
          ) : (
            <h2>
              {scene.title}
              <br />
              <em>{scene.emphasized}</em>
            </h2>
          )}
          <p className="mapo-narration">{scene.text}</p>
          <button
            type="button"
            className="mapo-next"
            onClick={() => (beat < 2 ? choose(beat + 1) : show())}
          >
            {scene.action} <span aria-hidden="true">↗</span>
          </button>
        </div>
        <footer className="mapo-navigation">
          <nav aria-label="Mapo Hall viewpoints">
            {beats.map((s, i) => (
              <button
                key={s.label}
                type="button"
                onClick={() => choose(i)}
                aria-current={beat === i ? 'step' : undefined}
              >
                <span className="mapo-step-index">0{i + 1}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </nav>
          <div className="mapo-indicator">
            <span>
              {graphics === 'live'
                ? 'REAL-TIME 3D'
                : graphics === 'still'
                  ? 'ILLUSTRATED FALLBACK'
                  : 'MAPO HALL'}
            </span>
            <span>INTERPRETIVE STUDY</span>
          </div>
        </footer>
      </div>
      <dialog
        className="mapo-folio"
        ref={dialog}
        aria-labelledby="folio-title"
        data-lenis-prevent
        onClose={() => {
          setReading(false)
          returnFocus.current?.focus({ preventScroll: true })
          returnFocus.current = null
        }}
      >
        <button
          type="button"
          onClick={() => setReading(false)}
          className="mapo-folio-close"
          aria-label="Close archive"
        >
          ×
        </button>
        <h2 id="folio-title">The archive.</h2>
        <p>
          Mapo Hall and the view from the hill are an interpretive 3D study, not a measured
          reconstruction of 1929. These later images informed its framing. None are embedded in the
          rendering.
        </p>
        <ul>
          {archives.map((source) => (
            <li key={source.href}>
              <a href={source.href} target="_blank" rel="noreferrer">
                {source.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <h3>Ibadan’s chronology</h3>
        {ibadanChapters.map((entry) => {
          const ids = new Set(entry.historicalClaims.flatMap((claim) => claim.sourceIds))
          const records = ibadanSources.filter((source) => ids.has(source.id))
          return (
            <details id={'folio-' + entry.id} key={entry.id}>
              <summary>
                {entry.dateLabel} · {entry.title}
              </summary>
              <p>{entry.narration}</p>
              <ul>
                {records.map((record) => (
                  <li key={record.id}>
                    {record.urls.map((url, i) => (
                      <a key={url} href={url} target="_blank" rel="noreferrer">
                        {i === 0
                          ? record.id + ' · ' + record.title
                          : 'Additional record ' + (i + 1)}{' '}
                        ↗
                      </a>
                    ))}
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </dialog>
    </main>
  )
}
