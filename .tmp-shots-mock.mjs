import { chromium } from 'playwright'

const storeId = '59dcebdf-f2e8-4196-8584-cf2627fb9a2c'
const cat = (id, name) => ({ id, store_id: storeId, name, description: '', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' })
const categories = [cat('c1','Sembako'), cat('c2','Minuman'), cat('c3','Rokok')]

const products = [
  { id:'p1', store_id:storeId, name:'Beras Premium 5kg', category_id:'c1', sku:'BRS-5K', barcode:'', image_url:'', is_active:true, price_sell:68000, price_buy:61000, stock:24, minimum_stock:10, unit:'karung', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[0] },
  { id:'p2', store_id:storeId, name:'Gula Pasir 1kg', category_id:'c1', sku:'GLA-1K', barcode:'', image_url:'', is_active:true, price_sell:17000, price_buy:14500, stock:8, minimum_stock:10, unit:'pcs', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[0] },
  { id:'p3', store_id:storeId, name:'Minyak Goreng 2L', category_id:'c1', sku:'MYK-2L', barcode:'', image_url:'', is_active:true, price_sell:36000, price_buy:32500, stock:0, minimum_stock:6, unit:'pouch', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[0] },
  { id:'p4', store_id:storeId, name:'Teh Botol 350ml', category_id:'c2', sku:'TEH-350', barcode:'', image_url:'', is_active:true, price_sell:5000, price_buy:3800, stock:60, minimum_stock:24, unit:'pcs', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[1] },
  { id:'p5', store_id:storeId, name:'Kopi Sachet', category_id:'c2', sku:'KOP-SCH', barcode:'', image_url:'', is_active:true, price_sell:2000, price_buy:1500, stock:120, minimum_stock:40, unit:'pcs', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[1] },
  { id:'p6', store_id:storeId, name:'Rokok Filter 12', category_id:'c3', sku:'RKK-12', barcode:'', image_url:'', is_active:true, price_sell:26000, price_buy:24500, stock:15, minimum_stock:10, unit:'bungkus', created_by:null, created_at:'2026-01-01', updated_at:'2026-01-01', category:categories[2] },
]

const customers = [
  { id:'cu1', store_id:storeId, name:'Bu Siti', store_name:'Warung Siti', phone:'081234567890', kecamatan:'Rogojampi', address:'Jl. Raya Rogojampi', notes:'', credit_limit:2000000, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'cu2', store_id:storeId, name:'Pak Budi', store_name:'Toko Budi', phone:'081298765432', kecamatan:'Genteng', address:'Jl. Genteng', notes:'', credit_limit:1500000, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'cu3', store_id:storeId, name:'Haji Ahmad', store_name:'', phone:'', kecamatan:'Banyuwangi', address:'', notes:'', credit_limit:3000000, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'cu4', store_id:storeId, name:'Bu Yanti', store_name:'Warung Yanti', phone:'085712345678', kecamatan:'Singojuruh', address:'', notes:'', credit_limit:1000000, created_at:'2026-01-01', updated_at:'2026-01-01' },
]

const tx = (n, customer, method, status, total, paid, remain, date, items) => ({
  id:'t'+n, store_id:storeId, transaction_number:'TRX-2026'+String(n).padStart(4,'0'),
  customer_id: customer.id, customer_name: customer.name,
  subtotal: total, discount: 0, return_amount: 0, shipping_cost: 0, total,
  payment_method: method, paid_amount: paid, change_amount: 0, remaining_amount: remain,
  payment_status: status, status: 'selesai', transaction_status: 'selesai',
  notes: '', created_at: date, updated_at: date, items,
})
const transactions = [
  tx(1, customers[0], 'tunai', 'lunas', 125000, 125000, 0, '2026-11-28T09:12:00Z', [{ id:'i1', product_id:'p1', product_name:'Beras Premium 5kg', quantity:1, price:68000, subtotal:68000 },{ id:'i2', product_id:'p4', product_name:'Teh Botol 350ml', quantity:11, price:5000, subtotal:55000 }]),
  tx(2, customers[1], 'tempo', 'belum_lunas', 340000, 100000, 240000, '2026-11-27T14:05:00Z', [{ id:'i3', product_id:'p2', product_name:'Gula Pasir 1kg', quantity:20, price:17000, subtotal:340000 }]),
  tx(3, customers[2], 'transfer', 'lunas', 78000, 78000, 0, '2026-11-27T10:30:00Z', [{ id:'i4', product_id:'p6', product_name:'Rokok Filter 12', quantity:3, price:26000, subtotal:78000 }]),
  tx(4, customers[3], 'tempo', 'belum_lunas', 186000, 0, 186000, '2026-11-26T16:40:00Z', [{ id:'i5', product_id:'p3', product_name:'Minyak Goreng 2L', quantity:4, price:36000, subtotal:144000 },{ id:'i6', product_id:'p5', product_name:'Kopi Sachet', quantity:21, price:2000, subtotal:42000 }]),
  tx(5, customers[0], 'tunai', 'lunas', 46000, 50000, 0, '2026-11-26T08:15:00Z', [{ id:'i7', product_id:'p2', product_name:'Gula Pasir 1kg', quantity:1, price:17000, subtotal:17000 },{ id:'i8', product_id:'p5', product_name:'Kopi Sachet', quantity:10, price:2000, subtotal:20000 },{ id:'i9', product_id:'p4', product_name:'Teh Botol 350ml', quantity:1, price:5000, subtotal:5000 }]),
]

const employees = [
  { id:'e1', store_id:storeId, employee_code:'KRY-001', name:'Agus Setiawan', position:'supir', status:'aktif', phone:'081211112222', gender:'laki_laki', salary_type:'bulanan', base_salary:2500000, is_active:true, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'e2', store_id:storeId, employee_code:'KRY-002', name:'Slamet Riyadi', position:'loader', status:'aktif', phone:'081233334444', gender:'laki_laki', salary_type:'bulanan', base_salary:2200000, is_active:true, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'e3', store_id:storeId, employee_code:'KRY-003', name:'Rina Wati', position:'kasir', status:'cuti', phone:'081255556666', gender:'perempuan', salary_type:'bulanan', base_salary:2300000, is_active:true, created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'e4', store_id:storeId, employee_code:'KRY-004', name:'Joko Susilo', position:'supir', status:'nonaktif', phone:'', gender:'laki_laki', salary_type:'harian', base_salary:120000, is_active:false, created_at:'2026-01-01', updated_at:'2026-01-01' },
]

const vehicles = [{ id:'v1', store_id:storeId, plate_number:'P 1234 AB', name:'L300', type:'pickup' }]
const deliveryOrders = [
  { id:'d1', store_id:storeId, do_number:'SJ-2026-0041', do_date:'2026-11-28', customer_name:'Bu Siti', customer_id:'cu1', driver_name:'Agus Setiawan', status:'dikirim', vehicle:vehicles[0], transaction_ids:[{transaction_id:'t1'}] },
  { id:'d2', store_id:storeId, do_number:'SJ-2026-0040', do_date:'2026-11-27', customer_name:'Pak Budi', customer_id:'cu2', driver_name:'Slamet Riyadi', status:'selesai', vehicle:vehicles[0], transaction_ids:[{transaction_id:'t2'}] },
  { id:'d3', store_id:storeId, do_number:'SJ-2026-0042', do_date:'2026-11-28', customer_name:'Haji Ahmad', customer_id:'cu3', driver_name:'Agus Setiawan', status:'disiapkan', vehicle:vehicles[0], transaction_ids:[{transaction_id:'t3'}] },
]

const suppliers = [
  { id:'s1', store_id:storeId, name:'PT Sumber Makmur', phone:'0333-111222', address:'Banyuwangi', created_at:'2026-01-01', updated_at:'2026-01-01' },
  { id:'s2', store_id:storeId, name:'CV Berkah Jaya', phone:'0333-333444', address:'Genteng', created_at:'2026-01-01', updated_at:'2026-01-01' },
]
const purchaseOrders = [
  { id:'po1', store_id:storeId, po_number:'PO-2026-0088', supplier_id:'s1', supplier_name:'PT Sumber Makmur', po_date:'2026-11-26', status:'confirmed', subtotal:1250000, discount:0, tax:0, shipping_cost:0, total:1250000, created_at:'2026-11-26', updated_at:'2026-11-26', items:[], supplier:suppliers[0] },
  { id:'po2', store_id:storeId, po_number:'PO-2026-0089', supplier_id:'s2', supplier_name:'CV Berkah Jaya', po_date:'2026-11-27', status:'submitted', subtotal:860000, discount:0, tax:0, shipping_cost:0, total:860000, created_at:'2026-11-27', updated_at:'2026-11-27', items:[], supplier:suppliers[1] },
]
const purchaseInvoices = [
  { id:'pi1', store_id:storeId, pi_number:'PI-2026-0031', supplier_id:'s1', supplier_name:'PT Sumber Makmur', invoice_date:'2026-11-20', due_date:'2026-11-27', subtotal:2100000, discount:0, tax:0, shipping_cost:0, total:2100000, paid_amount:1000000, remaining_amount:1100000, payment_status:'sebagian', created_at:'2026-11-20', updated_at:'2026-11-20', items:[], payments:[] },
  { id:'pi2', store_id:storeId, pi_number:'PI-2026-0032', supplier_id:'s2', supplier_name:'CV Berkah Jaya', invoice_date:'2026-11-24', due_date:'2026-12-08', subtotal:640000, discount:0, tax:0, shipping_cost:0, total:640000, paid_amount:0, remaining_amount:640000, payment_status:'belum_lunas', created_at:'2026-11-24', updated_at:'2026-11-24', items:[], payments:[] },
]

const routes = [
  ['/rest/v1/v_products', products],
  ['/rest/v1/categories', categories],
  ['/rest/v1/customers', customers],
  ['/rest/v1/transactions', transactions],
  ['/rest/v1/delivery_orders', deliveryOrders],
  ['/rest/v1/employees', employees],
  ['/rest/v1/vehicles', vehicles],
  ['/rest/v1/suppliers', suppliers],
  ['/rest/v1/purchase_orders', purchaseOrders],
  ['/rest/v1/purchase_invoices', purchaseInvoices],
  ['/rest/v1/goods_receipts', []],
  ['/rest/v1/purchase_returns', []],
  ['/rest/v1/stock_alerts', []],
  ['/rest/v1/notifications', []],
  ['/rest/v1/v_purchase_return_items', []],
  ['/rest/v1/po_items', []],
  ['/rest/v1/pi_items', []],
  ['/rest/v1/grn_items', []],
  ['/rest/v1/delivery_order_transactions', []],
  ['/rest/v1/chart_of_accounts', []],
]

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true })
const page = await ctx.newPage()
await page.route('**/rest/v1/**', async (route) => {
  const url = new URL(route.request().url())
  const path = url.pathname
  const match = routes.find(([p]) => path === p)
  if (!match) return route.continue()
  const rows = match[1]
  // crude limit/offset emulation for customers/transactions pagination
  let body = rows
  const limit = url.searchParams.get('limit')
  const offset = Number(url.searchParams.get('offset') || 0)
  if (limit) body = rows.slice(offset, offset + Number(limit))
  const headers = { 'content-type': 'application/json' }
  if (url.searchParams.get('select')?.includes('count')) {}
  if (route.request().headers()['prefer']?.includes('count=exact')) {
    headers['content-range'] = `0-${Math.max(0, rows.length - 1)}/${rows.length}`
  }
  await route.fulfill({ status: 200, headers, body: JSON.stringify(body) })
})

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
  await page.waitForTimeout(1500)
  await page.screenshot({path:`.tmp-shots/mock-${name}.png`, fullPage:true})
  console.log(name, page.url())
}
await browser.close()
