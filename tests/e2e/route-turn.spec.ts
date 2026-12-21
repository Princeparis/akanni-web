import { expect as baseExpect, test } from '@playwright/test'

const expect = baseExpect.configure({ timeout: 12_000 })
test.setTimeout(60_000)

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
})

test('the actual destination splices over a fully opaque outgoing page', async ({ page }) => {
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
          document.documentElement.dataset.testOldOpacity = getComputedStyle(
            document.documentElement,
            '::view-transition-old(root)',
          ).opacity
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
  await expect(page.locator('html')).toHaveAttribute('data-test-animation', 'ray-splice-register')
  await expect(page.locator('html')).toHaveAttribute('data-test-clip', 'none')
  await expect(page.locator('html')).toHaveAttribute('data-test-route', '/gallery')
  await expect(page.locator('html')).toHaveAttribute('data-test-depth', 'ray-splice-hold')
  await expect(page.locator('html')).toHaveAttribute('data-test-old-opacity', '1')
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  await expect(page.locator('main')).toBeFocused()
  await page.goBack({ waitUntil: 'commit' })
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  await page.goForward({ waitUntil: 'commit' })
  await expect(page).toHaveURL(/\/gallery$/)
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

test('the original image carries from a project tile into its real case cover', async ({
  page,
}) => {
  await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ray-header-stage')).toHaveAttribute('data-ray-impression', '1')
  const source = page.locator('.project-art[data-ray-media]').first()
  await source.scrollIntoViewIfNeeded()
  const href = await source.getAttribute('href')
  await source.locator('img').evaluate((img: HTMLImageElement) => img.decode())
  await page.evaluate(() => {
    const native = document.startViewTransition.bind(document)
    document.startViewTransition = (update) => {
      const animation = native(update)
      void animation.ready
        .then(() => {
          document.documentElement.dataset.testShared =
            document.querySelector<HTMLElement>('.case-image[data-ray-registered]')?.dataset
              .rayMedia ?? 'none'
          document.documentElement.dataset.testMediaAnimation = getComputedStyle(
            document.documentElement,
            '::view-transition-old(ray-media)',
          ).animationName
        })
        .catch(() => {})
      return animation
    }
  })
  await source.click()
  await expect(page).toHaveURL(href!)
  await expect(page.locator('html')).toHaveAttribute('data-test-shared', href!.split('/').pop()!)
  await expect(page.locator('html')).toHaveAttribute(
    'data-test-media-animation',
    'ray-splice-picture-old',
  )
  await expect(page.locator('[data-ray-registered]')).toHaveCount(0)
  await expect(page.locator('main')).toBeFocused()
})
