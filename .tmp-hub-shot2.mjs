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
  userAgent:
    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
})
const page = await context.newPage()

const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`[console] ${msg.text()}`)
})
page.on('pageerror', (err) => errors.push(`[pageerror] ${err.message}`))

await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
console.log('logged in')

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${OUT}/hub-v2.png`, fullPage: true })
console.log('shot hub-v2')

const closeSheet = async () => {
  const btn = page.locator('div.fixed.inset-0.z-\\[10050\\] button').first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(400)
}

// Transfer sheet (z-index check)
await page.getByRole('button', { name: 'Transfer', exact: true }).first().click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/hub-v2-transfer.png`, fullPage: true })
console.log('shot hub-v2-transfer')
// Validation: submit empty -> warning toast, no write
await page.getByRole('button', { name: 'Transfer', exact: true }).last().click()
await page.waitForTimeout(600)
await page.screenshot({ path: `${OUT}/hub-v2-transfer-validate.png`, fullPage: true })
console.log('shot hub-v2-transfer-validate')
await closeSheet()

// Catat Biaya sheet
await page.getByRole('button', { name: 'Catat Biaya', exact: true }).first().click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/hub-v2-biaya.png`, fullPage: true })
console.log('shot hub-v2-biaya')
await closeSheet()

// Masuk Lain sheet
await page.getByRole('button', { name: 'Masuk Lain', exact: true }).first().click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/hub-v2-masuk.png`, fullPage: true })
console.log('shot hub-v2-masuk')
await closeSheet()

// Tarik Laba (no profit -> toast)
await page.getByRole('button', { name: 'Tarik Laba', exact: true }).first().click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/hub-v2-tarik.png`, fullPage: true })
console.log('shot hub-v2-tarik')

// Mask toggle
await page.evaluate(() => window.scrollTo(0, 0))
await page.getByRole('button', { name: 'Sembunyikan' }).click()
await page.waitForTimeout(500)
await page.screenshot({ path: `${OUT}/hub-v2-masked.png`, fullPage: true })
console.log('shot hub-v2-masked')
await page.getByRole('button', { name: 'Tampilkan' }).click()

await browser.close()

console.log('\n--- errors ---')
if (errors.length === 0) console.log('none')
else console.log(errors.join('\n'))
