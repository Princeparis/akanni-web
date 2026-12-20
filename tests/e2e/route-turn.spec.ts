import { expect as baseExpect, test } from '@playwright/test'

const expect = baseExpect.configure({ timeout: 12_000 })
test.setTimeout(60_000)

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
})

test('the actual pages trade depth without a clipping mask', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
  await page.evaluate(() => {
    const native = document.startViewTransition.bind(document)
    document.startViewTransition = (update) => {
      const animation = native(update)
      void animation.ready
        .then(() => {
          document.documentElement.dataset.testClip = getComputedStyle(
            document.documentElement,
            '::view-transition-new(root)',
          ).clipPath
          document.documentElement.dataset.testDepth = getComputedStyle(
            document.documentElement,
            '::view-transition-old(root)',
          ).animationName
          document.documentElement.dataset.testRoute = location.pathname
          document.documentElement.dataset.testAnimation = getComputedStyle(
            document.documentElement,
            '::view-transition-new(root)',
          ).animationName
        })
        .catch(() => {})
      return animation
    }
  })
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .locator('a[href="/gallery"]')
    .click()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(page.locator('html')).toHaveAttribute('data-test-animation', 'ray-depth-far')
  await expect(page.locator('html')).toHaveAttribute('data-test-clip', 'none')
  await expect(page.locator('html')).toHaveAttribute('data-test-route', '/gallery')
  await expect(page.locator('html')).toHaveAttribute('data-test-depth', 'ray-depth-near')
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  await expect(page.locator('main')).toBeFocused()
  await page.goBack({ waitUntil: 'commit' })
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  expect(errors).toEqual([])
})

test('reduced motion and hash links navigate without turning the page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    new MutationObserver(() => {
      if (document.documentElement.hasAttribute('data-ray-turn'))
        document.documentElement.dataset.testTurn = 'played'
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ray-turn'] })
  })
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await nav.locator('a[href="/gallery"]').click()
  await expect(page).toHaveURL(/\/gallery$/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await nav.locator('a[href="/#about"]').click()
  await expect(page).toHaveURL(/\/#about$/)
  await expect(page.locator('html')).not.toHaveAttribute('data-test-turn', 'played')
})

test('the reverse turn fits a narrow touch viewport and restores focus', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    baseURL: test.info().project.use.baseURL,
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
    await page.evaluate(() => {
      new MutationObserver(() => {
        const direction = document.documentElement.dataset.rayTurn
        if (direction) document.documentElement.dataset.testDirection = direction
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ray-turn'] })
    })
    await page.locator('.ray-header-brand').tap()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('html')).toHaveAttribute('data-test-direction', 'return')
    await expect(page.locator('main')).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally {
    await context.close()
  }
})

test('Escape skips motion without losing the keyboard navigation', async ({ page }) => {
  await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
  await page.locator('.ray-header-brand').focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  await expect(page.locator('main')).toBeFocused()
})
