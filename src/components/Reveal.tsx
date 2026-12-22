'use client'

import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export default function Reveal({
  children,
  className = '',
  transitionSurface,
  variant = 'text',
}: {
  children: ReactNode
  className?: string
  transitionSurface?: string
  variant?: 'text' | 'image'
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const target = ref.current
    if (!target || document.documentElement.hasAttribute('data-ray-turn')) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Above-the-fold content must be readable immediately; never hide a destination capture.
      if (target.getBoundingClientRect().top < window.innerHeight * .85) return
      // Keep the approved selected work treatment as it was.
      if (target.closest('#work')) {
        gsap.from(target, { y: 38, opacity: 0, duration: .9, ease: 'power3.out',
          scrollTrigger: { trigger: target, start: 'top 92%', once: true } })
        return
      }
      const from = variant === 'image' ? {clipPath:'inset(0% 0% 9% 0%)',opacity:.85,y:12} : {y:18,opacity:.45}
      const to = variant === 'image' ? {clipPath:'inset(0% 0% 0% 0%)',opacity:1,y:0} : {y:0,opacity:1}
      gsap.fromTo(target, from, {...to,duration:.85,ease:'power3.out',
        scrollTrigger:{trigger:target,start:'top 94%',once:true},clearProps:'transform,opacity,clipPath'})
    })
    return () => media.revert()
  }, { scope: ref, dependencies:[transitionSurface,variant], revertOnUpdate:true })
  return <div ref={ref} className={className} data-ray-media={transitionSurface}>{children}</div>
}
