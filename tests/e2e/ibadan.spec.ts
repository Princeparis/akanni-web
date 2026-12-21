import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
const { acts, chapters, models, sources } = JSON.parse(
  readFileSync(new URL('../../src/components/ibadan/folds/edition.json', import.meta.url), 'utf8'),
) as typeof import('../../src/components/ibadan/folds/edition.json')
const historicalSource = new Set(sources.map(source => source.id))

test('manifest has six acts, 18 chapters, 58 poses and resolved references', () => {
  expect(acts.map(act => act.chapterIds).flat()).toEqual(chapters.map(chapter => chapter.id))
  expect(new Set(chapters.map(chapter => chapter.id)).size).toBe(18)
  expect(chapters.flatMap(chapter => chapter.states)).toHaveLength(58)
  expect(chapters.flatMap(chapter => [...chapter.historicalClaims, ...(chapter.supplementalClaims ?? [])])).toHaveLength(62)
  expect(models).toHaveLength(30)
  chapters.forEach((chapter, i) => {
    expect(chapter.nextId).toBe(chapters[i + 1]?.id ?? null)
    for (const source of chapter.sourceIds) expect(historicalSource.has(source)).toBe(true)
    for (const model of chapter.assetIds) expect(models.find(item => item.id === model)).toBeTruthy()
  })
})

test('the homepage invitation enters the new cloth cover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const invitation = page.getByRole('region', { name: /a city in the folds/i })
  await invitation.getByRole('link', { name: /lift the hem/i }).click()
  await expect(page).toHaveURL(/\/ibadan$/)
  await expect(page.getByRole('heading',{level:1,name:'ÌBÀDÀN'})).toBeVisible()
  await page.getByRole('button',{name:/Lift the hem/}).click()
  await expect(page.locator('[data-pose=cover-1]')).toBeVisible()
  await page.getByRole('button',{name:/Step onto the ridge/}).click()
  await expect(page).toHaveURL(/chapter=origins/)
})

test('the two Mapo date layers and the maker records are reachable, and live registration is within 6 px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ibadan?chapter=mapo')
  await expect(page.locator('[data-pose=mapo-01]')).toBeVisible()
  await expect(page.getByText('14 July 1925',{exact:false}).first()).toBeVisible()
  await page.getByRole('button',{name:/See the completed hall/}).click()
  await expect(page.locator('[data-pose=mapo-02]')).toBeVisible()
  await page.getByRole('button',{name:/Bring the cloth forward/}).click()
  await page.getByRole('button',{name:/Align the pillars/}).click()
  await expect(page.locator('[data-pose=mapo-04]')).toBeVisible()
  const mode=await page.locator('.ibadan-folds').getAttribute('data-ibadan-mode')
  if(mode==='live'){
    const alignment=await page.locator('.ib-canvas').getAttribute('data-alignment')
    expect(alignment).not.toBeNull()
    expect(Number(alignment)).toBeLessThanOrEqual(6)
    await expect(page.locator('.ib-canvas canvas')).toHaveCount(1)
  }
  await page.getByRole('button',{name:/Turn the hem/}).click()
  await expect(page.getByRole('link',{name:/Madame Samuroh \/ Smithsonian/})).toBeVisible()
  await page.getByRole('button',{name:'Previous view'}).click()
  await expect(page.locator('[data-pose=mapo-04]')).toBeVisible()
})

test('Cocoa reader contains S16, all 18 chapters, and history is restored', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ibadan?chapter=cocoa&view=read&edition=1')
  const panel=page.getByRole('dialog',{name:'Reading edition'})
  await expect(panel).toBeVisible()
  const cocoa=panel.locator('#ib-folio-cocoa')
  await cocoa.getByText(/Source records/).click()
  await expect(cocoa.getByRole('link',{name:/S16/})).toHaveAttribute('href',/^https:/)
  await expect(panel.getByRole('navigation')).toHaveCount(0)
  const index=panel.getByRole('region',{name:'All 18 chapters'})
  await expect(index.getByRole('link',{name:'See scene ↗'})).toHaveCount(18)
  await index.getByRole('link',{name:/A building you can wear/}).click()
  await expect(page).toHaveURL(/chapter=mapo&view=read&edition=1/)
  await page.goBack()
  await expect(panel.locator('#ib-folio-cocoa')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).not.toBeVisible()
})

test('narrow touch viewport stays usable in the still edition', async ({ browser, baseURL }) => {
  const context=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  try{
    const page=await context.newPage()
    await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        return String(kind).includes('webgl')?null:Reflect.apply(original,this,[kind,...args])
      } as typeof original
    })
    await page.goto(baseURL+'/ibadan?chapter=wntv')
    await expect(page.locator('[data-ibadan-mode=still]')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await page.getByRole('button',{name:/Tune the set/}).tap()
    await expect(page.locator('[data-pose=wntv-02]')).toBeVisible()
    const still=page.locator('.ib-stage-image img')
    await expect(still).toHaveAttribute('src',/\/ibadan\/folds\/wntv-1\.webp$/)
    await expect.poll(()=>still.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }finally{await context.close()}
})

test('only missing Yorùbá clusters use the embedded fallback', async ({ page }) => {
  await page.goto('/ibadan')
  await page.locator('.ibadan-folds:not([data-ibadan-mode=loading])').waitFor()
  await page.evaluate(async () => {
    const root = document.querySelector('.ibadan-folds')!
    const probes = [
      ['folds-font-title', 'h1', 'ÌBÀDÀN'],
      ['folds-font-body', 'p', 'Yorùbá'],
      ['folds-font-marks', 'p', 'Ẹ ẹ́ Ọ ọ̀ Ṣ ṣ'],
      ['folds-font-display-marks', 'h2', 'Ẹ ẹ́ Ọ ọ̀ Ṣ ṣ'],
    ]
    for (const [id, tag, text] of probes) {
      const node = document.createElement(tag)
      node.id = id
      node.textContent = text
      root.append(node)
      node.getBoundingClientRect()
    }
    await document.fonts.load('400 20px "Ibadan Yoruba Fallback"', 'Ẹ ẹ́ Ọ ọ̀ Ṣ ṣ')
    await document.fonts.ready
  })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument')
  async function names(id: string) {
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#' + id })
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
    return fonts.filter(font => font.glyphCount > 0).map(font => font.familyName + ' ' + font.postScriptName).join(' / ')
  }
  expect(await names('folds-font-title')).toMatch(/Neue.?Machina/i)
  expect(await names('folds-font-body')).toMatch(/Neue.?Montreal/i)
  expect(await names('folds-font-title')).not.toMatch(/Noto/i)
  expect(await names('folds-font-body')).not.toMatch(/Noto/i)
  expect(await names('folds-font-marks')).toMatch(/Noto.*Sans/i)
  expect(await names('folds-font-display-marks')).toMatch(/Noto.*Sans/i)
  await cdp.detach()
})
