import { expect, test } from '@playwright/test'

test('the homepage leads to the authored film, not the former dashboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const preview = page.getByRole('region', { name: 'What a city carries.' })
  await expect(preview.getByRole('img')).toBeVisible()
  await preview.getByRole('link', { name: 'Watch the film' }).click()
  await expect(page).toHaveURL(/\/ibadan$/)
  await expect(page.getByRole('heading', { level: 1, name: 'What a city carries.' })).toBeVisible()
  await page.getByRole('link', { name: 'Begin the film' }).click()
  await expect(page).toHaveURL(/#arrival$/)
  await expect(page.getByRole('heading', { name: 'What you could carry.' })).toBeVisible()
  await expect(page.locator('[data-film-movement]')).toHaveCount(5)
  await expect(page.locator('.ida-act-track')).toHaveCount(0)
})

test('Mapo deep-links, reverses angle, and distinguishes illustration from later records', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ibadan?chapter=mapo', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.ibf-issue')).toHaveText('03 / 05', { timeout: 15000 })
  const scene = page.locator('#mapo')
  await expect(scene.getByRole('heading', { name: 'What power looked over.' })).toBeVisible()
  await expect(scene.locator('[data-mapo-shot]')).toHaveAttribute('data-mapo-shot', 'street')
  await scene.getByRole('button', { name: /Look out from the hall/ }).click()
  await expect(scene.locator('[data-mapo-shot]')).toHaveAttribute('data-mapo-shot', 'veranda')
  await expect(scene.getByRole('button', { name: /Look out from the hall/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(scene.locator('.ibf-image--mapo')).toHaveCSS('opacity', '1')
  await expect(scene.locator('.ibf-image--mapo-street')).toHaveCSS('opacity', '0')
  await scene.getByText('See the two later archive views').click()
  await expect(scene.getByRole('link', { name: /1955–1960/ })).toBeVisible()
  await expect(scene.getByRole('link', { name: /1972/ })).toBeVisible()
  await expect(scene.getByText(/not evidence of the 1929 commissioning/)).toBeVisible()
})

test('the complete sourced chronology still opens and Escape restores focus', async ({ page }) => {
  await page.goto('/ibadan', { waitUntil: 'domcontentloaded' })
  const button = page.getByRole('button', { name: 'Transcript' })
  await expect(async () => {
    await button.click()
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 800 })
  }).toPass({ timeout: 12000 })
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'The reading room.' })).toBeVisible()
  await expect(dialog.locator('details')).toHaveCount(18)
  await dialog.getByRole('button', { name: /Open evidence/ }).click()
  await expect(dialog.getByRole('heading', { name: 'Evidence & sources.' })).toBeVisible()
  await expect(dialog.getByText(/not archive photographs/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(button).toBeFocused()
})

test('small touch screens present the story without motion or horizontal clipping', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(test.info().project.use.baseURL + '/ibadan', { waitUntil: 'domcontentloaded' })
  const hero = page.locator('.ibf-hero img.ibf-back')
  await expect
    .poll(() => hero.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.getByRole('link', { name: 'Begin the film' }).tap()
  await expect(page.getByRole('heading', { name: 'What you could carry.' })).toBeVisible()
  await expect(hero).toHaveCSS('transform', 'none')
  await context.close()
})

test('the complete five-movement story remains readable without JavaScript or WebGL', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto(test.info().project.use.baseURL + '/ibadan#water', {
    waitUntil: 'domcontentloaded',
  })
  await expect(page.getByRole('heading', { name: 'What we carry forward.' })).toBeVisible()
  await expect(page.getByText('A city made, and remade.')).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
  await context.close()
})
