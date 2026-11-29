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

const gotoHub = async () => {
  await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
}
const labaCard = async () => (await page.locator('section').nth(1).innerText()).replace(/\n+/g, ' | ')
const saldoCard = async () => (await page.locator('section').first().innerText()).replace(/\n+/g, ' | ')

await gotoHub()
console.log('START laba:', await labaCard())

// 1) Masuk Lain: revenue 10.000 -> Pendapatan Lainnya -> Kas
await page.getByRole('button', { name: 'Masuk Lain', exact: true }).first().click()
await page.waitForTimeout(600)
let sheet = page.locator('div.fixed.inset-0.z-\\[10050\\]')
await sheet.locator('input[type="text"]').first().fill('tes pendapatan lain')
await sheet.locator('input[inputmode="numeric"]').fill('10000')
await sheet.getByRole('button', { name: 'Simpan Pemasukan' }).click()
await page.waitForTimeout(3200)
console.log('AFTER MASUK laba:', await labaCard())
console.log('AFTER MASUK saldo:', await saldoCard())

// 2) Tarik Laba 10.000
await page.getByRole('button', { name: 'Tarik Laba', exact: true }).first().click()
await page.waitForTimeout(800)
sheet = page.locator('div.fixed.inset-0.z-\\[10050\\]')
console.log('tarik sheet count:', await sheet.count())
await page.screenshot({ path: '.tmp-shots/hub-v3-tarik-sheet.png', fullPage: true })
await sheet.locator('input[inputmode="numeric"]').fill('10000')
await sheet.locator('input[type="text"]').last().fill('tes tarik')
await sheet.getByRole('button', { name: 'Tarik Laba', exact: true }).click()
await page.waitForTimeout(3200)
console.log('AFTER TARIK laba:', await labaCard())
console.log('AFTER TARIK saldo:', await saldoCard())
await page.screenshot({ path: '.tmp-shots/hub-v3-after-tarik.png', fullPage: true })

// 3) Catat Biaya 10.000 (Beban Lainnya) to neutralise revenue
await page.getByRole('button', { name: 'Catat Biaya', exact: true }).first().click()
await page.waitForTimeout(600)
sheet = page.locator('div.fixed.inset-0.z-\\[10050\\]')
await sheet.locator('input[type="text"]').first().fill('tes beban lain')
await sheet.locator('input[inputmode="numeric"]').fill('10000')
// choose Beban Lainnya (5-5600)
await sheet.getByRole('button', { name: /5-5100/ }).click()
await page.waitForTimeout(600)
await page.getByText('5-5600 — Beban Lainnya').click()
await page.waitForTimeout(400)
await sheet.getByRole('button', { name: 'Simpan Pengeluaran' }).click()
await page.waitForTimeout(3200)
console.log('FINAL laba:', await labaCard())
console.log('FINAL saldo:', await saldoCard())

await browser.close()
console.log('\n--- errors ---')
console.log(errors.length ? errors.join('\n') : 'none')
