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
await page.screenshot({ path: `${OUT}/hub-v1.png`, fullPage: true })
console.log('shot hub-v1')

// Dark mode
await page.evaluate(() => {
  localStorage.setItem('theme', 'dark')
  document.documentElement.classList.add('dark')
})
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/hub-v1-dark.png`, fullPage: true })
await page.evaluate(() => {
  localStorage.setItem('theme', 'light')
  document.documentElement.classList.remove('dark')
})

// Open Transfer sheet
const transferBtn = page.getByRole('button', { name: 'Transfer', exact: true })
if (await transferBtn.count()) {
  await transferBtn.first().click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/hub-v1-transfer.png`, fullPage: true })
  console.log('shot hub-v1-transfer')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const closeBtn = page.locator('div.fixed.inset-0.z-50 button').first()
  if (await closeBtn.count()) {
    await closeBtn.click().catch(() => {})
  }
  await page.waitForTimeout(400)
}

// Open Catat Biaya sheet
const biayaBtn = page.getByRole('button', { name: 'Catat Biaya', exact: true })
if (await biayaBtn.count()) {
  await biayaBtn.first().click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/hub-v1-biaya.png`, fullPage: true })
  console.log('shot hub-v1-biaya')
}

await browser.close()

console.log('\n--- errors ---')
if (errors.length === 0) console.log('none')
else console.log(errors.join('\n'))
