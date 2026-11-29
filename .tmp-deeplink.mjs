import { chromium } from 'playwright'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const page = await context.newPage()
page.on('pageerror', e => console.log('[pageerror]', e.message))
await page.goto('http://localhost:5173/signin')
await page.waitForSelector('input[type="email"]')
await page.locator('input[type="email"]').fill('test@test.id')
await page.locator('input[type="password"]').fill('test12')
await page.getByRole('button', { name: /masuk/i }).click()
await page.waitForURL('http://localhost:5173/', { timeout: 20000 })
await page.goto('http://localhost:5173/settings/profile?section=password', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
console.log(await page.evaluate(() => {
  const el = document.getElementById('password')
  return {
    exists: !!el,
    rectTop: el?.getBoundingClientRect().top,
    scrollY: window.scrollY,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    bodyOverflow: getComputedStyle(document.body).overflow,
    docOverflow: getComputedStyle(document.documentElement).overflow,
  }
}))
await page.screenshot({ path: '.tmp-shots/deeplink-password.png', fullPage: false })
await browser.close()
