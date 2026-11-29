import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await page.goto('file:///home/putra/ucup-kasir/erp_mobile_dashboard_penjualan%20(40).html')
await page.waitForTimeout(1500)
await page.evaluate(() => window.setNav('keuangan-buku-besar'))
await page.waitForTimeout(900)
await page.screenshot({ path: '/tmp/ref-gl-list.png', fullPage: true })
const code = await page.evaluate(() => (typeof COA !== 'undefined' ? COA[0].c : null))
if (code) {
  await page.evaluate((c) => window.openGl(c), code)
  await page.waitForTimeout(900)
  await page.screenshot({ path: '/tmp/ref-gl-detail.png', fullPage: true })
}
await browser.close()
