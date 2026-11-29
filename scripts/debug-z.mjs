import { chromium } from '@playwright/test'

const BASE = 'http://localhost:5174'
const SUPABASE = 'https://xkfvukkpjrjqqqroujqs.supabase.co'
const STORE_ID = '59dcebdf-f2e8-4196-8584-cf2627fb9a2c'
const USER_ID = 'cdba8255-cb96-4fab-9a22-c53e786ed5a5'

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const page = await ctx.newPage()
await page.addInitScript(
  ([s, u]) => {
    localStorage.setItem('sb-xkfvukkpjrjqqqroujqs-auth-token', JSON.stringify({
      access_token: 'm', refresh_token: 'r', token_type: 'bearer', expires_in: 999999,
      expires_at: Math.floor(Date.now() / 1000) + 999999,
      user: { id: u, aud: 'authenticated', role: 'authenticated', email: 'test@test.id', app_metadata: {}, user_metadata: {} },
    }))
    localStorage.setItem(`ucup:membership:v1:${u}`, JSON.stringify({ storeId: s, role: 'owner', permissions: ['finance.read', 'finance.write', 'dashboard.read'], cachedAt: Date.now() }))
  },
  [STORE_ID, USER_ID],
)
await page.route(`${SUPABASE}/**`, async (r) => {
  const p = new URL(r.request().url()).pathname
  const j = (b) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b), headers: { 'access-control-allow-origin': '*' } })
  if (p.startsWith('/auth/v1/user')) return j({ id: USER_ID, aud: 'authenticated', role: 'authenticated', email: 'test@test.id', app_metadata: {}, user_metadata: {} })
  if (p.startsWith('/rest/v1/store_members')) return j([{ store_id: STORE_ID, role: 'owner' }])
  if (p.startsWith('/rest/v1/role_permissions')) return j([{ permission: 'finance.read' }, { permission: 'finance.write' }])
  return j([])
})

await page.goto(`${BASE}/finance/balance-sheet`)
await page.waitForTimeout(2000)
await page.getByLabel('Filter tanggal').click()
await page.waitForTimeout(500)

const info = await page.evaluate(() => {
  const overlay = document.querySelector('.fixed.inset-0')
  const nav = document.querySelector('nav.fixed.bottom-0')
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Terapkan')
  const r = btn.getBoundingClientRect()
  const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  const chain = (n) => {
    const out = []
    let e = n
    while (e && e !== document.documentElement) {
      const cs = getComputedStyle(e)
      out.push(`${e.tagName}.${(e.className || '').toString().slice(0, 40)} z=${cs.zIndex} pos=${cs.position} transform=${cs.transform !== 'none'} filter=${cs.filter !== 'none'} opacity=${cs.opacity} isolation=${cs.isolation}`)
      e = e.parentElement
    }
    return out
  }
  return {
    overlayZ: overlay ? getComputedStyle(overlay).zIndex : null,
    navZ: nav ? getComputedStyle(nav).zIndex : null,
    hit: el ? `${el.tagName}.${(el.className || '').toString().slice(0, 60)}` : null,
    overlayChain: overlay ? chain(overlay) : [],
  }
})
console.log(JSON.stringify(info, null, 2))
await browser.close()
