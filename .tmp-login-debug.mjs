import { chromium } from 'playwright'
import fs from 'node:fs'
const OUT = '.tmp-shots'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await context.newPage()
const logs = []
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))
page.on('requestfailed', (r) => logs.push(`[reqfail] ${r.url()} ${r.failure()?.errorText}`))

await page.goto('http://localhost:5173/signin', { waitUntil: 'networkidle' })
await page.screenshot({ path: `${OUT}/00-signin.png`, fullPage: true })
await page.locator('input[type="email"]').fill('test2@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForTimeout(6000)
console.log('url:', page.url())
await page.screenshot({ path: `${OUT}/01-after-login.png`, fullPage: true })
const bodyText = await page.locator('body').innerText()
console.log('body:', bodyText.slice(0, 600))
console.log('--- logs ---')
console.log(logs.slice(0, 40).join('\n'))
await browser.close()
