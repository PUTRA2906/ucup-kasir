import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await page.goto('file:///home/putra/ucup-kasir/erp_mobile_dashboard_penjualan%20(40).html')
await page.waitForTimeout(2500)
const data = await page.evaluate(() => {
  const slider = document.getElementById('saldo-slider')
  const cs = getComputedStyle(slider)
  const cards = [...slider.children].map(c => {
    const r = c.getBoundingClientRect()
    return { left: +r.left.toFixed(1), right: +r.right.toFixed(1), width: +r.width.toFixed(1) }
  })
  const sr = slider.getBoundingClientRect()
  return {
    slider: { left: +sr.left.toFixed(1), right: +sr.right.toFixed(1), width: +sr.width.toFixed(1), padLeft: cs.paddingLeft, padRight: cs.paddingRight, gap: cs.columnGap, marginLeft: cs.marginLeft, marginRight: cs.marginRight, scrollWidth: slider.scrollWidth, clientWidth: slider.clientWidth },
    cards,
    viewport: window.innerWidth,
  }
})
console.log(JSON.stringify(data, null, 2))
await page.screenshot({ path: '/tmp/ref-top.png', clip: { x: 0, y: 0, width: 390, height: 760 } })
await browser.close()
