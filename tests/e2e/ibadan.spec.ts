import { expect, test } from '@playwright/test'

test('direct entry opens a source-led archive and exposes a complete text edition', async ({
  page,
}) => {
  await page.goto('/ibadan', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Ìbàdàn.' })).toBeVisible()
  await expect(page.locator('.ray-intro')).toHaveCount(0)
  await page.getByRole('button', { name: 'Read the archive' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'The reading room.' })).toBeVisible()
  await expect(dialog.locator('details')).toHaveCount(18)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.getByRole('button', { name: 'Read the archive' })).toBeFocused()
})

test('the homepage atlas goes straight to the chosen chapter and Mapo has two dated visual references', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const stop = page.getByRole('button', { name: /1929/ })
  await expect(async () => {
    await stop.click()
    await expect(stop).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 })
  }).toPass()
  const enter = page.getByRole('link', { name: 'Enter the Ibadan story' })
  await expect(enter).toHaveAttribute('href', '/ibadan?chapter=mapo')
  await enter.click()
  await expect(page).toHaveURL(/\/ibadan\?chapter=mapo$/)
  await expect(page.getByRole('heading', { name: 'Authority on the hill' })).toBeVisible()
  const insights = page.locator('.ida-sights')
  await insights.getByRole('button', { name: /Look from above/ }).click()
  await expect(insights.getByRole('link', { name: /1955–1960/ })).toBeVisible()
  await insights.getByRole('button', { name: /Look out from the hall/ }).click()
  await expect(insights.getByRole('link', { name: /1972/ })).toBeVisible()
  await page.getByRole('button', { name: 'Evidence & sources' }).click()
  await expect(
    page.getByRole('dialog').getByText(/Neither record depicts the 1929 commissioning/),
  ).toBeVisible()
})

test('an unavailable WebGL context leaves navigation, evidence and text working', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
      return Reflect.apply(original, this, [type, ...args])
    } as typeof original
  })
  await page.goto('/ibadan?chapter=arrival', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('status')).toContainText('3D unavailable')
  await expect(page.getByRole('heading', { name: /A place to begin again/i })).toBeVisible()
  const household = page.locator('.ida-sights').getByRole('button', { name: /Enter a household/ })
  await household.click()
  await expect(household).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(/fictional composite|creative composite/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Next chapter' }).click()
  await expect(page).toHaveURL(/chapter=command$/)
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await expect(household).toBeVisible()
})

test('mobile chapter, actions and transport fit at 320px', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(test.info().project.use.baseURL + '/ibadan?chapter=wntv', {
    waitUntil: 'domcontentloaded',
  })
  await expect(
    page.locator('.ida-sights').getByRole('button', { name: /Follow the signal/ }),
  ).toBeVisible()
  await page
    .locator('.ida-sights')
    .getByRole('button', { name: /Follow the signal/ })
    .tap()
  await expect(page.locator('.ida-field-note')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await context.close()
})

test('supported WebGL changes the scene and camera at a viewpoint', async ({ page }) => {
  await page.goto('/ibadan?chapter=mapo', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ida-screen')).toHaveAttribute('data-render', /ready|fallback/, {
    timeout: 15000,
  })
  test.skip(
    (await page.locator('.ida-screen').getAttribute('data-render')) !== 'ready',
    'No functioning WebGL on this runner',
  )
  await expect(page.locator('.ida-canvas')).toHaveAttribute('data-world', 'mapo')
  await page
    .locator('.ida-sights')
    .getByRole('button', { name: /Look out from the hall/ })
    .click()
  await expect(page.locator('.ida-canvas')).toHaveAttribute('data-camera', '2')
  await page.getByRole('button', { name: 'Turn scene right' }).click()
  await expect(page.locator('.ida-canvas')).toHaveAttribute('data-camera', 'turned')
  await page.getByRole('button', { name: 'Recenter scene' }).click()
  await expect(page.locator('.ida-canvas')).toHaveAttribute('data-camera', 'overview')
  await page.getByRole('button', { name: 'Next chapter' }).click()
  await expect(page.locator('.ida-canvas')).toHaveAttribute('data-world', 'university')
})
