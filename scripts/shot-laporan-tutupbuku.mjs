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
  acc('a8', '5-5000', 'Harga Pokok Penjualan', 'beban', 'debit'),
  acc('a9', '3-3100', 'Laba Piutang', 'ekuitas', 'kredit'),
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
  journal('j4', 'JU-2026-0004', '2026-11-20T08:50:00Z', 'HPP penjualan', 'transaction', [['a8', 600000, 0], ['a3', 0, 600000]]),
  journal('j5', 'JU-2026-0005', '2026-11-25T01:00:00Z', 'Setoran modal pemilik', 'manual', [['a1', 150000, 0], ['a5', 0, 150000]]),
]

const LINES = JOURNALS.flatMap((j) =>
  j.lines.map((l) => ({
    id: l.id, journal_id: j.id, account_id: l.account_id, debit: l.debit, credit: l.credit,
    account_code: l.account_code, account_name: l.account_name,
    description: null, created_at: j.created_at,
    journal: { id: j.id, journal_number: j.journal_number, entry_date: j.entry_date, description: j.description, reference_type: j.reference_type, status: 'posted' },
  })),
)

const SNAPSHOT = ACCOUNTS.map((a) => ({
  account_id: a.id,
  account_code: a.code,
  account_name: a.name,
  account_type: a.type,
  normal_balance: a.normal_balance,
  total_debit: 0,
  total_credit: 0,
  balance:
    a.id === 'a1' ? 950000
      : a.id === 'a2' ? 300000
      : a.id === 'a3' ? 200000
      : a.id === 'a4' ? 800000
      : a.id === 'a5' ? 150000
      : a.id === 'a9' ? 500000
      : 0,
}))

const CLOSINGS = [
  {
    id: 'c1', store_id: STORE_ID, period_start: '2026-10-01', period_end: '2026-10-31',
    closed_at: '2026-11-01T01:12:00Z', closed_by: USER_ID, notes: 'Tutup bulan Oktober',
    status: 'closed', snapshot_balances: SNAPSHOT,
    created_at: '2026-11-01T01:12:00Z', updated_at: '2026-11-01T01:12:00Z',
  },
  {
    id: 'c2', store_id: STORE_ID, period_start: '2026-09-01', period_end: '2026-09-30',
    closed_at: '2026-10-01T02:40:00Z', closed_by: USER_ID, notes: '',
    status: 'reopened', snapshot_balances: SNAPSHOT,
    created_at: '2026-10-01T02:40:00Z', updated_at: '2026-10-05T02:40:00Z',
  },
]

const CLOSING_JOURNAL = {
  id: 'cj1', store_id: STORE_ID, journal_number: 'JP-2026-0010', entry_date: '2026-10-31',
  description: 'Jurnal penutup Oktober', reference_type: 'closing', reference_id: 'c1',
  status: 'posted', created_at: '2026-10-31T23:00:00Z', updated_at: '2026-10-31T23:00:00Z',
  lines: [
    { id: 'cj1-l0', journal_id: 'cj1', account_id: 'a6', debit: 5250000, credit: 0, account_code: '4-1000', account_name: 'Penjualan' },
    { id: 'cj1-l1', journal_id: 'cj1', account_id: 'a9', debit: 0, credit: 5250000, account_code: '3-3100', account_name: 'Laba Piutang' },
  ],
}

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
    if (p.startsWith('/rest/v1/stores')) return j([{ id: STORE_ID, name: 'Toko Berkah Jaya', address: 'Jl. Raya Banyuwangi 12', phone: '0333-111222' }])
    if (p.startsWith('/rest/v1/chart_of_accounts')) return j(ACCOUNTS)
    if (p.startsWith('/rest/v1/journal_lines')) return j(LINES)
    if (p.startsWith('/rest/v1/journal_entries')) {
      const idFilter = url.searchParams.get('id')
      if (idFilter) return j([CLOSING_JOURNAL])
      return j([...JOURNALS.map((x) => ({ ...x, lines: x.lines })), CLOSING_JOURNAL])
    }
    if (p.startsWith('/rest/v1/closing_periods')) {
      if (url.searchParams.get('id')) return j(CLOSINGS[0])
      return j(CLOSINGS)
    }
    return j([])
  })
  return page
}

// ---------- Mobile ----------
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const mp = await setup(mctx)

await mp.goto(`${BASE}/finance/statements`)
await mp.waitForTimeout(2500)
await mp.screenshot({ path: '/tmp/lap-mobile-menu.png', fullPage: true })

// Sheet periode dari menu
await mp.getByLabel('Pilih periode laporan').click()
await mp.waitForTimeout(600)
await mp.screenshot({ path: '/tmp/lap-mobile-period.png', fullPage: true })
await mp.keyboard.press('Escape').catch(() => {})
await mp.mouse.click(195, 60).catch(() => {})
await mp.waitForTimeout(400)

// Laba Rugi
await mp.getByRole('button', { name: /Laba Rugi/ }).first().click()
await mp.waitForTimeout(900)
await mp.screenshot({ path: '/tmp/lap-mobile-income.png', fullPage: true })

// Sheet periode dari halaman laporan
await mp.getByLabel('Pilih periode laporan').click()
await mp.waitForTimeout(700)
await mp.screenshot({ path: '/tmp/lap-mobile-period-report.png', fullPage: true })
await mp.keyboard.press('Escape').catch(() => {})
await mp.mouse.click(195, 60).catch(() => {})
await mp.waitForTimeout(400)

// Tap akun -> buku besar
await mp.locator('table tbody tr').nth(1).click()
await mp.waitForTimeout(1800)
console.log('statement row tap ->', mp.url())

// Perubahan Ekuitas
await mp.goto(`${BASE}/finance/statements`)
await mp.waitForTimeout(2200)
await mp.getByRole('button', { name: /Perubahan Ekuitas/ }).first().click()
await mp.waitForTimeout(700)
await mp.screenshot({ path: '/tmp/lap-mobile-equity.png', fullPage: true })

// Posisi Keuangan
await mp.getByLabel('Kembali ke daftar laporan').click()
await mp.waitForTimeout(400)
await mp.getByRole('button', { name: /Posisi Keuangan/ }).first().click()
await mp.waitForTimeout(700)
await mp.screenshot({ path: '/tmp/lap-mobile-position.png', fullPage: true })

// Catatan Laporan
await mp.getByLabel('Kembali ke daftar laporan').click()
await mp.waitForTimeout(400)
await mp.getByRole('button', { name: /Catatan Laporan/ }).first().click()
await mp.waitForTimeout(500)
await mp.screenshot({ path: '/tmp/lap-mobile-notes.png', fullPage: true })

await mp.goto(`${BASE}/finance/closing-periods`)
await mp.waitForTimeout(2000)
await mp.screenshot({ path: '/tmp/tb-mobile.png', fullPage: true })

await mp.getByRole('button', { name: /1 Okt 2026/ }).first().click()
await mp.waitForTimeout(500)
await mp.screenshot({ path: '/tmp/tb-mobile-expanded.png', fullPage: true })

await mp.getByRole('button', { name: /^Dibuka kembali/ }).first().click()
await mp.waitForTimeout(400)
await mp.screenshot({ path: '/tmp/tb-mobile-filter.png', fullPage: true })

await mp.goto(`${BASE}/finance/closing-periods/c1`)
await mp.waitForTimeout(2000)
await mp.screenshot({ path: '/tmp/tb-detail-mobile.png', fullPage: true })
await mctx.close()

// ---------- Desktop ----------
const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const dp = await setup(dctx)
await dp.goto(`${BASE}/finance/statements`)
await dp.waitForTimeout(2500)
await dp.screenshot({ path: '/tmp/lap-desktop.png', fullPage: true })
await dp.goto(`${BASE}/finance/closing-periods`)
await dp.waitForTimeout(2000)
await dp.screenshot({ path: '/tmp/tb-desktop.png', fullPage: true })
await dp.goto(`${BASE}/finance/closing-periods/c1`)
await dp.waitForTimeout(2000)
await dp.screenshot({ path: '/tmp/tb-detail-desktop.png', fullPage: true })
await dctx.close()

await browser.close()
console.log('done')
