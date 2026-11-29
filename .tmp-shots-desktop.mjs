import { chromium } from 'playwright'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport:{width:1440,height:900}, deviceScaleFactor:1 })
const page = await ctx.newPage()
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button',{name:/masuk/i}).click()
await page.waitForURL('http://localhost:5173/',{timeout:20000})
const pages = [
  ['penjualan','/transactions'],
  ['produk','/products'],
  ['pengiriman','/shipping/deliveries'],
  ['customer','/customers'],
  ['pembelian','/purchasing'],
  ['gudang','/stock'],
  ['karyawan','/hr/employees'],
  ['piutang','/reports/aging-receivables'],
]
for (const [name,path] of pages) {
  await page.goto('http://localhost:5173'+path,{waitUntil:'networkidle'})
  await page.waitForTimeout(1200)
  await page.screenshot({path:`.tmp-shots/desk-${name}.png`, fullPage:false})
}
await browser.close()
