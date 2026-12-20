import type { Page } from '@playwright/test'
import {
  INTRO_PRIME_BUDGET,
  INTRO_RELEASE_WATCHDOG_MS,
} from '../../../src/components/intro-bootstrap'

// The browser driver and app compete for CPU on CI. Keep the real animation
// duration, but leave time to reliably inspect the pre-hydration boundary.
export async function extendPrimeForTest(page: Page, testingDelay = 12000) {
  await page.addInitScript(
    ({ budget, testingDelay }) => {
      const original = window.setTimeout.bind(window)
      window.setTimeout = (handler, delay, ...args) =>
        original(handler, delay === budget ? testingDelay : delay, ...args)
    },
    { budget: INTRO_PRIME_BUDGET, testingDelay },
  )
}

// Give the driver a reliable window for input in a deliberately short intro.
// The automatic-release test below exercises the real, unmodified duration.
export async function extendIntroForInput(page: Page) {
  await extendPrimeForTest(page)
  await page.addInitScript((watchdog) => {
    const original = window.setTimeout.bind(window)
    window.setTimeout = (handler, delay, ...args) =>
      original(handler, delay === watchdog ? 6500 : delay, ...args)
    const addStyles = () => {
      if (!document.head) return false
      const style = document.createElement('style')
      style.textContent = '.ray-intro-clock { animation-duration: 6s !important; }'
      document.head.append(style)
      return true
    }
    if (!addStyles()) {
      const observer = new MutationObserver(() => {
        if (addStyles()) observer.disconnect()
      })
      observer.observe(document, { childList: true, subtree: true })
    }
  }, INTRO_RELEASE_WATCHDOG_MS)
}
