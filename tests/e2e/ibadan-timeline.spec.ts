import { expect, test } from '@playwright/test'
test.setTimeout(90_000)

test('chronology exposes and navigates to all 18 historical moments from the experience stage', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    })
  })
  await page.goto('/ibadan?edition=timeline', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('main#main')).toHaveAttribute('data-ibadan-mode', 'still', {
    timeout: 25000,
  })
  const timeline = page.getByRole('navigation', { name: 'Chronological timeline' })
  await expect(timeline).toBeVisible()
  await expect(timeline.locator('.ib-chronology-rail a')).toHaveCount(18)
  const dates = await timeline
    .locator('.ib-chronology-rail a')
    .evaluateAll((links) =>
      links.map((link) => new URL((link as HTMLAnchorElement).href).searchParams.get('chapter')),
    )
  expect(dates).toEqual([
    'origins',
    'arrival',
    'command',
    'osogbo',
    'learning',
    'ijaiye',
    'efunsetan',
    'kiriji',
    'agreement',
    'rail',
    'mapo',
    'university',
    'wntv',
    'mbari',
    'crisis',
    'cocoa',
    'state',
    'water',
  ])
  await timeline.locator('a[href$="chapter=rail"]').click()
  await expect(page).toHaveURL(/chapter=rail/)
  await expect(page.locator('main')).toHaveAttribute('data-chapter', 'rail')
  await expect(timeline.locator('[aria-current=step]')).toContainText('1898–1901')
  await timeline.locator('a[href$="chapter=wntv"]').click()
  await expect(page).toHaveURL(/chapter=wntv/)
  await expect(page.locator('main')).toHaveAttribute('data-chapter', 'wntv')
  await expect(timeline.locator('[aria-current=step]')).toContainText('1959')
  await page.goBack()
  await expect(page.locator('main')).toHaveAttribute('data-chapter', 'rail')
})

test('WNTV controls move a real WebGL camera through three distinct stations', async ({ page }) => {
  await page.goto('/ibadan?edition=timeline&chapter=wntv', { waitUntil: 'domcontentloaded' })
  const main = page.locator('main#main')
  await expect(main).toHaveAttribute('data-ibadan-mode', /live|still/, { timeout: 30_000 })
  test.skip((await main.getAttribute('data-ibadan-mode')) !== 'live', 'WebGL unavailable')
  await page.getByRole('button', { name: 'Trace the signal' }).click()
  const canvas = page.locator('.ib-canvas')
  const camera = await canvas.getAttribute('data-signal-camera')
  expect(camera).toBeTruthy()
  await page.getByRole('button', { name: 'Control', exact: true }).click()
  await expect(canvas).not.toHaveAttribute('data-signal-camera', camera!)
  const control = await canvas.getAttribute('data-signal-camera')
  await page.getByRole('button', { name: 'Receiver', exact: true }).click()
  await expect(canvas).not.toHaveAttribute('data-signal-camera', control!)
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', /Household receiver/)
  await page.getByRole('button', { name: 'Close signal study' }).click()
  await expect(canvas).not.toHaveAttribute('data-signal-camera')
})

test('mobile and no-WebGL visitors can read and use the historical timeline', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  try {
    const page = await ctx.newPage()
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value(this: HTMLCanvasElement, kind: string, ...options: unknown[]) {
          if (kind === 'webgl' || kind === 'webgl2') return null
          return Reflect.apply(original, this, [kind, ...options])
        },
      })
    })
    await page.goto(test.info().project.use.baseURL + '/ibadan?edition=timeline&chapter=wntv', {
      waitUntil: 'domcontentloaded',
    })
    await expect(page.locator('main#main')).toHaveAttribute('data-ibadan-mode', 'still', {
      timeout: 30000,
    })
    await expect(page.getByRole('navigation', { name: 'Chronological timeline' })).toBeVisible()
    await page.getByRole('button', { name: 'Trace the signal' }).tap()
    await page.getByRole('button', { name: 'Receiver', exact: true }).tap()
    await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', /Household receiver/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  } finally {
    await ctx.close()
  }
})
