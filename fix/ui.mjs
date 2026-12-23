import {start} from './local.mjs'
import assert from 'node:assert/strict'
const {links,base,stop}=await start()
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']})
async function page(path){
 const ctx=await browser.newContext({viewport:{width:390,height:844}})
 const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto(links[path]);await p.waitForURL(base+'/'+path,{waitUntil:"domcontentloaded"})
 return p
}
try{
const [home,cash,prep,pilot,admin,chat]=await Promise.all(['store','pos','prep','rider','admin','chat'].map(page))
assert.equal((await home.request.get(base+'/admin')).status(),403)
assert.equal((await home.request.post(base+'/join',{headers:{origin:base},data:links.pos.split('#')[1]})).status(),403)
await home.goto(base+'/store#item/cucumber')
await home.locator('.detail .chips button').last().click()
for(let i=0;i<12;i++)await home.locator('.detail .counter button').first().click()
await home.locator('.detail button[onclick="cart()"]').click()
await home.locator('.checkoutBar button').first().click()
await home.locator('.grat button:nth-child(2)').first().click()
await home.selectOption('#pay','cod');await home.click('#confirmAmount')
await Promise.all([cash,prep,admin].map(p=>p.waitForFunction(()=>data.orders.length===1)))
await home.click('#inside .main');await home.waitForFunction(()=>location.hash==='#track/1001')
console.log('PASS UI','six browser contexts','width',await home.evaluate(()=>document.body.scrollWidth))
async function action(p,act,inputs={}){
 await p.locator('[onclick*="'+act+'"]').first().click()
 for(const [k,v] of Object.entries(inputs))await p.fill('[name="'+k+'"]',String(v))
 await p.click('#submitter');await p.waitForFunction(()=>!document.querySelector('#submitter')?.getBoundingClientRect().width)
}
await action(prep,'begin');await action(prep,'weigh',{cucumber:5250})
await home.waitForFunction(()=>!!order(1001)?.ops.pending)
await home.click('#screen .work button.main');await action(prep,'dispatch')
await pilot.waitForFunction(()=>data.orders.length===1)
let serial=0;const rider=async text=>console.log(await pilot.evaluate(async text=>(await (await fetch('/api/wa',{method:'POST',body:JSON.stringify({text,messageId:crypto.randomUUID()})})).json()).rider.reply,text))
for(const t of ['استلمت','وصلت','تم التسليم'])await rider(t)
let amount=(await cash.evaluate(()=>({data}))).data.orders[0].price.total/100
await rider('حصلت '+amount+' جنيه')
await cash.waitForFunction(()=>!!data.orders[0].ops.claim);await action(cash,'collect',{amount});await rider('وردت الفلوس')
await cash.waitForFunction(()=>!!data.orders[0].ops.requestedAt);await action(cash,'settle',{amount,ref:'DROP01'})
await Promise.all([admin.waitForFunction(()=>data.orders[0].ops.deposit==='DROP01'),home.waitForFunction(()=>order(1001).paid),pilot.waitForFunction(()=>data.orders[0].ops.settled)])
console.log('PASS UI paid and settled',amount,(await cash.evaluate(()=>({data}))).data.custody)
assert.equal(await cash.evaluate(()=>data.custody),0)
assert.equal(await chat.evaluate(()=>data.orders.length),0)
async function say(t){
 await chat.fill('#msg',t);await chat.click('#send');await chat.waitForFunction(()=>!el('msg').value)
 return chat.evaluate(()=>data.messages.at(-1))
}
await say('٥ كيلو خيار')
await say('العنوان مدينة بدر الحي الأول عمارة ١٢')
const reply=await say('كاش')
await say(reply.match(/موافق L-\w+ V1 بمبلغ 218.00/)[0])
await cash.waitForFunction(()=>data.orders.length===2)
assert.equal(await home.evaluate(()=>state.orders.length),1)
console.log('PASS WA desk -> POS; customer isolation; session replay blocked')
await action(prep,'begin');await action(prep,'weigh',{cucumber:5000});await action(prep,'dispatch')
await action(pilot,'pickup');await action(pilot,'deliver');await action(pilot,'claim',{amount:218,ref:'CASH02'})
await action(cash,'collect',{amount:218});await action(pilot,'handover');await action(cash,'settle',{amount:218,ref:'DROP02'})
await Promise.all([admin.waitForFunction(()=>data.orders[0].ops.deposit==='DROP02'),chat.waitForFunction(()=>data.orders[0].paid),pilot.waitForFunction(()=>data.orders[0].ops.settled)])
assert.equal(await cash.evaluate(()=>data.custody),0)
console.log('PASS WA desk -> prep -> rider UI -> cashier -> manager, settled 218, custody zero')
}finally{await browser.close();stop()}
