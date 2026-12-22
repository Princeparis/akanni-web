'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useLenis } from 'lenis/react'
import { galleryImages as images } from '@/data/gallery'
const edits = [
  { title: 'Metal & shadow', note: 'Armour, reflectance, stillness.', plates: [3, 10, 15, 7, 11, 14], hero: true },
  { title: 'A red interruption', note: 'Heat in the middle of a still frame.', plates: [4, 8, 9, 13] },
  { title: 'Soft structures', note: 'Veils, hoods and the space around a face.', plates: [5, 6, 12, 16, 17] },
  { title: 'Image lab', note: 'AI-generated editorial studies. Separate from the existing image archive.', plates: [18, 0, 1, 2], generated: true },
]

const order = edits.flatMap((edit) => edit.plates)

export default function Gallery() {
  const [selected, setSelected] = useState<number | null>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const lenis = useLenis()
  useEffect(() => {
    if (selected !== null) {
      dialog.current?.showModal()
      lenis?.stop()
    } else {
      dialog.current?.close()
      lenis?.start()
    }
    return () => {
      lenis?.start()
    }
  }, [selected, lenis])
  useGSAP(
    () => {
      if (selected === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(
        '.gallery-full-image',
        { opacity: 0, scale: 0.97 },
        { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' },
      )
    },
    { scope: dialog, dependencies: [selected], revertOnUpdate: true },
  )
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      const entered = entries.filter((entry) => entry.isIntersecting)
      if (!entered.length) return
      for (const entry of entered) observer.unobserve(entry.target)
      gsap.fromTo(entered.map((entry) => entry.target), { y: 13 }, {
        y: 0, duration: 0.62, ease: 'power3.out', stagger: 0.045, overwrite: 'auto', clearProps: 'transform',
      })
    }, { threshold: 0.16 })
    sheet.current?.querySelectorAll('.journal-plate').forEach((plate) => observer.observe(plate))
    return () => {
      observer.disconnect()
      const plates = sheet.current?.querySelectorAll('.journal-plate')
      if (plates) gsap.killTweensOf(plates)
    }
  }, { scope: sheet })

  const step = (direction: number) =>
    setSelected((current) =>
      current === null ? null : order[(order.indexOf(current) + direction + order.length) % order.length],
    )
  return (
    <>
      <div id="contact-sheet" className="journal-sheet" ref={sheet}>
        {edits.map((edit, section) => (
          <section className={`journal-edit${edit.hero ? ' journal-lead' : ''}${edit.generated ? ' journal-lab' : ''}`} key={edit.title} aria-labelledby={`journal-edit-${section}`}>
            <header className="journal-caption">
              <span>0{section + 1} / {edit.generated ? 'Experiment' : 'Selected frames'}</span>
              <h2 id={`journal-edit-${section}`}>{edit.title}</h2>
              <p>{edit.note}</p>
            </header>
            <div className="journal-plates">
              {edit.plates.map((index, position) => {
                const image = images[index]
                const number = String(order.indexOf(index) + 1).padStart(2, '0')
                return (
                  <button key={image.src} className="journal-plate" aria-label={`Open plate ${number}: ${image.title}`} onClick={(event) => {
                    opener.current = event.currentTarget
                    setSelected(index)
                  }}>
                    <span className="journal-print">
                      <Image src={image.src} alt={image.alt} width={image.width} height={image.height}
                        sizes={edit.hero && position === 0 ? '(max-width: 650px) 94vw, 55vw' : '(max-width: 650px) 46vw, 33vw'} />
                    </span>
                    <span className="journal-label"><span>{number} / {image.title.split(' /')[0]}</span><span aria-hidden="true">↗</span></span>
                  </button>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      <dialog
        className="gallery-dialog"
        ref={dialog}
        aria-label="Visual diary image viewer"
        onCancel={() => setSelected(null)}
        onClose={() => {
          setSelected(null)
          opener.current?.focus()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelected(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            step(1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            step(-1)
          }
        }}
      >
        <div className="gallery-dialog-top">
          <span className="eyebrow">
            {selected === null ? 'A frame from my world' : images[selected].title}
          </span>
          <button
            className="round-button"
            aria-label="Close image viewer"
            onClick={() => setSelected(null)}
          >
            ×
          </button>
        </div>
        {selected !== null && (
          <Image
            width={images[selected].width}
            height={images[selected].height}
            sizes="95vw"
            className="gallery-full-image"
            src={images[selected].src}
            alt={images[selected].alt}
          />
        )}
        <div className="gallery-controls">
          <button className="round-button" aria-label="Previous image" onClick={() => step(-1)}>
            ←
          </button>
          <span aria-live="polite">
            {selected === null ? '01' : String(order.indexOf(selected) + 1).padStart(2, '0')} / {images.length}
          </span>
          <button className="round-button" aria-label="Next image" onClick={() => step(1)}>
            →
          </button>
        </div>
      </dialog>
    </>
  )
}
