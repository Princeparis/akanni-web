import { test, expect } from '@playwright/test'
import { extendIntroForInput, extendPrimeForTest } from './support/ray-intro'

test('the Rayab sequence releases the page and does not replay within the session', async ({
  page,
}) => {
  await extendPrimeForTest(page)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const intro = document.querySelector('.ray-intro')
      if (!intro) return
      document.documentElement.dataset.rayObserved = JSON.stringify({
        paths: intro.querySelectorAll('.ray-intro-mark path').length,
        wordmarkPaths: intro.querySelectorAll('.ray-contact-wordmark path').length,
        contactPrints: intro.querySelectorAll('.ray-contact-print').length,
        inert: document.querySelector('.site-content')?.hasAttribute('inert'),
        overflow: getComputedStyle(document.documentElement).overflow,
      })
      observer.disconnect()
    })
    observer.observe(document, { childList: true, subtree: true })
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const intro = page.getByTestId('brand-intro')
  await expect(page.locator('html')).toHaveAttribute(
    'data-ray-observed',
    '{"paths":2,"wordmarkPaths":6,"contactPrints":2,"inert":true,"overflow":"hidden"}',
  )
  await expect(intro).toHaveCount(0, { timeout: 7000 })
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert', '')
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden')
  await expect(page.locator('.ray-header-brand')).toHaveAttribute('data-ray-ready', 'true')
  await expect(page.getByRole('heading', { name: 'Creative Engineer' })).toBeVisible()
  await expect(page.locator('.footer-brand')).toHaveAttribute('data-ray-signed', 'false')
  await page.locator('.footer-brand').scrollIntoViewIfNeeded()
  await expect(page.locator('.footer-brand')).toHaveAttribute('data-ray-signed', 'true')
  await expect(page.locator('.ray-footer-ink')).toHaveCSS('animation-name', 'ray-press-print')
  await page.reload({ waitUntil: 'commit' })
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1', {
    timeout: 12000,
  })
  await expect(intro).toHaveCount(0)
  expect(errors).toEqual([])
})

test('a cold visit is covered before the application scripts hydrate', async ({ page }) => {
  await extendPrimeForTest(page, 6000)
  let releaseScripts = () => {}
  const holdScripts = new Promise<void>((resolve) => {
    releaseScripts = resolve
  })
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await holdScripts
    await route.continue()
  })
  try {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('html')).toHaveAttribute('data-ray-intro', 'primed', {
      timeout: 4500,
    })
    await expect(page.locator('.site-content')).toHaveCSS('visibility', 'hidden', { timeout: 4500 })
    await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  } finally {
    releaseScripts()
  }
  await expect(page.getByRole('heading', { name: 'Creative Engineer' })).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-intro', /.+/)
})

test('blocked hydration releases the cover without a late intro', async ({ page }) => {
  await extendPrimeForTest(page, 6000)
  let releaseScripts = () => {}
  const holdScripts = new Promise<void>((resolve) => {
    releaseScripts = resolve
  })
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await holdScripts
    await route.continue()
  })
  try {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('.site-content')).toHaveCSS('visibility', 'hidden', { timeout: 4500 })
    await expect(page.getByRole('heading', { name: 'Creative Engineer' })).toBeVisible({
      timeout: 9000,
    })
    await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  } finally {
    releaseScripts()
  }
  await page.waitForLoadState('load')
  await expect(page.locator('.ray-header-brand')).toHaveAttribute('data-ray-ready', 'true')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
})

test('JavaScript disabled leaves the portfolio visible', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: test.info().project.use.baseURL,
  })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Creative Engineer' })).toBeVisible({
      timeout: 9000,
    })
    await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  } finally {
    await context.close()
  }
})

test('keyboard users can skip, and the focus returns to content', async ({ page }) => {
  await extendIntroForInput(page)
  await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
  await expect(page.getByTestId('brand-intro')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('main')).toBeFocused()
})

test('reduced motion skips the intro and header and footer motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert', '')
  await expect(page.locator('.header-brand-mark path').last()).toHaveCSS('animation-name', 'none')
  await page.locator('.footer-brand').scrollIntoViewIfNeeded()
  await expect(page.locator('.ray-footer-ink')).toHaveCSS('animation-name', 'none')
})

test('switching to reduced motion during the intro releases the page', async ({ page }) => {
  await extendIntroForInput(page)
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByTestId('brand-intro')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert', '')
})

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
]) {
  test(`the skip control fits and responds to touch at ${width}×${height}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      baseURL: test.info().project.use.baseURL,
    })
    try {
      const page = await context.newPage()
      await extendIntroForInput(page)
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      const skip = page.getByRole('button', { name: 'Skip intro' })
      await expect(skip).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      await skip.tap()
      await expect(page.getByTestId('brand-intro')).toHaveCount(0)
      await expect(page.locator('main')).toBeFocused()
    } finally {
      await context.close()
    }
  })
}

test('deep links bypass the intro, as do standalone experiences', async ({ page }) => {
  await page.goto('/#work')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await page.goto('/ibadan')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('.site-header, .site-footer')).toHaveCount(0)
})
