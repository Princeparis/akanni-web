import { expect as baseExpect, test } from '@playwright/test'

const expect = baseExpect.configure({ timeout: 25000 })

test.skip(process.env.VERCEL_ENV !== 'preview' || process.env.VERCEL_GIT_COMMIT_REF !== 'rayab-mapo-walk',
  'This entry exists only on the private preview build')
test.setTimeout(90000)

test('the homepage opens historical chapters and Mapo returns to its place in the timeline', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => sessionStorage.setItem('akanni-intro-seen', 'true'))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-intro')
  const index = page.getByRole('navigation', { name: 'Jump to a moment in Ibadan history' })
  await expect(index.getByRole('link')).toHaveCount(4)
  await index.getByRole('link', {name: /Mapo Hall/}).click()
  await expect(page.locator('main#main')).toHaveAttribute('data-chapter', 'mapo')
  await expect(page.locator('html')).not.toHaveAttribute('data-ray-turn')
  await page.getByRole('link', { name: 'Walk Mapo Hill on foot' }).click()
  await expect(page).toHaveURL(/edition=walk/)
  await page.getByRole('link', { name: 'Timeline', exact: true }).click()
  await expect(page.locator('main#main')).toHaveAttribute('data-chapter', 'mapo')
  await expect(page.getByRole('navigation', { name: 'Chronological timeline' })).toBeVisible()
})
