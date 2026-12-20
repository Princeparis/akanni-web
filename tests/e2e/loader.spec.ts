import { test, expect } from '@playwright/test'

test('the Rayab sequence releases the page and does not replay within the session', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const intro = page.getByTestId('brand-intro')
  await expect(intro).toBeVisible()
  await expect(intro.locator('.ray-intro-mark path')).toHaveCount(2)
  await expect(page.locator('.site-content')).toHaveAttribute('inert', '')
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
  await expect(intro).toHaveCount(0, { timeout: 3000 })
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert', '')
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden')
  await expect(page.locator('.ray-header-brand')).toHaveAttribute('data-ray-ready', 'true')
  await expect(page.getByRole('heading', { name: 'Creative Engineer' })).toBeVisible()
  await expect(page.locator('.footer-brand')).toHaveAttribute('data-ray-signed', 'false')
  await page.locator('.footer-brand').scrollIntoViewIfNeeded()
  await expect(page.locator('.footer-brand')).toHaveAttribute('data-ray-signed', 'true')
  await expect(page.locator('.footer-brand-wordmark path').first()).toHaveCSS(
    'animation-name',
    'ray-footer-type',
  )
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(intro).toHaveCount(0)
  expect(errors).toEqual([])
})

test('keyboard users can skip, and the focus returns to content', async ({ page }) => {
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
  await expect(page.locator('.footer-brand-wordmark path').first()).toHaveCSS(
    'animation-name',
    'none',
  )
})

test('switching to reduced motion during the intro releases the page', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByTestId('brand-intro')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('.site-content')).not.toHaveAttribute('inert', '')
})

test('mobile portrait and landscape keep the skip control usable', async ({ browser }) => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      baseURL: test.info().project.use.baseURL,
    })
    const page = await context.newPage()
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const skip = page.getByRole('button', { name: 'Skip intro' })
    await expect(skip).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await skip.tap()
    await expect(page.getByTestId('brand-intro')).toHaveCount(0)
    await context.close()
  }
})

test('deep links bypass the intro, as do standalone experiences', async ({ page }) => {
  await page.goto('/#work')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await page.goto('/ibadan')
  await expect(page.getByTestId('brand-intro')).toHaveCount(0)
  await expect(page.locator('.site-header, .site-footer')).toHaveCount(0)
})
