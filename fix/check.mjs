import {receive,fixture} from './fixture-wa.mjs'
import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import app from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_tomo.sql','utf8'))
db.exec("CREATE TABLE events(seq INTEGER PRIMARY KEY,mid TEXT UNIQUE,body TEXT,response TEXT)")
const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:()=>s.get(...args),run:()=>({meta:s.run(...args)})}}}},batch:commands=>commands.map(c=>c.run())}
const roles={store:'home',second:'neighbor',pos:'cash',admin:'manager',inventory:'stock',prep:'prep',rider:'rider','rider-2':'other'}
for(let n=3;n<=10;n++)roles['buyer'+n]='buyer'+n
const tickets={}
for(const path of Object.keys(roles)){
 const url=path.startsWith('buyer')?'store':path
 const r=await app.fetch(new Request('https://test.invalid/'+url),{DB,member:roles[path]})
 tickets[path]=(await r.text()).match(/const ticket="([^"]+)"/)[1]
}
async function api(path,m,wa=false,expected=200){
 const r=await app.fetch(new Request('https://test.invalid/api/'+(wa?'wa':'demo'),{headers:{'X-Session':tickets[path]},...m?{method:'POST',body:JSON.stringify(m)}:{}}),{DB,member:roles[path]})
 const v=await r.json()
 if(expected===-1&&r.status===409)return {rider:{code:'blocked',reply:v.error}};assert.equal(r.status,expected===-1?200:expected,JSON.stringify([path,m,v.error]))
 return v
}
let seq=0,primary='store',alternate='second'
const say=async (text,path=alternate,messageId='sim'+(++seq))=>receive(fixture(text,path,messageId),api)
let a=await api('admin')
assert.deepEqual(a.data.offers,[])
const report={orders:[],checks:[],wa:[]},ok=s=>report.checks.push(s)
const read=async path=>(await api(path)).data
const sums=async()=>{let j=(await read('admin')).finance.journal,b={};for(let e of j){assert.equal(e.lines.reduce((a,[k,v])=>a+v,0),0);for(let [k,v] of e.lines)b[k]=(b[k]||0)+v}return b}
const acts=async(path,m,status=200)=>api(path,m,false,status)
const cfg=(key,items,method='cod',gratuity=0)=>({key,items,method,addr:{name:'TEST '+key,text:'مدينة بدر الحي الأول عمارة 12'},gratuity})
const draft=async(p,status=200)=>acts(primary,{action:'draft',...p},status)
async function web(p){let price=(await draft(p)).draft.payload.price;let m={...p,action:'place',price};let order=(await acts(primary,m)).data.orders[0];await acts(primary,m);return order}
const wa=async text=>{let m=await say(text);if(m.rejected)throw Error(text+' '+m.replies);return m.replies.at(-1)}
async function chat(i,txt,method,tip){
 await wa('ابدأ من جديد')
 const msgs=[txt,'العنوان مدينة بدر الحي الأول عمارة '+i,method,...tip?['شكر '+tip]:[]]
 let out
 for(let t of msgs){out=await wa(t);if(i===2)report.wa.push([t,out])}
 let confirm=out.match(/موافق L-\w+ V\d+ بمبلغ [\d.]+/)?.[0];assert(confirm,out)
 assert.equal((await say('تمام')).rejected,true)
 assert.equal((await say(confirm+'9')).rejected,true)
 let msgId='approved'+i,r=await say(confirm,alternate,msgId);assert(!r.rejected,r.replies)
 assert.equal((await say(confirm,alternate,msgId)).replay,true)
 if(i===2)report.wa.push([confirm,r.replies])
 return r.data.orders[0]
}
await draft(cfg('low',{cucumber:4999}),409)
assert.match(await wa('كيلو خيار'),/فاضل/);ok('Minimum enforced on site (199.96) and WA (40)')
const methods=['cod','instapay','cod','vodafone','cod','cod','instapay','cod','vodafone','cod']
const baskets=[[{cucumber:5000},'٥ كيلو خيار'],[{potato:5000,onion:3500},'٥ كيلو بطاطس، ٣٫٥ كيلو بصل'],[{banana:3000,orange:3000},'٣ كيلو موز، ٣ كيلو برتقال'],[{carrot:2000,zucchini:5000},'٢ كيلو جزر، ٥ كيلو كوسة'],[{'tomato-firm':2000,cucumber:3500},'٢ كيلو طماطم جامدة، ٣٫٥ كيلو خيار']]
const expected={...a.data.stock}
for(let i=1;i<=10;i++){
 let method=methods[i-1],tip=i===3?5:i===6?10:0,[items,txt]=baskets[Math.floor((i-1)/2)],site=i%2,customer=i<3?(site?'store':'second'):'buyer'+i
 if(site)primary=customer;else alternate=customer
 let o=site?await web(cfg('S'+i,items,method,tip*100)):await chat(i,txt,({cod:'كاش',instapay:'إنستاباي',vodafone:'فودافون كاش'})[method],tip)
 let id=o.id;assert.equal(id,1000+i);assert.deepEqual(o.items,items);assert.equal(o.method,method);assert.equal(o.price.off,0)
 assert.equal((await read('pos')).orders.length,i);assert.equal((await read('prep')).orders[0].id,id)
 const prep=(action,f={},status)=>acts('prep',{action,id,...f},status)
 const pos=(action,f={},status)=>acts('pos',{action,id,...f},status)
 const rider=(text)=>say(text+' #'+id,'rider')
 await prep('begin')
 let weighed={...items};if(i<=2)weighed.cucumber+=250
 await prep('weigh',{items:weighed})
 if(i<=2){
 let so=(await read(customer)),pending=so.orders[0].ops.pending
 assert(pending);await prep('dispatch',{rider:'أحمد',pack:500,freight:2000,overhead:300},409)
 await pos('review',{version:1,accept:true},403)
 if(site)await acts(customer,{action:'review',id,accept:true,version:so.orders[0].ops.version})
 else{const approve=so.messages.findLast(m=>m.includes('موافق L-'+id));assert(approve,so.messages);await wa(approve.slice(approve.indexOf('موافق')))}
 }
 for(let [k,g] of Object.entries(weighed))expected[k]-=g
 assert.deepEqual((await read('inventory')).stock,expected)
 await prep('dispatch',{rider:'أحمد',pack:500,freight:2000,overhead:300})
 await acts('rider-2',{action:'pickup',id},403)
 await rider('استلمت');await rider('وصلت');await rider('تم التسليم')
 let f=(await read('pos')).orders[0];assert.equal(f.status,3);assert(!f.paid)
 let {sub,total,fee,off,delivery}=f.price;assert.equal(fee,Math.round(sub*0.015));assert.equal(total,sub+fee+1500+tip*100)
 let ref='BANK-'+id
 if(method==='cod'){
 await rider('حصلت '+(total/100)+' جنيه')
 ref=(await read('pos')).orders[0].ops.claim;assert(ref)
 }else assert.equal((await rider('حصلت '+(total/100)+' جنيه')).rider.code,'bank')
 await pos('collect',{ref,amount:total-1},409)
 assert.equal((await read(customer)).orders.find(x=>x.id===id).paid,false)
 if(method!=='cod')await pos('collect',{ref,amount:total},409)
 await pos('collect',{ref,amount:total,verified:method!=='cod'});await pos('collect',{ref,amount:total},409)
 const held=(await read('pos')).custody
 assert.equal(held,method==='cod'?total:0)
 if(held){
 const d={ref:'DROP-'+id,amount:total}
 await pos('settle',d,409);await rider('وردت الفلوس');await pos('settle',{...d,amount:total-1},409)
 await pos('settle',d);await pos('settle',d,409)
 }
 assert.equal((await read('pos')).custody,0)
 let final=(await read(customer)).orders[0];assert(final.paid&&final.status===3)
 let admin=(await read('admin')).orders[0];assert.equal(admin.channel,site?'site':'wa')
 const ledger=await sums();assert.equal(ledger.due,0);assert.equal(ledger.courierCash||0,0)
 report.orders.push({id,channel:admin.channel,method,items:weighed,sub,fee,delivery,tip:tip*100,total,held,closing:0,net:admin.ops.net,cost:admin.ops.cost})
 console.log('PASS',id,admin.channel,method,total)
}
primary='store';alternate='second'
for(let n=1;n<=10;n++)assert.deepEqual((await read(n===1?'store':n===2?'second':'buyer'+n)).orders.map(o=>o.id),[1000+n])
report.stock=expected;report.ledger=await sums();console.log(report.ledger)
ok('Replay and stale amount rejected, changed weights require customer consent, wrong rider blocked, manual transfers only, exact collection and handover once, journal balanced')
fs.writeFileSync('result.json',JSON.stringify(report,null,2))
const testFile='exceptions.json'
let ex=[]
const pass=(s)=>{console.log(s);ex.push(s)}
let start=(await read('inventory')).stock.cucumber
let id=(await web(cfg('cancel',{cucumber:5000}))).id
await acts(primary,{action:'cancel',id,reason:'test'});await acts(primary,{action:'cancel',id,reason:'test'},409)
assert.equal((await read('inventory')).stock.cucumber,start);pass('Cancel once restores stock')
id=(await web(cfg('refuse',{cucumber:5000}))).id
for(const m of [{action:'begin'},{action:'weigh',items:{cucumber:5000}},{action:'dispatch',rider:'أحمد',pack:500,freight:2000,overhead:300}])await acts('prep',{id,...m})
await say('استلمت #'+id,'rider');await say('العميل رفض #'+id,'rider');await acts('rider',{action:'deliver',id},409)
await acts('inventory',{action:'receive',id,fit:true});assert.equal((await read('inventory')).stock.cucumber,start);assert.equal((await sums()).pack,5500);pass('Refusal no sale + 28 EGP expenses + stock restored after inspection')
id=1001
await acts(primary,{action:'return',id,items:{cucumber:1000},reason:'test'})
await acts('inventory',{action:'inspect',id,fit:true})
const refund={action:'refund',amount:4060,id,ref:'RETURN01'}
await acts('pos',refund);await acts('pos',refund,409)
let bal=await sums();assert.equal(bal.refundDue,0);assert.equal(bal.drawer,report.ledger.drawer-4060);assert.equal((await read('inventory')).stock.cucumber,start+1000)
pass('Partial return 1 kg = EGP 40.60 refunded once')
await acts(primary,{action:'collect',id,amount:1,ref:'X'},403)
assert(!(await read('prep')).orders.some(o=>o.price||o.addr));pass('Prep projection limited; customer cannot collect')
assert(!(await read('second')).orders.find(o=>o.id===1001));pass('Separate demo customer views')
const cross=await draft(cfg('cross',{cucumber:5000}))
const link='اربط '+cross.draft.number;assert((await say(link)).rejected)
await say(link,'store');const cmd='موافق '+cross.draft.number+' V1 بمبلغ 218.00'
let fromWA=await say(cmd,'store');assert(!fromWA.rejected,fromWA.replies)
let after=await read('pos');let replay=await acts(primary,{action:'place',...cross.draft.payload});assert.equal(replay.data.orders[0].id,after.orders[0].id);assert.equal((await read('pos')).orders.length,after.orders.length)
pass('Site draft -> WA approval -> site retry: one order; other owner blocked')
const staleP=cfg('stale',{cucumber:5000}),sd=(await draft(staleP)).draft
await acts(primary,{action:'place',...sd.payload,price:{...sd.payload.price,total:1}},409);pass('Tampered total rejected')
const q1=cfg('raceA',{cucumber:20000}),q2=cfg('raceB',{cucumber:20000})
const pair=await Promise.all([draft(q1),draft(q2)])
const race=await Promise.allSettled(pair.map(x=>acts(primary,{...x.draft.payload,action:'place'})))
assert.equal(race.filter(x=>x.status==='fulfilled').length,1);assert.equal((await read('inventory')).stock.cucumber,start+1000-5000-20000)
pass('Concurrent reservations: one wins, no oversell')
fs.writeFileSync(testFile,JSON.stringify(ex,null,2))
