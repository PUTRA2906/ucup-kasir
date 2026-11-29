import { chromium } from '@playwright/test'
const BASE='http://localhost:5174', SUPABASE='https://xkfvukkpjrjqqqroujqs.supabase.co'
const STORE_ID='59dcebdf-f2e8-4196-8584-cf2627fb9a2c', USER_ID='cdba8255-cb96-4fab-9a22-c53e786ed5a5'
const acc=(id,code,name,type,nb)=>({id,store_id:STORE_ID,code,name,type,normal_balance:nb,is_active:true,is_system:false,created_at:'2026-01-01T00:00:00Z',updated_at:'2026-01-01T00:00:00Z'})
const ACCOUNTS=[acc('a1','1-1000','Kas','aset','debit'),acc('a2','1-1100','Piutang Usaha','aset','debit'),acc('a4','2-1000','Utang Usaha','kewajiban','kredit'),acc('a6','4-1000','Penjualan','pendapatan','kredit'),acc('a8','6-1000','Beban Gaji','beban','debit')]
const journal=(id,number,date,desc,ref,lines)=>({id,store_id:STORE_ID,journal_number:number,entry_date:date,description:desc,reference_type:ref,status:'posted',created_at:date,updated_at:date,lines:lines.map((l,i)=>({id:`${id}-l${i}`,journal_id:id,account_id:l[0],debit:l[1],credit:l[2],account_code:ACCOUNTS.find(a=>a.id===l[0])?.code||'',account_name:ACCOUNTS.find(a=>a.id===l[0])?.name||''}))})
const JOURNALS=[
 journal('j1','JU-2026-0001','2026-11-02T02:10:00Z','Penjualan tunai harian','transaction',[['a1',1250000,0],['a6',0,1250000]]),
 journal('j2','JU-2026-0003','2026-11-08T07:40:00Z','Setoran kas ke bank','manual',[['a1',0,300000],['a2',300000,0]]),
]
const LEDGER_ROWS={a1:[
 {id:'r1',account_id:'a1',debit:1250000,credit:0,created_at:'2026-11-02T02:10:00Z',journal:JOURNALS[0]},
 {id:'r2',account_id:'a1',debit:0,credit:300000,created_at:'2026-11-08T07:40:00Z',journal:JOURNALS[1]},
],a2:[]}

const browser=await chromium.launch()
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
const page=await ctx.newPage()
page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE ERROR:',m.text())})
await page.addInitScript(([s,u])=>{localStorage.setItem('sb-xkfvukkpjrjqqqroujqs-auth-token',JSON.stringify({access_token:'m',refresh_token:'r',token_type:'bearer',expires_in:999999,expires_at:Math.floor(Date.now()/1000)+999999,user:{id:u,aud:'authenticated',role:'authenticated',email:'test@test.id',app_metadata:{},user_metadata:{}}}));localStorage.setItem(`ucup:membership:v1:${u}`,JSON.stringify({storeId:s,role:'owner',permissions:['finance.read','finance.write','dashboard.read'],cachedAt:Date.now()}))},[STORE_ID,USER_ID])
await page.route(`${SUPABASE}/**`, async r=>{const url=new URL(r.request().url());const p=url.pathname;const j=b=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(b),headers:{'access-control-allow-origin':'*'}})
 if(p.startsWith('/auth/v1/user'))return j({id:USER_ID,aud:'authenticated',role:'authenticated',email:'test@test.id',app_metadata:{},user_metadata:{}})
 if(p.startsWith('/rest/v1/store_members'))return j([{store_id:STORE_ID,role:'owner'}])
 if(p.startsWith('/rest/v1/role_permissions'))return j([{permission:'finance.read'},{permission:'finance.write'}])
 if(p.startsWith('/rest/v1/chart_of_accounts'))return j(ACCOUNTS)
 if(p.startsWith('/rest/v1/journal_entries')){const idF=url.searchParams.get('id');if(idF)return j(JOURNALS.find(x=>`eq.${x.id}`===idF)||null);return j(JOURNALS)}
 if(p.startsWith('/rest/v1/journal_lines')){const a=url.searchParams.get('account_id');return j(a?LEDGER_ROWS[a.replace('eq.','')]||[]:[])}
 return j([])})

// 1) Empty-mutation account detail
await page.goto(`${BASE}/finance/ledger?account=a2`); await page.waitForTimeout(2200)
await page.screenshot({path:'/tmp/ledger-mobile-empty-entries.png',fullPage:true})
// 2) tap row -> journal search
await page.goto(`${BASE}/finance/ledger?account=a1`); await page.waitForTimeout(2000)
await page.locator('table tbody tr').first().click(); await page.waitForTimeout(2200)
console.log('URL after row tap:', page.url())
await page.screenshot({path:'/tmp/ledger-to-journal.png',fullPage:true})
const searchVal = await page.locator('input').first().inputValue().catch(()=>'(none)')
console.log('search input value:', searchVal)
await browser.close()
