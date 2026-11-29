import { chromium } from 'playwright'

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await context.newPage()
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))

await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)

const readTotals = async () => {
  const txt = await page.locator('section').first().innerText()
  return txt.replace(/\n+/g, ' | ')
}
console.log('BEFORE:', await readTotals())

// Open transfer
await page.getByRole('button', { name: 'Transfer', exact: true }).first().click()
await page.waitForTimeout(500)
const sheet = page.locator('div.fixed.inset-0.z-\\[10050\\]')
await sheet.locator('input[inputmode="numeric"]').fill('1000')
await sheet.locator('input[type="text"]').last().fill('tes transfer')
await sheet.getByRole('button', { name: 'Transfer', exact: true }).click()
await page.waitForTimeout(3500)
await page.screenshot({ path: '.tmp-shots/hub-v3-after-transfer.png', fullPage: true })
console.log('AFTER:', await readTotals())
const sheetStillOpen = await sheet.count()
console.log('sheet still open:', sheetStillOpen)

// Mutasi terakhir should contain our entry
const recent = await page.locator('section').last().innerText()
console.log('RECENT:', recent.replace(/\n+/g, ' | '))

// Now transfer back
await page.getByRole('button', { name: 'Transfer', exact: true }).first().click()
await page.waitForTimeout(500)
const sheet2 = page.locator('div.fixed.inset-0.z-\\[10050\\]')
// swap direction: click the swap button
await sheet2.locator('button[aria-label="Tukar arah"]').click()
await page.waitForTimeout(300)
await sheet2.locator('input[inputmode="numeric"]').fill('1000')
await sheet2.locator('input[type="text"]').last().fill('balik')
await sheet2.getByRole('button', { name: 'Transfer', exact: true }).click()
await page.waitForTimeout(3500)
console.log('RESTORED:', await readTotals())

// Click Lihat Semua
await page.getByRole('link', { name: 'Lihat Semua' }).click()
await page.waitForTimeout(2500)
console.log('URL after Lihat Semua:', page.url())
await page.screenshot({ path: '.tmp-shots/hub-v3-lihat-semua.png', fullPage: true })

// Back to hub, test module link
await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
await page.getByRole('link', { name: /Buku Besar/ }).click()
await page.waitForTimeout(2000)
console.log('URL after Buku Besar:', page.url())

await browser.close()
console.log('\n--- errors ---')
console.log(errors.length ? errors.join('\n') : 'none')
