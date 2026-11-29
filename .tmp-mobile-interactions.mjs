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
const bad = []
page.on('response', (r) => {
  if (r.status() >= 400) bad.push(`${r.status()} ${r.request().method()} ${r.url()}`)
})
page.on('pageerror', (e) => bad.push(`[pageerror] ${e.message}`))

async function login() {
  await page.goto('http://localhost:5173/signin')
  await page.waitForSelector('input[type="email"]')
  await page.locator('input[type="email"]').fill('test@test.id')
  await page.locator('input[type="password"]').fill('test12')
  await page.getByRole('button', { name: /masuk/i }).click()
  await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
}
await login()

// --- Dark mode via theme key ---
await page.evaluate(() => {
  localStorage.setItem('theme', 'dark')
})
await page.goto('http://localhost:5173/settings/store', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
console.log('html class (dark?):', await page.evaluate(() => document.documentElement.className))
await page.screenshot({ path: `${OUT}/dark-pengaturan.png`, fullPage: true })

await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/dark-profil.png`, fullPage: true })

await page.goto('http://localhost:5173/quick-menu/keuangan', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/dark-keuangan-menu.png`, fullPage: true })

await page.goto('http://localhost:5173/finance', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.screenshot({ path: `${OUT}/dark-finance.png`, fullPage: true })

await page.goto('http://localhost:5173/reports', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/dark-laporan.png`, fullPage: true })

// reset light
await page.evaluate(() => localStorage.setItem('theme', 'light'))

// --- Pengaturan interactions ---
await page.goto('http://localhost:5173/settings/store', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
// open Tarif PPN editor
await page.getByText('Tarif PPN', { exact: true }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: `${OUT}/pengaturan-editor.png`, fullPage: false })
const editorVisible = await page.getByText('Persentase pajak (0–100)').isVisible().catch(() => false)
console.log('editor visible:', editorVisible)
await page.getByRole('button', { name: 'Batal' }).click()
await page.waitForTimeout(300)

// toggle PPN (should persist then restore)
const ppnSwitch = page.locator('[role="switch"]').first()
const before = await ppnSwitch.getAttribute('aria-checked')
await page.getByText('PPN', { exact: true }).click()
await page.waitForTimeout(1500)
const after = await ppnSwitch.getAttribute('aria-checked')
console.log(`PPN toggle: ${before} -> ${after}`)
await page.screenshot({ path: `${OUT}/pengaturan-ppn-on.png`, fullPage: true })
// restore
await page.getByText('PPN', { exact: true }).click()
await page.waitForTimeout(1500)
console.log('PPN restored:', await ppnSwitch.getAttribute('aria-checked'))

// --- Profil: toggle mask, open bantuan ---
await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.getByText('Sembunyikan Saldo', { exact: true }).click()
await page.waitForTimeout(500)
const maskStored = await page.evaluate(() => ({
  d: localStorage.getItem('dashboard_financial_hidden'),
  f: localStorage.getItem('finance_masked'),
}))
console.log('mask storage:', JSON.stringify(maskStored))
await page.screenshot({ path: `${OUT}/profil-mask-on.png`, fullPage: true })
await page.getByText('Sembunyikan Saldo', { exact: true }).click()
await page.waitForTimeout(400)
console.log('mask storage restored:', JSON.stringify(await page.evaluate(() => ({
  d: localStorage.getItem('dashboard_financial_hidden'),
  f: localStorage.getItem('finance_masked'),
}))))

await page.getByText('Bantuan', { exact: true }).click()
await page.waitForTimeout(400)
console.log('help dialog visible:', await page.getByText('Hubungi admin toko').isVisible().catch(() => false))
await page.screenshot({ path: `${OUT}/profil-bantuan.png`, fullPage: false })
await page.getByRole('button', { name: 'Mengerti' }).click()
await page.waitForTimeout(300)

// logout dialog open then cancel
await page.getByText('Keluar', { exact: true }).first().click()
await page.waitForTimeout(400)
console.log('logout dialog visible:', await page.getByText('Yakin ingin keluar dari akun ini?').isVisible().catch(() => false))
await page.getByRole('button', { name: 'Batal' }).click()
await page.waitForTimeout(300)

// --- Profil deep link password ---
await page.goto('http://localhost:5173/settings/profile?section=password', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
const scrollY = await page.evaluate(() => window.scrollY)
console.log('password deep-link scrollY:', scrollY)

// --- Finance mask toggle + filter modal ---
await page.goto('http://localhost:5173/finance', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
await page.getByRole('button', { name: /Sembunyikan/ }).click()
await page.waitForTimeout(400)
console.log('finance masked text present:', await page.getByText('Rp ••••••').isVisible().catch(() => false))
await page.screenshot({ path: `${OUT}/finance-masked.png`, fullPage: true })
await page.getByRole('button', { name: /Tampilkan/ }).click()
await page.waitForTimeout(300)

const dateBtn = page.getByRole('button', { name: /2026/ }).first()
if (await dateBtn.count()) {
  await dateBtn.click()
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${OUT}/finance-filter.png`, fullPage: false })
  console.log('filter modal opened:', await page.getByText(/Filter|Periode|Tanggal/).first().isVisible().catch(() => false))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
}

// --- Empty/edge: as keuangan role ---
await page.evaluate(() => localStorage.clear())
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('agus@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/keuangan-role-profil.png`, fullPage: true })
const settingsRow = await page.getByText('Pengaturan', { exact: true }).count()
const usersRow = await page.getByText('Kelola Pengguna', { exact: true }).count()
console.log(`keuangan role — Pengaturan rows: ${settingsRow}, Kelola Pengguna rows: ${usersRow}`)
await page.goto('http://localhost:5173/settings/store', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
console.log('keuangan role /settings/store url:', page.url())

console.log('\n--- 4xx/5xx + pageerrors ---')
console.log(bad.length ? [...new Set(bad)].join('\n') : 'none')
await browser.close()
