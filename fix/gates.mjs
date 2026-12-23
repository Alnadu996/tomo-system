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
let seq=0
const say=async (text,path='second',messageId='sim'+(++seq))=>api(path,{text,messageId},true)
import {receive,fixture} from './fixture-wa.mjs'
for(const who of Object.keys(roles)){
 for(const path of ['store','chat','pos','prep','admin','inventory','rider','rider-2']){
  const allowed=path==='store'||path==='chat'?['store','second'].includes(who)||who.startsWith('buyer'):path===who
  const r=await app.fetch(new Request('https://test.invalid/'+path,{headers:{'oai-authenticated-user-id':'manager'}}),{DB,member:roles[who]})
  assert.equal(r.status,allowed?200:403,who+'/'+path)
 }
}
assert.equal(db.prepare('select count(*) n from tomo_workspaces').get().n,1)
const forbidden=await app.fetch(new Request('https://test.invalid/api/demo',{headers:{'X-Session':tickets.admin}}),{DB,member:'home'})
assert.equal(forbidden.status,401)
console.log('PASS 128 identity/portal combinations, single shared workspace, wrong ticket blocked')
const p={key:'test',items:{cucumber:5000},method:'cod',addr:{name:'تجربة',text:'مدينة بدر الحي الأول عمارة ١٢'}}
const d=(await api('store',{...p,action:'draft'})).draft.payload
const q=(await api('pos',{...p,action:'quote'})).quote
assert.deepEqual(q,d.price);assert.equal(q.total,21800);assert.equal(q.off,0)
for(const text of ['خارج مدينة بدر موقع تجريبي','مدينة بدر الحي الثاني عمارة ١٢','مدينة بدر الحي الأول عمارة 12 خارج بدر','مدينة بدر','مدينة بدر الحي الأول عمارة 0']){
 const addr={...p.addr,text}
 for(const [actor,action] of [['store','draft'],['store','place'],['pos','quote'],['pos','place']])await api(actor,{...d,key:'bad',addr,action},false,409)
 assert.match((await say('العنوان '+text)).replies.at(-1),/نطاق التجربة/)
}
await api('admin',{action:'offer'},false,403)
await api('store',{...p,coupon:'BADR10',action:'draft'},false,409)
console.log('PASS 5 outside/invalid addresses x 5 paths; no coupon or offer; 200 + 3 + 15 = 218')
for(const t of ['٥ كيلو خيار','العنوان مدينة بدر الحي الأول عمارة 12','كاش'])var reply=(await say(t)).replies.at(-1)
const confirm=reply.match(/موافق L-\w+ V1 بمبلغ 218.00/)[0]
await say('العنوان خارج مدينة بدر')
assert((await say(confirm)).rejected)
assert.equal((await api('pos')).data.orders.length,0)
const original=Date.now;Date.now=()=>original()+601000
await api('store',{...d,action:'place'},false,409);Date.now=original
assert.throws(()=>receive(fixture('كاش','unknown','e'),api))
const invalid=fixture('كاش','second','e');invalid.entry[0].changes[0].value.metadata.phone_number_id='OTHER'
assert.throws(()=>receive(invalid,api))
console.log('PASS revoked WA approval, expired price, unregistered sender and unrelated inbox blocked')
const order=(await api('pos',{...d,key:'counter',action:'place'})).data.orders[0]
await api('prep',{action:'begin',id:order.id})
await api('prep',{action:'weigh',items:{cucumber:4999},id:order.id},false,409)
assert.equal((await api('store')).data.orders.length,0)
console.log('PASS manual POS order, underweight below minimum blocked, customer isolation')
