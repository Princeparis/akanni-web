import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
})

test('the header keys itself in and replays on hover and keyboard focus without changing its link', async ({
  page,
}) => {
  await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
  const link = page.locator('.ray-header-brand')
  const stage = link.locator('.ray-header-stage')
  await expect(link).toHaveAccessibleName('Rayab home')
  await expect(link).toHaveAttribute('href', '/')
  await expect(stage).toHaveAttribute('data-ray-impression', '1')
  await expect(stage.locator('.ray-header-register')).toHaveCSS(
    'animation-name',
    'ray-index-register',
  )
  await expect(stage.locator('.header-brand-mark path').last()).toHaveCSS(
    'animation-name',
    'ray-index-key',
  )
  await link.hover()
  await expect(stage).toHaveAttribute('data-ray-impression', '2')
  await page.mouse.move(450, 180)
  await page.getByRole('link', { name: 'Skip to content' }).focus()
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  await expect(stage).toHaveAttribute('data-ray-impression', '3')
})

test('the footer runs contact, transfer and ink layers once when it enters view', async ({
  page,
}) => {
  await page.goto('/portfolio')
  const footerLogo = page.locator('.footer-brand')
  await expect(footerLogo).toHaveAttribute('data-ray-signed', 'false')
  await footerLogo.scrollIntoViewIfNeeded()
  await expect(footerLogo).toHaveAttribute('data-ray-signed', 'true')
  await expect(footerLogo.locator('.ray-footer-plate')).toHaveCSS(
    'animation-name',
    'ray-press-plate',
  )
  await expect(footerLogo.locator('.ray-footer-transfer')).toHaveCSS(
    'animation-name',
    'ray-press-travel',
  )
  await expect(footerLogo.locator('.ray-footer-ink')).toHaveCSS('animation-name', 'ray-press-print')
  await expect(footerLogo.locator('.ray-footer-ink')).toHaveAttribute('viewBox', '0 0 1283 238')
  await expect(footerLogo.locator('.ray-footer-ink')).toHaveCSS('opacity', '1')
  await page.evaluate(() => window.scrollTo(0, 0))
  await footerLogo.scrollIntoViewIfNeeded()
  await expect(footerLogo).toHaveAttribute('data-ray-signed', 'true')
})

test('both brand SVGs stay static and visible with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/portfolio')
  await page.locator('.ray-header-brand').hover()
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '0')
  const footerLogo = page.locator('.footer-brand')
  await footerLogo.scrollIntoViewIfNeeded()
  await expect(footerLogo.locator('.ray-footer-ink')).toHaveCSS('animation-name', 'none')
  await expect(footerLogo.locator('.ray-footer-ink')).toHaveCSS('opacity', '1')
})

test('touch view gets the header impression automatically and the footer on scroll', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    baseURL: test.info().project.use.baseURL,
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
    await page.goto('/portfolio')
    await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
    const footerLogo = page.locator('.footer-brand')
    await footerLogo.scrollIntoViewIfNeeded()
    await expect(footerLogo).toHaveAttribute('data-ray-signed', 'true')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally {
    await context.close()
  }
})
