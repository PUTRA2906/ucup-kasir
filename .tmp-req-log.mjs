import { chromium } from 'playwright'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true })
const page = await ctx.newPage()
const reqs = []
page.on('request', r => { const u = r.url(); if (u.includes('/rest/v1/') || u.includes('/rpc/')) reqs.push(r.method()+' '+u.replace('https://xkfvukkpjrjqqqroujqs.supabase.co','')) })
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button',{name:/masuk/i}).click()
await page.waitForURL('http://localhost:5173/',{timeout:20000})
for (const p of ['/products','/customers','/transactions','/shipping/deliveries','/hr/employees','/reports/aging-receivables','/stock']) {
  reqs.length = 0
  await page.goto('http://localhost:5173'+p,{waitUntil:'networkidle'})
  await page.waitForTimeout(1200)
  console.log('\n### '+p)
  console.log([...new Set(reqs)].join('\n'))
}
await browser.close()
