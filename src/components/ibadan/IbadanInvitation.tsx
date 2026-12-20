'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { IbadanThreshold } from './IbadanThreshold'
import './invitation.css'
import './threshold.css'

const stops = [
  {
    id: 'arrival',
    date: 'c. 1829',
    label: 'Arrival',
    title: 'A city takes root',
    description:
      'How a settlement emerged amid warfare, migration and the collapse of the old Ọ̀yọ́ order.',
    image: 'vessel',
    x: 18,
    y: 69,
  },
  {
    id: 'efunsetan',
    date: '1874',
    label: 'Power',
    title: 'Who held power?',
    description:
      'Follow Efunsetan Aniwura through commerce, political authority and the violence of enslavement.',
    image: 'iyalode',
    x: 42,
    y: 59,
  },
  {
    id: 'mapo',
    date: '1929',
    label: 'Civic life',
    title: 'A hall above the city',
    description:
      'Read Mapo Hall as a building that made changing ideas of civic authority visible.',
    image: 'mapo',
    x: 59,
    y: 37,
  },
  {
    id: 'wntv',
    date: '1959',
    label: 'Broadcast',
    title: 'The city goes on air',
    description: 'From Ibadan, Western Nigeria Television began broadcasting on 31 October 1959.',
    image: 'television',
    x: 82,
    y: 30,
  },
] as const

const contours = Array.from({ length: 19 }, (_, index) => {
  const n = (index + 1) / 13
  const points = Array.from({ length: 96 }, (_, index) => {
    const angle = (index / 96) * Math.PI * 2
    const radius = 1 + Math.cos(angle * 3) * 0.12 + Math.sin(angle * 5 + n * 1.5) * 0.08
    const x = 390 + Math.cos(angle) * 270 * n * radius + Math.sin(angle) * 95 * n
    const y = 280 + Math.sin(angle) * 160 * n * radius - Math.cos(angle * 2) * 38 * n
    return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
  })
  return points.join('') + 'Z'
})
const route = ['M144,372', 'C211,377 273,345 336,319', 'S409,215 472,200', 'S580,197 656,162']

export default function IbadanInvitation() {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [selected, choose] = useState(0)
  const stop = stops[selected]
  const href = `/ibadan?chapter=${stop.id}`
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  return (
    <section className="ibadan-invitation" aria-labelledby="ibadan-invitation-title">
      <div className="ibadan-invitation-masthead">
        <span>Rayab / Field Atlas 001</span>
        <span>Oyo State, Nigeria</span>
      </div>
      <div className="ibadan-invitation-copy">
        <span className="eyebrow">Places we carry / A personal project</span>
        <h2 id="ibadan-invitation-title">
          Ìbàdàn<span>.</span>
        </h2>
        <p className="ibadan-invitation-deck">
          A city made <em>and remade.</em>
        </p>
        <p>
          A place I come from. Pick a point on the atlas to see who shaped the city and what they
          left behind.
        </p>
        <div className="ibadan-invitation-note">
          <span>06 ACTS</span>
          <span>18 CHAPTERS</span>
          <span>3D + TEXT</span>
        </div>
      </div>
      <div className="ibadan-invitation-atlas" aria-label="Four moments from Ibadan’s history">
        <div className="ibadan-invitation-chart">
          <svg viewBox="0 0 800 540" preserveAspectRatio="none" aria-hidden="true">
            <g className="ibadan-invitation-contours">
              {contours.map((path, i) => (
                <path key={i} d={path} />
              ))}
            </g>
            <path className="ibadan-invitation-route" d={route.join(' ')} />
          </svg>
          <Image
            key={stop.image}
            src={`/ibadan/posters/${stop.image}.webp`}
            alt=""
            width={600}
            height={600}
            className="ibadan-invitation-world"
            unoptimized
          />
          <span className="ibadan-invitation-chart-label">FIG. 01 / TIME, NOT DISTANCE</span>
          {stops.map((item, index) => (
            <button
              key={item.id}
              className="ibadan-invitation-pin"
              style={{ left: item.x + '%', top: item.y + '%' }}
              onClick={() => choose(index)}
              aria-pressed={index === selected}
              aria-label={`${item.date}: ${item.label}`}
            >
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </button>
          ))}
          <span className="ibadan-invitation-compass" aria-hidden="true">
            N<br />↑
          </span>
        </div>
        <div className="ibadan-invitation-card">
          <div aria-live="polite">
            <span className="eyebrow">
              {stop.date} / {stop.label}
            </span>
            <h3>{stop.title}</h3>
            <p>{stop.description}</p>
          </div>
          <Link
            className="ibadan-invitation-enter"
            href={href}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              try {
                sessionStorage.setItem('ibadan-enter-from-home', 'true')
              } catch {}
              if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
              event.preventDefault()
              if (leaving) return
              setLeaving(true)
              timer.current = setTimeout(() => router.push(href), 420)
            }}
          >
            Enter the Ibadan story <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      {leaving && (
        <div className="ibadan-invitation-veil" aria-hidden="true">
          <IbadanThreshold stage={0} />
        </div>
      )}
    </section>
  )
}
