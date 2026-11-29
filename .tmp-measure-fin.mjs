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
  const sections = [...document.querySelectorAll('main section')]
  return sections.slice(0, 2).map((s) => {
    const group = s.querySelector('.relative.flex.flex-col') || s.children[1]
    const rows = group ? [...group.children].filter(c => !c.getAttribute('aria-hidden')) : []
    const curve = group?.querySelector('[aria-hidden]')
    const last = rows[rows.length - 1]
    const r = (el) => el ? (({top, bottom, height}) => ({top: Math.round(top), bottom: Math.round(bottom), height: Math.round(height)}))(el.getBoundingClientRect()) : null
    const cs = last ? getComputedStyle(last) : null
    return {
      sectionTitle: s.querySelector('h2')?.textContent?.trim(),
      group: r(group), lastRow: r(last), curve: r(curve),
      lastPadBottom: cs?.paddingBottom, lastClasses: last?.className?.slice(0, 120),
    }
  })
})
console.log(JSON.stringify(info, null, 2))
await browser.close()
