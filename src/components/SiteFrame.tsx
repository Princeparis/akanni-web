'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'
import { isStandaloneExperience } from './site-routes'

export default function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const standalone = isStandaloneExperience(pathname)
  return standalone ? (
    children
  ) : (
    <>
      <Header />
      {children}
      <Footer />
    </>
  )
}
