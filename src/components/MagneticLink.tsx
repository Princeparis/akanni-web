'use client'

import Link from '@/components/RayLink'
import { useRef, type ReactNode, type MouseEvent } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Arrow } from './Icons'

export default function MagneticLink({
  href,
  children,
  className = '',
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const { contextSafe } = useGSAP({ scope: ref })
  const move = contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)
      return
    const rect = event.currentTarget.getBoundingClientRect()
    const work = Boolean(ref.current?.closest('#work'))
    const target = work ? ref.current : ref.current?.querySelector('.pill-arrow')
    if (!target) return
    gsap.to(target, {
      x: (event.clientX - rect.left - rect.width / 2) * (work ? 0.16 : 0.035),
      y: (event.clientY - rect.top - rect.height / 2) * (work ? 0.22 : 0.055),
      duration: 0.4,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  })
  const reset = contextSafe(() => {
    const work = Boolean(ref.current?.closest('#work'))
    const target = work ? ref.current : ref.current?.querySelector('.pill-arrow')
    if (!target) return
    gsap.to(target, {
      x: 0,
      y: 0,
      duration: work ? 0.6 : 0.42,
      ease: work ? 'elastic.out(1, 0.4)' : 'power3.out',
      overwrite: 'auto',
    })
  })
  return (
    <Link
      ref={ref}
      href={href}
      className={`pill-link ${className}`}
      onMouseMove={move}
      onMouseLeave={reset}
    >
      <span>{children}</span>
      <span className="pill-arrow">
        <Arrow />
      </span>
    </Link>
  )
}
