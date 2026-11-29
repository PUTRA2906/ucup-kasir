import { chromium } from 'playwright'

const browser = await chromium.launch()

// Reference mockup journal page
const ref = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ref.goto('file:///home/putra/ucup-kasir/erp_mobile_dashboard_penjualan%20(40).html')
await ref.waitForTimeout(1500)
await ref.evaluate(() => window.setNav('keuangan-jurnal'))
await ref.waitForTimeout(900)
await ref.screenshot({ path: '.tmp-shots/ref-jurnal.png', fullPage: true })
// expand first card
await ref.evaluate(() => {
  const btn = document.querySelector('#jr-list button[aria-expanded="false"]')
  if (btn) btn.click()
})
await ref.waitForTimeout(500)
await ref.screenshot({ path: '.tmp-shots/ref-jurnal-expanded.png', fullPage: true })

// Current app page
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await ctx.newPage()
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
await page.goto('http://localhost:5173/finance/journal', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
await page.addStyleTag({ content: '#__vue-devtools-container__, .vue-devtools__panel { display: none !important; }' })
await page.screenshot({ path: '.tmp-shots/cur-jurnal.png', fullPage: true })

await browser.close()
console.log('done')
