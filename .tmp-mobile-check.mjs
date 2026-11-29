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

async function shot(name) {
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  console.log(`shot: ${name} (${page.url()})`)
}

// Login
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
console.log('logged in')

const routes = [
  ['home', '/'],
  ['quick-keuangan', '/quick-menu/keuangan'],
  ['finance', '/finance'],
  ['reports', '/reports'],
  ['profil', '/settings'],
  ['pengaturan', '/settings/store'],
  ['profil-edit', '/settings/profile'],
]

for (const [name, path] of routes) {
  await page.goto('http://localhost:5173' + path, { waitUntil: 'networkidle' }).catch(() => {})
  await shot(name)
}

// Dark mode checks (toggle via localStorage theme key used by useTheme)
const themeKeys = await page.evaluate(() => Object.keys(localStorage))
console.log('localStorage keys:', themeKeys.join(', '))

// Determine theme storage key
const stored = await page.evaluate(() => ({
  theme: localStorage.getItem('theme'),
  dark: localStorage.getItem('darkMode'),
  cls: document.documentElement.className,
}))
console.log('theme state:', JSON.stringify(stored))

await browser.close()

console.log('\n--- errors ---')
if (errors.length === 0) console.log('none')
else console.log(errors.join('\n'))
