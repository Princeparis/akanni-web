import { expect, test } from '@playwright/test'

test('homepage enters the Mapo scene preview', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const invite = page.getByRole('region', { name: 'What the hill can see.' })
  await invite.getByRole('link', { name: 'Enter the scene' }).click()
  await expect(page).toHaveURL(/\/ibadan$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Look up. Who gets seen?' }),
  ).toBeVisible()
})

test('the live 3D camera visits the street, veranda, and city', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ibadan?chapter=mapo', { waitUntil: 'domcontentloaded' })
  const available = await page.evaluate(
    () => !!document.createElement('canvas').getContext('webgl2'),
  )
  test.skip(!available, 'This test requires actual WebGL2.')
  await expect(page.locator('[data-mapo-webgl]')).toHaveAttribute('data-mapo-webgl', 'live', {
    timeout: 30_000,
  })
  await page.getByRole('button', { name: 'Climb to the veranda' }).click()
  await expect(page.locator('.mapo-canvas')).toHaveAttribute('data-mapo-camera', '2')
  await expect(page.getByRole('heading', { name: 'Cross the threshold.' })).toBeVisible()
  await page.getByRole('button', { name: 'Turn toward the city' }).click()
  await expect(page.locator('.mapo-canvas')).toHaveAttribute('data-mapo-camera', '3')
  await expect(page.getByRole('heading', { name: 'Look back. Who made the city?' })).toBeVisible()
  await expect(page.locator('.mapo-canvas canvas')).toHaveCount(1)
})

test('a Cocoa House deep link opens the actual transcript and S16 reference', async ({ page }) => {
  await page.goto('/ibadan?chapter=cocoa', { waitUntil: 'domcontentloaded' })
  const archive = page.getByRole('dialog', { name: 'The archive.' })
  const cocoa = archive.locator('#folio-cocoa')
  await expect(cocoa).toHaveAttribute('open', '')
  await expect(cocoa.getByRole('link', { name: /S16/ })).toHaveAttribute('href', /^https:/)
  await expect(archive.locator('details')).toHaveCount(18)
  await page.keyboard.press('Escape')
  await expect(archive).not.toBeVisible()
})

test('narrow touch screens still tell the story without WebGL', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.addInitScript(() => {
      const native = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        if (String(kind).includes('webgl')) return null
        return Reflect.apply(native, this, [kind, ...args])
      } as typeof native
    })
    await page.goto(test.info().project.use.baseURL + '/ibadan', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-mapo-webgl]')).toHaveAttribute('data-mapo-webgl', 'still')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await page.getByRole('button', { name: 'Climb to the veranda' }).tap()
    await expect(page.getByRole('heading', { name: 'Cross the threshold.' })).toBeVisible()
    await expect(page.locator('.mapo-background img')).toHaveAttribute(
      'src',
      '/ibadan/mapo/veranda.webp',
    )
  } finally {
    await context.close()
  }
})
