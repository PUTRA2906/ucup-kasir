import { chromium } from 'playwright'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const page = await ctx.newPage()
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
const info = await page.evaluate(() => {
  const s = document.querySelector('main section')
  const inner = s.querySelector('div.relative > div.flex.flex-col')
  const rows = [...inner.children]
  return rows.map((row) => {
    const cs = getComputedStyle(row)
    const rr = row.getBoundingClientRect()
    return { tag: row.tagName, cls: row.className.slice(0,60), top: Math.round(rr.top), bottom: Math.round(rr.bottom), pb: cs.paddingBottom, pbClass: [...row.classList].filter(c=>c.includes('pb')).join(' ') }
  })
})
console.log(JSON.stringify(info, null, 2))
await browser.close()
