'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useIntroReady } from './Intro'
import MagneticLink from './MagneticLink'
import { BrandMark } from './Brand'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(true)
  const ready = useIntroReady()

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (media.matches) video.current?.pause()
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useGSAP(() => {
    if (!ready || document.documentElement.hasAttribute('data-ray-turn')) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })
      entrance
        .fromTo('.editorial-hero-line > span', { yPercent: 105 }, { yPercent: 0, duration: 1.03, stagger: .09 }, 0)
        .fromTo('.editorial-hero-film', { clipPath: 'inset(7% 7% 7% 7%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.10 }, .06)
        .fromTo('.editorial-hero-film video', { scale: 1.09 }, { scale: 1, duration: 1.38 }, .06)
        .fromTo('.editorial-hero-detail', { y: 14, opacity: .35 }, { y: 0, opacity: 1, duration: .7, stagger: .055 }, .26)
    })
    return () => media.revert()
  }, { scope: root, dependencies: [ready], revertOnUpdate: true })

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.to('.editorial-hero-film video', {
        yPercent: 5, ease:'none',
        scrollTrigger:{ trigger:root.current, start:'top top', end:'bottom top', scrub: .8 },
      })
    })
    return () => mm.revert()
  }, {scope:root})

  async function toggleVideo() {
    if (!video.current) return
    if (playing) video.current.pause()
    else try { await video.current.play() } catch { setPlaying(false) }
  }

  return (
    <section ref={root} className="editorial-hero" aria-labelledby="hero-title">
      <div className="editorial-hero-top editorial-hero-detail">
        <span className="eyebrow"><span className="blue-dot" /> Independent practice</span>
        <span className="eyebrow">Nigeria / Working worldwide ↗</span>
      </div>
      <div className="editorial-hero-grid">
        <div className="editorial-hero-type">
          <div className="editorial-hero-name editorial-hero-detail">Yusuff Ridwan Akanni <span>RAYAB / 001</span></div>
          <h1 id="hero-title" aria-label="Creative Engineer">
            <span className="editorial-hero-line"><span>Creative<span className="editorial-hero-star" aria-hidden="true">*</span></span></span>
            <span className="editorial-hero-line"><span>engineer.</span></span>
          </h1>
          <div className="editorial-hero-statement editorial-hero-detail">
            <span aria-hidden="true">+</span>
            <p>Designing brands, building digital products, and exploring what happens when the two meet.</p>
          </div>
          <div className="editorial-hero-detail editorial-hero-action"><MagneticLink href="#work">Explore selected work</MagneticLink></div>
        </div>
        <figure className="editorial-hero-portrait">
          <div className="editorial-hero-film">
            <video ref={video} src="/bg.mp4" poster="/images/hero-poster.jpg" autoPlay loop muted playsInline aria-hidden="true" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
            <BrandMark className="editorial-hero-mark" />
            <span className="editorial-film-label" aria-hidden="true">PORTRAIT / MOVING IMAGE</span>
            <button onClick={toggleVideo} className="editorial-film-toggle" aria-label={playing ? 'Pause background video' : 'Play background video'} aria-pressed={playing}>
              <span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span> {playing ? 'Pause' : 'Play'}
            </button>
          </div>
          <figcaption className="editorial-hero-detail"><span>01 / Self portrait</span><span>INDEPENDENT BY DESIGN.</span></figcaption>
        </figure>
      </div>
      <div className="editorial-hero-foot editorial-hero-detail">
        <a href="#work">Scroll to explore <span aria-hidden="true">↓</span></a>
        <span>Strategy, craft & software. One pair of hands.</span>
        <span className="editorial-hero-index">01 / INDEX</span>
      </div>
    </section>
  )
}
