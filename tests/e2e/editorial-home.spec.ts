import { expect, test } from '@playwright/test'
test.setTimeout(90_000)
for (const width of [390, 1440]) {
  test(`editorial homepage is legible and retains the work, timeline and inquiry at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/', {waitUntil:'domcontentloaded'})
    await expect(page.getByRole('heading',{name:'Creative Engineer'})).toBeVisible()
    await expect(page.locator('.editorial-hero-film')).toBeVisible()
    await expect(page.getByRole('link',{name:'Explore selected work'})).toHaveAttribute('href','#work')
    await expect(page.locator('#work')).toBeVisible()
    await expect(page.getByRole('navigation',{name:'Jump to a moment in Ibadan history'}).getByRole('link')).toHaveCount(4)
    await expect(page.getByRole('link',{name:'Open the visual diary'})).toHaveAttribute('href','/gallery')
    await expect(page.getByRole('region',{name:'Send an inquiry'})).toBeVisible()
    // Ensure the large hero type does not cause sideways page scrolling.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1)).toBe(true)
    await page.getByRole('button',{name:'A little about you'}).click()
    // Unauthorized form submission never occurs; check the existing validation.
    await expect(page.locator('#inquiry [aria-invalid="true"]').first()).toBeVisible()
  })
}
