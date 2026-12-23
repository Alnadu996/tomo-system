import {start} from './server.mjs'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
const folder=mkdtempSync(tmpdir()+'/badr-'),path=folder+'/db'
let srv,url,count=0
async function boot(){
 srv=start(path,false);await new Promise(r=>srv.server.listen(0,'127.0.0.1',r))
 url='http://127.0.0.1:'+srv.server.address().port
}
const stop=()=>new Promise(r=>srv.server.close(r))
const ok=s=>console.log('PASS',++count,s)
async function api(role,m,code=200,wa=false){
 const r=await fetch(url+(wa?'/api/wa':'/api/demo'),{headers:{authorization:'Bearer '+srv.tokens[role]},...m?{method:'POST',body:JSON.stringify(m)}:{}})
 const v=await r.json()
 assert.equal(r.status,code,JSON.stringify([role,m,v.error]));return v
}
const get=async role=>(await api(role)).data
const text=(messageId,text,who='home',code=200)=>api(who,{messageId,text},code,true)
const order=async (role,id)=>(await get(role)).orders.find(t=>t.id===id)
const move=(role,id,action,props={},code)=>api(role,{id,action,...props},code)
const money=n=>(n/100).toFixed(2)
const current=async()=> (await get('manager')).finance.journal
const balance=async k=>(await current()).flatMap(e=>e.lines).reduce((n,[a,v])=>n+(a===k?v:0),0)
const items={'tomato-firm':1000,cucumber:4250}
const draft=(key,method='cod',gratuity=0)=>({action:'draft',key,addr:{name:'TEST',text:'Badr synthetic'},items,method,gratuity})
async function place(key,method='cod'){
 const d=(await api('home',draft(key,method))).draft
 return (await api('home',{...d.payload,action:'place'})).data.orders[0].id
}
async function pack(id,weights=items){
 await move('prep',id,'begin');await move('prep',id,'weigh',{items:weights})
}
async function dispatch(id,code=200){await move('prep',id,'dispatch',{rider:'أحمد',pack:500,freight:2000,overhead:300},code)}
const webhook=async (messages,good=true,code=200)=>{
 const body=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'TEST-BADR'},messages:messages.map(([id,body])=>({from:'SYN-A',id,type:'text',text:{body}}))}}]}]})
 const sig='sha256='+createHmac('sha256',good?srv.secret:'bad').update(body).digest('hex')
 const r=await fetch(url+'/webhook/whatsapp',{method:'POST',headers:{'x-hub-signature-256':sig},body});assert.equal(r.status,code)
}
try{
 await boot()
 await api('anonymous',null,401)
 await api('home',{action:'buy',role:'manager'},403)
 const q=(await api('home',draft('site1','cod',500))).draft
 assert.equal(q.payload.price.total,21300);assert.equal((await get('stock')).stock.cucumber,50000)
 ok('site draft 200 + 3 + 15 - 10 + 5 = 213; no reservation')
 const link='اربط '+q.number
 assert((await text('foreign',link,'neighbor')).rejected)
 await webhook([['a',link]],false,403);await webhook([['a',link]])
 const approve='موافق '+q.number+' V1 بمبلغ 213.00'
 assert((await text('a',link)).replay)
 await text('a','different','home',409)
 assert((await text('b',link)).rejected)
 assert((await text('c','تمام')).rejected)
 assert((await text('d',approve.replace('V1','V2'))).rejected)
 assert.equal((await get('cash')).orders.length,0)
 ok('signed webhook; replay, wrong owner, stale and ambiguous approvals blocked')
 await Promise.all([webhook([['e',approve]]),webhook([['e',approve]])])
 await api('home',{...q.payload,action:'place'})
 const id=1001
 assert.equal((await get('cash')).orders.length,1)
 assert.equal((await get('stock')).stock.cucumber,45750)
 assert.equal((await get('neighbor')).orders.length,0)
 for(const r of ['home','rider','cash','prep','stock'])assert(!('finance' in await get(r)))
 for(const r of ['prep','stock','cash','manager'])assert(!('addr' in await order(r,id)))
 await move('neighbor',id,'cancel',{reason:'x'},403);await move('home',id,'deliver',{},403)
 await move('rider',id,'collect',{},403)
 ok('one order/reservation across channels; role reads and writes isolated')
 await pack(id,{'tomato-firm':1000,cucumber:4500});await dispatch(id,409)
 const t=await order('home',id),total=t.ops.pending.price.total
 assert.equal(total,22315)
 assert((await text('f','موافق L-1001 V1 بمبلغ 223.15')).rejected)
 await text('g','موافق L-1001 V2 بمبلغ 223.15')
 await dispatch(id);await move('other',id,'deliver',{},403)
 await move('home',id,'cancel',{reason:'x'},409)
 await move('rider',id,'deliver')
 const pay={amount:total,ref:'CASH-01'}
 await move('rider',id,'claim',pay)
 await move('cash',id,'collect',pay)
 await move('cash',id,'collect',pay,409)
 assert.equal(await balance('courierCash'),total)
 await move('cash',id,'settle',{amount:1,ref:'DEPOSIT'},409)
 await move('cash',id,'settle',{amount:total,ref:'DEPOSIT'})
 await move('cash',id,'settle',{amount:total,ref:'DEPOSIT'},409)
 assert.equal(await balance('courierCash'),0);assert.equal(await balance('tipsDue'),-500)
 ok('weight V2, assigned courier, cash 223.15 deposited once; tips 5.00, custody 0.00')
 const ret={items:{cucumber:1000},reason:'test'}
 await move('home',id,'return',{...ret,items:{cucumber:4501}},409)
 assert(!(await text('rt1','مرتجع 1001 كيلو خيار')).rejected)
 await move('stock',id,'inspect',{fit:true})
 await move('stock',id,'inspect',{fit:true},409)
 assert.equal((await get('stock')).stock.cucumber,46500)
 const amount=(await order('home',id)).returned.amount
 assert.equal(amount,3870)
 const refund={amount,ref:'RF1'}
 await move('cash',id,'refund',{...refund,ref:'DEPOSIT'},409)
 await move('cash',id,'refund',refund)
 await move('cash',id,'refund',refund,409)
 assert.equal(await balance('refundDue'),0);assert.equal(await balance('drawer'),18445)
 ok('1kg returned; refund '+money(amount)+' once, drawer 184.45')
 const id2=await place('two')
 await pack(id2,{...items,cucumber:4600})
 await text('h','الغاء '+id2)
 await move('prep',id2,'begin',{},409)
 assert.equal((await get('stock')).stock.cucumber,46500)
 ok('cancel from WhatsApp during weight revision releases maximum reserved quantity')
 const id3=await place('three')
 await pack(id3);await dispatch(id3)
 await move('rider',id3,'refuse',{reason:'test'})
 await move('rider',id3,'deliver',{},409)
 assert.equal((await get('stock')).stock.cucumber,42250)
 await move('stock',id3,'receive',{fit:false})
 assert.equal((await get('stock')).stock.cucumber,42250)
 assert((await balance('waste'))>0)
 ok('door refusal held until inspection; spoiled stock expensed without sale')
 for(const method of ['instapay','vodafone']){
  const n=await place(method,method)
  await pack(n);await dispatch(n);await move('rider',n,'deliver')
  const tx={amount:(await order('cash',n)).price.total,ref:method}
  assert.equal((await order('home',n)).paid,false)
  await move('cash',n,'collect',{...tx,ref:'DEPOSIT'},409)
  await move('cash',n,'collect',tx)
  await move('home',n,'return',{items,reason:'test'})
  if(method==='instapay'){
   await move('stock',n,'inspect',{fit:false})
   await move('cash',n,'refund',{amount:tx.amount-1500,ref:'RF2'})
  }else await move('manager',n,'deny',{reason:'sample'})
  ok(method+' manual verification and return decision')
 }
 const msg='عايز كيلو طماطم جامدة، و4.25 كيلو خيار'
 const low=await text('low','كيلو خيار')
 assert(low.replies[0].includes('فاضل'))
 await text('new',msg,'neighbor');await text('address','العنوان مدينة بدر الحي الاول عمارة ١','neighbor');const d=(await text('newpay','كاش','neighbor')).draft
 assert.equal(d.payload.price.total,20800)
 const cmd='موافق '+d.number+' V1 بمبلغ 208.00'
 await text('yes',cmd,'neighbor')
 assert.equal((await get('neighbor')).orders.length,1)
 await stop();await boot()
 assert((await text('yes',cmd,'neighbor')).replay)
 assert.equal((await get('neighbor')).orders.length,1)
 ok('direct chat purchase 208.00, minimum enforced, durable replay after restart')
 await text('direct2',msg);await text('adr2','العنوان مدينة بدر الحي الثاني عمارة ٥');const v=(await text('cod2','كاش')).draft
 const code=v.number
 assert(!(await text('pay2','الدفع '+code+' إنستاباي')).rejected)
 const updated=await text('tip2','اشكر الطيار '+code+' 10')
 assert(updated.replies[0].includes('V3'))
 assert((await text('stale','موافق '+code+' V1 بمبلغ '+money(v.payload.price.total))).rejected)
 const newOrder=await text('approved',updated.replies[0].match(/موافق L-.*$/)[0])
 assert(!newOrder.rejected)
 const latest=newOrder.data.orders[0]
 assert.equal(latest.method,'instapay');assert.equal(latest.price.gratuity,1000)
 assert((await text('track','متابعة '+latest.id)).replies[0].includes('اتأكد'))
 await move('home',latest.id,'cancel',{reason:'cancel'})
 ok('chat payment, tip V3, status, cancellation and return commands')
 const one=await api('home',{...draft('last'),items:{carrot:50000}})
 const two=await api('neighbor',{...draft('last2'),items:{carrot:50000}})
 const race=await Promise.all([one,two].map((d,i)=>fetch(url+'/api/demo',{method:'POST',headers:{authorization:'Bearer '+srv.tokens[i?'neighbor':'home']},body:JSON.stringify({...d.draft.payload,action:'place'})})))
 assert.deepEqual(race.map(v=>v.status).sort(),[200,409])
 assert.equal((await get('stock')).stock.carrot,0)
 ok('last stock race from two accounts accepted only once')
 const state=await get('manager')
 assert.equal(new Set(state.orders.map(o=>o.id)).size,state.orders.length)
 for(const [sku,g] of Object.entries(state.stock)){
  const reserved=state.orders.filter(o=>!o.closed&&o.status<3).reduce((n,o)=>n+(o.items[sku]||0),0)
  assert.equal(g+reserved,state.finance.lots.filter(l=>l.sku===sku).reduce((n,l)=>n+l.remaining,0))
 }
 assert.equal(await balance('stock'),state.finance.lots.reduce((n,l)=>n+l.value,0))
 for(const e of await current())assert.equal(e.lines.reduce((n,[,v])=>n+v,0),0)
 for(const k of ['courierCash','refundDue','due'])assert.equal(await balance(k),0)
 ok('all lots, values, journals, receivables and custody reconcile')
 console.log('Final balances for ALL scenarios in EGP')
 for(const k of ['sales','drawer','bank','tipsDue','courierCash','refundDue','due','stock','cogs','waste','pack','rider','overhead'])console.log(k,money(await balance(k)))
}finally{if(srv.server.listening)await stop();rmSync(folder,{recursive:true,force:true})}
