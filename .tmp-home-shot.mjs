import { chromium } from 'playwright'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const page = await context.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
await page.waitForTimeout(2500)
await page.screenshot({ path: '/tmp/new-home.png', clip: { x: 0, y: 0, width: 390, height: 844 } })
const geo = await page.evaluate(() => {
  const header = document.querySelector('header')
  const cards = [...document.querySelectorAll('.snap-center')]
  const r = (el) => { const b = el.getBoundingClientRect(); return { l: +b.left.toFixed(1), r: +b.right.toFixed(1), w: +b.width.toFixed(1) } }
  return { header: r(header), cards: cards.map(r) }
})
console.log(JSON.stringify(geo, null, 2))
console.log('errors:', errors.length ? errors.join('\n') : 'none')
await browser.close()
