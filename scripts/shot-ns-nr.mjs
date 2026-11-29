import { chromium } from '@playwright/test'

const BASE = 'http://localhost:5174'
const SUPABASE = 'https://xkfvukkpjrjqqqroujqs.supabase.co'
const STORE_ID = '59dcebdf-f2e8-4196-8584-cf2627fb9a2c'
const USER_ID = 'cdba8255-cb96-4fab-9a22-c53e786ed5a5'

const acc = (id, code, name, type, normal_balance) => ({
  id, store_id: STORE_ID, code, name, type, normal_balance,
  is_active: true, is_system: false,
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
})

const ACCOUNTS = [
  acc('a1', '1-1000', 'Kas', 'aset', 'debit'),
  acc('a2', '1-1100', 'Piutang Usaha', 'aset', 'debit'),
  acc('a3', '1-1200', 'Persediaan Barang', 'aset', 'debit'),
  acc('a4', '2-1000', 'Utang Usaha', 'kewajiban', 'kredit'),
  acc('a5', '3-1000', 'Modal Pemilik', 'ekuitas', 'kredit'),
  acc('a6', '4-1000', 'Penjualan', 'pendapatan', 'kredit'),
  acc('a7', '5-1000', 'Beban Gaji', 'beban', 'debit'),
  acc('a8', '5-1100', 'Beban Penyusutan', 'beban', 'debit'),
]

const journal = (id, number, date, desc, ref, lines) => ({
  id, store_id: STORE_ID, journal_number: number, entry_date: date,
  description: desc, reference_type: ref, status: 'posted',
  created_at: date, updated_at: date,
  lines: lines.map((l, i) => ({
    id: `${id}-l${i}`, journal_id: id, account_id: l[0], debit: l[1], credit: l[2],
    account_code: ACCOUNTS.find((a) => a.id === l[0])?.code || '',
    account_name: ACCOUNTS.find((a) => a.id === l[0])?.name || '',
  })),
})

const JOURNALS = [
  journal('j1', 'JU-2026-0001', '2026-11-02T02:10:00Z', 'Penjualan tunai harian', 'transaction', [['a1', 1250000, 0], ['a6', 0, 1250000]]),
  journal('j2', 'JU-2026-0002', '2026-11-05T03:25:00Z', 'Pembelian barang dagangan kredit', 'purchase', [['a3', 800000, 0], ['a4', 0, 800000]]),
  journal('j3', 'JU-2026-0003', '2026-11-15T09:30:00Z', 'Bayar gaji karyawan', 'payroll', [['a7', 450000, 0], ['a1', 0, 450000]]),
  journal('j4', 'JU-2026-0004', '2026-11-24T08:50:00Z', 'Penyusutan peralatan November', 'adjusting', [['a8', 150000, 0], ['a4', 0, 150000]]),
  journal('j5', 'JU-2026-0005', '2026-11-25T01:00:00Z', 'Setoran modal pemilik', 'manual', [['a1', 150000, 0], ['a5', 0, 150000]]),
]

// journal_lines rows with embedded journal (dipakai worksheet & balances)
const LINES = JOURNALS.flatMap((j) =>
  j.lines.map((l) => ({
    id: l.id, journal_id: j.id, account_id: l.account_id, debit: l.debit, credit: l.credit,
    account_code: l.account_code, account_name: l.account_name,
    description: null, created_at: j.created_at,
    journal: { id: j.id, journal_number: j.journal_number, entry_date: j.entry_date, description: j.description, reference_type: j.reference_type, status: 'posted' },
  })),
)

const browser = await chromium.launch()

const setup = async (ctx) => {
  const page = await ctx.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text())
  })
  await page.addInitScript(
    ([s, u]) => {
      localStorage.setItem(
        'sb-xkfvukkpjrjqqqroujqs-auth-token',
        JSON.stringify({
          access_token: 'm', refresh_token: 'r', token_type: 'bearer',
          expires_in: 999999, expires_at: Math.floor(Date.now() / 1000) + 999999,
          user: { id: u, aud: 'authenticated', role: 'authenticated', email: 'test@test.id', app_metadata: {}, user_metadata: {} },
        }),
      )
      localStorage.setItem(
        `ucup:membership:v1:${u}`,
        JSON.stringify({ storeId: s, role: 'owner', permissions: ['finance.read', 'finance.write', 'dashboard.read'], cachedAt: Date.now() }),
      )
    },
    [STORE_ID, USER_ID],
  )
  await page.route(`${SUPABASE}/**`, async (r) => {
    const url = new URL(r.request().url())
    const p = url.pathname
    const j = (b) =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(b), headers: { 'access-control-allow-origin': '*' } })
    if (p.startsWith('/auth/v1/user')) return j({ id: USER_ID, aud: 'authenticated', role: 'authenticated', email: 'test@test.id', app_metadata: {}, user_metadata: {} })
    if (p.startsWith('/rest/v1/store_members')) return j([{ store_id: STORE_ID, role: 'owner' }])
    if (p.startsWith('/rest/v1/role_permissions')) return j([{ permission: 'finance.read' }, { permission: 'finance.write' }])
    if (p.startsWith('/rest/v1/chart_of_accounts')) return j(ACCOUNTS)
    if (p.startsWith('/rest/v1/journal_lines')) return j(LINES)
    if (p.startsWith('/rest/v1/journal_entries')) return j(JOURNALS)
    if (p.startsWith('/rest/v1/transactions')) return j([])
    return j([])
  })
  return page
}

// ---------- Mobile: Neraca Saldo ----------
const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const page = await setup(mobileCtx)
await page.goto(`${BASE}/finance/trial-balance`)
await page.waitForTimeout(2500)
await page.screenshot({ path: '/tmp/ns-mobile-sesudah.png', fullPage: true })

await page.getByRole('button', { name: /^Penyesuaian/ }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: '/tmp/ns-mobile-penyesuaian.png', fullPage: true })

await page.getByRole('button', { name: /^Daftar AJP/ }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: '/tmp/ns-mobile-daftar.png', fullPage: true })

// Ketuk akun -> buku besar akun terkait
await page.getByRole('button', { name: /^Sesudah/ }).click()
await page.waitForTimeout(300)
await page.locator('table tbody tr').first().click()
await page.waitForTimeout(1800)
console.log('after row tap:', page.url())
await page.screenshot({ path: '/tmp/ns-to-ledger.png', fullPage: true })
await page.goBack()
await page.waitForTimeout(1500)

// Sheet periode
await page.getByLabel('Pilih periode').click()
await page.waitForTimeout(600)
await page.screenshot({ path: '/tmp/ns-mobile-periode.png', fullPage: true })
await page.keyboard.press('Escape').catch(() => {})
await page.mouse.click(195, 80).catch(() => {})
await page.waitForTimeout(400)

// Sheet form penyesuaian
await page.getByLabel('Buat jurnal penyesuaian').click()
await page.waitForTimeout(600)
await page.screenshot({ path: '/tmp/ns-mobile-form.png', fullPage: true })
await mobileCtx.close()

// ---------- Mobile: Neraca ----------
const mobileCtx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const page2 = await setup(mobileCtx2)
await page2.goto(`${BASE}/finance/balance-sheet`)
await page2.waitForTimeout(2500)
await page2.screenshot({ path: '/tmp/nr-mobile.png', fullPage: true })

await page2.getByLabel('Filter tanggal').click()
await page2.waitForTimeout(600)
await page2.screenshot({ path: '/tmp/nr-mobile-filter.png', fullPage: true })
await mobileCtx2.close()

// ---------- Desktop ----------
const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const dp = await setup(deskCtx)
await dp.goto(`${BASE}/finance/trial-balance`)
await dp.waitForTimeout(2500)
await dp.screenshot({ path: '/tmp/ns-desktop.png', fullPage: true })
await dp.goto(`${BASE}/finance/balance-sheet`)
await dp.waitForTimeout(2500)
await dp.screenshot({ path: '/tmp/nr-desktop.png', fullPage: true })
await deskCtx.close()

await browser.close()
console.log('done')
