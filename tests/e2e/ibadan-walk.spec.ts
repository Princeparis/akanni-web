import { expect, test } from '@playwright/test'

test('Mapo preview scroll moves the same 3D camera forward and back', async ({ page }) => {
  await page.goto('/ibadan?edition=walk')
  const stage = page.locator('.walk-scene')
  await expect(page.locator('.ib-walk')).toHaveAttribute('data-mode', 'live', { timeout: 30_000 })
  await expect.poll(() => stage.getAttribute('data-position')).not.toBeNull()
  const z = async () => Number((await stage.getAttribute('data-position'))?.split(',')[2])
  const seek = async (progress: number) =>
    page.evaluate((p) => {
      const track = document.querySelector<HTMLElement>('.walk-track')!
      window.scrollTo(0, (track.offsetHeight - innerHeight) * p)
    }, progress)
  const start = await z()
  await seek(0.5)
  await expect.poll(z, { timeout: 20_000 }).toBeLessThan(start - 10)
  const uphill = await z()
  await seek(0.14)
  await expect.poll(z, { timeout: 20_000 }).toBeGreaterThan(uphill + 5)
  await expect(stage.locator('canvas')).toHaveCount(1)
})

test('the still view presents an explicit exit if WebGL is not available', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
    } as typeof original
  })
  await page.goto('/ibadan?edition=walk')
  await expect(page.getByText('Still view · 3D unavailable')).toBeVisible()
  await page.getByRole('link', { name: 'Read the study' }).click()
  await expect(page.locator('#walk-reading')).toBeInViewport()
})
