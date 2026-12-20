import type { Page } from '@playwright/test'

// Give the driver a reliable window for input in a deliberately short intro.
// The automatic-release test below exercises the real, unmodified duration.
export async function extendIntroForInput(page: Page) {
  await page.addInitScript(() => {
    const original = window.setTimeout.bind(window)
    window.setTimeout = (handler, delay, ...args) =>
      original(handler, delay === 1450 ? 6500 : delay, ...args)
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
  })
}
