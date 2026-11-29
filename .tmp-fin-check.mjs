import { chromium } from 'playwright'
import fs from 'node:fs'
const OUT = '.tmp-shots'
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
})
const page = await context.newPage()
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))

await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })

for (const [name, path] of [['v2-keuangan-menu', '/quick-menu/keuangan'], ['v2-finance', '/finance']]) {
  await page.goto('http://localhost:5173' + path, { waitUntil: 'networkidle' }).catch(() => {})
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  console.log('shot', name)
}
// click filter pill "Keluar"
await page.getByRole('button', { name: 'Keluar', exact: true }).first().click().catch(e => console.log('pill click fail', e.message))
await page.waitForTimeout(600)
await page.screenshot({ path: `${OUT}/v2-finance-filter-keluar.png`, fullPage: true })
await browser.close()
console.log('\nerrors:', errors.length ? errors.join('\n') : 'none')
