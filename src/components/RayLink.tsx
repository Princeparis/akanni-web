'use client'

import Link from 'next/link'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { useSpliceNavigation } from './RouteSplice'

type Props = ComponentPropsWithoutRef<typeof Link>

const RayLink = forwardRef<HTMLAnchorElement, Props>(function RayLink(
  { href, replace, scroll, onNavigate, ...props },
  ref,
) {
  const begin = useSpliceNavigation()
  return (
    <Link
      {...props}
      ref={ref}
      href={href}
      replace={replace}
      scroll={scroll}
      onNavigate={(event) => {
        let prevented = false
        onNavigate?.({
          preventDefault: () => {
            prevented = true
            event.preventDefault()
          },
        })
        if (!prevented && typeof href === 'string' && begin(href, { replace, scroll })) {
          event.preventDefault()
        }
      }}
    />
  )
})

export default RayLink
