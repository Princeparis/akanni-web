'use client'

import Link from '@/components/RayLink'
import { useEffect, useRef, useState } from 'react'
import { Arrow } from './Icons'
import { BrandWordmark } from './Brand'
import './brand-motion.css'
import Reveal from './Reveal'
import ContactForm from './ContactForm'
import { CONTACT_EMAIL } from '@/lib/contact'

export default function Footer() {
  const logo = useRef<HTMLAnchorElement>(null)
  const [signed, setSigned] = useState(false)
  useEffect(() => {
    const target = logo.current
    if (!target || !('IntersectionObserver' in window)) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || media.matches) return
        setSigned(true)
        observer.disconnect()
      },
      { threshold: 0.22 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-top">
        <span className="eyebrow">
          <span className="status-dot" /> Good things start with a conversation
        </span>
        <a className="back-top" href="#main">
          Back to top ↑
        </a>
      </div>
      <Reveal>
        <a className="footer-title" href="#inquiry">
          Let’s
          <br />
          <span>connect.</span>
          <Arrow />
        </a>
      </Reveal>
      <div className="footer-info">
        <p>
          Let’s build for the next billion. Co-create solutions that make digital life safer,
          simpler, and better for people today and the generations coming after us.
        </p>
        <div className="footer-email">
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <button onClick={copyEmail} aria-label="Copy email address">
            {copied ? 'Copied ✓' : 'Copy ↗'}
          </button>
          <span role="status" className="copy-status">
            {copyError
              ? 'Please use the email link to get in touch.'
              : copied
                ? 'Email address copied.'
                : ''}
          </span>
        </div>
      </div>
      <ContactForm />
      <Link
        href="/"
        ref={logo}
        className="footer-brand"
        data-ray-signed={signed}
        aria-label="Rayab home"
      >
        <span className="ray-footer-stage">
          <BrandWordmark className="footer-brand-wordmark ray-footer-ink" />
          <BrandWordmark className="footer-brand-wordmark ray-footer-plate" />
          <BrandWordmark className="footer-brand-wordmark ray-footer-transfer" />
        </span>
      </Link>
      <div className="footer-bottom">
        <div className="footer-socials">
          <a href="https://www.linkedin.com/in/kingakanni" target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a
            href="https://www.facebook.com/share/15mHvRNdcV/?mibextid=wwXIfr"
            target="_blank"
            rel="noreferrer"
          >
            Facebook ↗
          </a>
          <a href="https://wa.link/utm5le" target="_blank" rel="noreferrer">
            WhatsApp ↗
          </a>
        </div>
        <div className="footer-credit">
          <span>Made with intention, from NG.</span>
          <span>© {new Date().getFullYear()} Yusuff Ridwan</span>
        </div>
      </div>
    </footer>
  )
}
