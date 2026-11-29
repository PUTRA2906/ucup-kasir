import { chromium } from 'playwright'

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await context.newPage()

await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
await page.getByRole('button', { name: 'Transfer', exact: true }).first().click()
await page.waitForTimeout(600)

const info = await page.evaluate(() => {
  const overlay = document.querySelector('div.fixed.inset-0')
  const nav = document.querySelector('nav.fixed')
  const cs = (el) => (el ? getComputedStyle(el) : null)
  const chain = []
  let el = overlay
  while (el && el !== document.documentElement) {
    const s = getComputedStyle(el)
    chain.push({
      tag: el.tagName,
      cls: (el.className || '').toString().slice(0, 80),
      z: s.zIndex,
      pos: s.position,
      transform: s.transform,
      filter: s.filter,
      isolation: s.isolation,
      contain: s.contain,
      willChange: s.willChange,
    })
    el = el.parentElement
  }
  return {
    overlayZ: cs(overlay)?.zIndex,
    overlayRect: overlay?.getBoundingClientRect().toJSON(),
    navZ: cs(nav)?.zIndex,
    navRect: nav?.getBoundingClientRect().toJSON(),
    chain,
  }
})
console.log(JSON.stringify(info, null, 2))

await page.screenshot({ path: '.tmp-shots/hub-v2-transfer-viewport.png' })

await browser.close()
