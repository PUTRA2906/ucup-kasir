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

const hideDevtools = () =>
  page.addStyleTag({ content: '#__vue-devtools-container__, .vue-devtools__panel { display: none !important; }' })

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)
await hideDevtools()

const labaCard = async () => (await page.locator('section').nth(1).innerText()).replace(/\n+/g, ' | ')
const saldoCard = async () => (await page.locator('section').first().innerText()).replace(/\n+/g, ' | ')
console.log('START laba:', await labaCard())
console.log('START saldo:', await saldoCard())

// Catat Biaya 5000 (Beban Lainnya) from Kas
await page.getByRole('button', { name: 'Catat Biaya', exact: true }).first().click()
await page.waitForTimeout(600)
let sheet = page.locator('div.fixed.inset-0.z-\\[10050\\]')
await sheet.locator('input[type="text"]').first().fill('tes beban final')
await sheet.locator('input[inputmode="numeric"]').fill('5000')
await sheet.getByRole('button', { name: /5-5100/ }).click()
await page.waitForTimeout(500)
await page.getByText('5-5600 — Beban Lainnya').click()
await page.waitForTimeout(400)
await sheet.getByRole('button', { name: 'Simpan Pengeluaran' }).click()
await page.waitForTimeout(3000)
console.log('AFTER BIAYA saldo:', await saldoCard())
await page.screenshot({ path: '.tmp-shots/hub-v3-biaya-done.png', fullPage: true })

// Verify a journal exists, then delete it via SQL outside this script
const recent = await page.locator('section').last().innerText()
console.log('RECENT:', recent.replace(/\n+/g, ' | '))

// Verify account sub-card navigation
await page.getByRole('link', { name: /Kas Tunai/ }).first().click()
await page.waitForTimeout(2000)
console.log('URL after Kas Tunai card:', page.url())

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
await hideDevtools()
await page.getByRole('link', { name: /Tutup Pembukuan/ }).click()
await page.waitForTimeout(2000)
console.log('URL after Tutup Pembukuan:', page.url())

await browser.close()
console.log('\n--- errors ---')
console.log(errors.length ? errors.join('\n') : 'none')
