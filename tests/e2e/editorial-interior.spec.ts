import { expect, test } from '@playwright/test'
import { projects } from '../../src/data/projects'
import { tools } from '../../src/data/tools'
import { immersive } from '../../src/data/immersive'
import { studios } from '../../src/data/studios'

test.describe('editorial interior layouts', () => {
  test.use({ reducedMotion: 'reduce' })
  test.setTimeout(90_000)
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
  })

  for (const width of [390, 1440]) {
    test(`archive filtering and case handoff at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('.archive-editorial .project-card')).toHaveCount(projects.length)
      await page.getByRole('button', { name: /^Brand/ }).click()
      await expect(page.locator('.project-card')).toHaveCount(projects.filter(p => p.discipline === 'Brand').length)
      await page.getByRole('button', { name: /^All/ }).click()
      await expect(page.locator('.project-card')).toHaveCount(projects.length)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      await page.locator(`.project-art[data-ray-media="${projects[0].slug}"]`).click()
      await expect(page).toHaveURL(new RegExp(`/portfolio/${projects[0].slug}$`))
      await expect(page.locator(`.case-image[data-ray-media="${projects[0].slug}"]`)).toBeVisible()
      await expect(page.getByRole('heading', { name: 'The approach' })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      await expect(page.locator('.case-next')).toHaveAttribute('href', '/portfolio/' + projects[1].slug)
    })

    test(`playground catalogue remains navigable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/playground', { waitUntil: 'domcontentloaded' })
      await expect(page.locator('.editorial-experiment')).toHaveCount(tools.length + immersive.length + studios.length)
      await expect(page.locator('.experiment-card').first()).toHaveAttribute('href', '/playground/' + tools[0].slug)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
    })
  }
})
