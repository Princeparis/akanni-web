import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('akanni-intro-seen', 'true')
    const native = window.setTimeout.bind(window)
    window.setTimeout = (fn, delay, ...args) => native(fn, delay === 1955 ? 12000 : delay, ...args)
  })
})

test('portfolio links splice both destination frames and release the new page', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
  await page.evaluate(() => {
    const phases: string[] = []
    const observe = new MutationObserver(() => {
      const film = document.querySelector('[data-ray-splice]')
      if (!film) return
      const phase = film.getAttribute('data-ray-splice') || ''
      if (phases.at(-1) !== phase) phases.push(phase)
      document.documentElement.dataset.testSplice = phases.join(',')
      document.documentElement.dataset.testDestination =
        film.querySelector('strong')?.textContent || ''
    })
    observe.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-ray-splice'],
    })
  })
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .locator('a[href="/gallery"]')
    .click()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(page.getByTestId('ray-splice')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-test-splice', /close,(hold,)?open/)
  await expect(page.locator('html')).toHaveAttribute('data-test-destination', 'Visual diary')
  await expect(page.locator('main')).toBeFocused()
  await page.goBack({ waitUntil: 'commit' })
  await expect(page.getByTestId('ray-splice')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('hash links and reduced-motion navigation bypass the splice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.querySelector('[data-ray-splice]'))
        document.documentElement.dataset.testSplice = 'played'
    }).observe(document, { subtree: true, childList: true })
  })
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await nav.locator('a[href="/gallery"]').click()
  await expect(page).toHaveURL(/\/gallery$/)
  await nav.locator('a[href="/#about"]').click()
  await expect(page).toHaveURL(/\/#about$/)
  await expect(page.locator('html')).not.toHaveAttribute('data-test-splice', 'played')
})

test('the touch splice fits a narrow viewport and hands focus to the page', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    baseURL: test.info().project.use.baseURL,
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => {
      sessionStorage.setItem('akanni-intro-seen', 'true')
      const native = window.setTimeout.bind(window)
      window.setTimeout = (fn, delay, ...args) =>
        native(fn, delay === 1955 ? 12000 : delay, ...args)
    })
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
    await page.evaluate(() => {
      new MutationObserver((_, observer) => {
        const film = document.querySelector('[data-ray-splice]')
        if (!film) return
        document.documentElement.dataset.testSpliceWidth = String(
          film.getBoundingClientRect().width,
        )
        observer.disconnect()
      }).observe(document, { subtree: true, childList: true })
    })
    await page.locator('.ray-header-brand').tap()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByTestId('ray-splice')).toHaveCount(0)
    const viewport = await page.evaluate(() => innerWidth)
    await expect(page.locator('html')).toHaveAttribute('data-test-splice-width', String(viewport))
    await expect(page.locator('main')).toBeFocused()
  } finally {
    await context.close()
  }
})
