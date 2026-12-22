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
const tickets={}
for(const path of ['store','prep','pos','admin','rider','rider-2','inventory']){
 const r=await app.fetch(new Request('https://test.invalid/'+path,{headers:{'oai-authenticated-user-id':'demo'}}),{DB})
 tickets[path]=(await r.text()).match(/const ticket="([^"]+)"/)[1]
}
async function api(path,m,wa=false,expected=200){
 const r=await app.fetch(new Request('https://test.invalid/api/'+(wa?'wa':'demo'),{headers:{'oai-authenticated-user-id':'demo','X-Session':tickets[path]},...m?{method:'POST',body:JSON.stringify(m)}:{}}),{DB})
 const v=await r.json()
 if(expected===-1&&r.status===409)return {rider:{code:'blocked',reply:v.error}};assert.equal(r.status,expected===-1?200:expected,JSON.stringify([path,m,v.error]))
 return v
}
const secret=randomBytes(32)
const auth=body=>'sha256='+createHmac('sha256',secret).update(body).digest('hex')
const verifiedActors=new Map([['SYN-R1','rider'],['SYN-R2','rider-2']])
const command=new Function(fs.readFileSync('src/commands.js','utf8')+';return command')()
const server=createServer(async(req,res)=>{
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 try{
 if(req.method!=='POST'||req.headers.origin||req.headers.host!=='127.0.0.1:18789')return send(403,{})
 const parts=[];for await(const part of req)parts.push(part)
 const raw=Buffer.concat(parts)
 if(req.url==='/webhook/whatsapp'){
  const provided=Buffer.from(req.headers['x-hub-signature-256']||''),valid=Buffer.from(auth(raw))
  if(valid.length!==provided.length||!timingSafeEqual(valid,provided))return send(403,{})
  const events=[]
  for(const entry of JSON.parse(raw).entry)for(const change of entry.changes){
   if(change.value.metadata.phone_number_id!=='TEST-BADR')return send(403,{})
   for(const m of change.value.messages){
    if(!verifiedActors.has(m.from))return send(403,{})
    if(!/^[A-Za-z0-9._:-]{1,160}$/.test(m.id||'')||m.type!=='text'||typeof m.text?.body!=='string'||!m.text.body.trim()||m.text.body.length>280)return send(400,{})
    events.push({messageId:m.id,from:m.from,text:m.text.body})
   }
  }
  db.exec('BEGIN')
  for(const e of events){
   const prev=db.prepare('SELECT body FROM events WHERE mid=?').get(e.messageId)
   if(prev&&prev.body!==JSON.stringify(e)){db.exec('ROLLBACK');return send(409,{})}
   db.prepare('INSERT OR IGNORE INTO events(mid,body) VALUES(?,?)').run(e.messageId,JSON.stringify(e))
  }
  db.exec('COMMIT');return send(200,{accepted:events.length})
 }
 if(req.headers['x-tomo-sandbox']!=='fixtures-only')return send(403,{})
 if(req.url==='/pending')return send(200,db.prepare('SELECT body FROM events WHERE response IS NULL ORDER BY seq LIMIT 50').all().map(r=>JSON.parse(r.body)))
 if(req.url!=='/apply')return send(404,{})
 const e=JSON.parse(raw),row=db.prepare('SELECT * FROM events WHERE mid=?').get(e.messageId)
 if(!row)return send(403,{})
 const orig=JSON.parse(row.body),actor=verifiedActors.get(orig.from)
 if(actor!==e.actor||orig.text!==e.text||orig.from!==e.from)return send(403,{})
 assert.deepEqual(e.cmd,command(orig.text))
 if(row.response)return send(200,JSON.parse(row.response))
 if(row.seq!==db.prepare('SELECT min(seq) AS seq FROM events WHERE response IS NULL').get().seq)return send(409,{})
 const result=(await api(actor,orig,true,-1)).rider
 db.prepare('UPDATE events SET response=? WHERE mid=?').run(JSON.stringify(result),e.messageId)
 return send(200,result)
 }catch(e){console.error(e.message);send(400,{error:'invalid'})}
})
const post=async(messages,status=200,valid=true)=>{
 const raw=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'TEST-BADR'},messages}}]}]})
 const r=await fetch('http://127.0.0.1:18789/webhook/whatsapp',{method:'POST',body:raw,headers:{'x-hub-signature-256':valid?auth(raw):'wrong'}})
 assert.equal(r.status,status)
}
let serial=0
const msg=(body,id='MID'+(++serial),from='SYN-R1')=>({from,id,type:'text',text:{body}})
const evt=(text,messageId='d'+(++serial))=>({text,messageId})
const record=async label=>{
 const pos=(await api('pos')).data,admin=(await api('admin')).data,o=admin.orders.at(-1)
 const sum=k=>admin.finance.journal.flatMap(e=>e.lines).reduce((n,[a,b])=>n+(a===k?b:0),0)
 assert.equal(pos.custody,sum('courierCash'))
 console.log(label,JSON.stringify({status:o.status,claim:o.ops.claim,paid:o.paid,custody:pos.custody/100,drawer:sum('drawer')/100,due:sum('due')/100,tip:-sum('tipsDue')/100}))
 return {o,pos,sum}
}
async function batch(...texts){
 const events=texts.map(t=>msg(t))
 await post(events);await post(events)
 const {stdout}=await promisify(execFile)('n8n',['execute','--id=TomoRiderDEV001','--rawOutput'],{timeout:80000})
 assert(stdout.includes('"status": "success"'))
 const replies=events.map(e=>JSON.parse(db.prepare('SELECT response FROM events WHERE mid=?').get(e.id).response))
 assert(replies.every(Boolean));console.log('n8n PASS',replies.map(x=>x.reply))
 return replies
}
async function prepare(key,method='cod'){
 const payload={items:{'tomato-firm':1000,cucumber:4250},key,method,addr:{name:'بيت اختبار',text:'مدينة بدر'},gratuity:500}
 const price=(await api('store',{...payload,action:'draft'})).draft.payload.price
 const id=(await api('store',{...payload,price,action:'place'})).data.orders[0].id
 for(const step of [{action:'begin'},{action:'weigh',items:payload.items},{action:'dispatch',rider:'أحمد',pack:500,freight:2000,overhead:300}])await api('prep',{id,...step})
 return id
}
await new Promise(r=>server.listen(18789,'127.0.0.1',r))
try{
 const id=await prepare('first')
 await post([msg('استلمت')],403,false);await post([msg('تم التسليم','a','UNKNOWN')],403);await post([msg('','bad')],400)
 assert.equal((await api('rider-2',evt('استلمت #1001'),true)).rider.code,'unavailable')
 await api('rider',evt('تم التسليم'),true,409)
 await api('rider',{action:'settle',id,amount:21300},false,403)
 await api('store',evt('تم التسليم'),true)
 assert.equal((await record('assigned')).o.status,1)
 await post([msg('طلباتي','peek')]);await post([msg('تم التسليم','peek')],409)
 assert.equal((await batch('استلمت','وصلت #١٠٠١','استلمت')).at(-1).code,'blocked')
 const r=await record('pickup');assert.equal(r.o.status,2);assert(r.o.ops.pickedAt&&r.o.ops.arrivedAt)
 await api('rider',evt('استلمت'),true,409)
 const answers=await batch('تم التسليم','حصلت ١٩٠ جنيه','استلمت ٢١٣ جنيه #١٠٠١','عهدتي')
 assert.equal(answers[1].code,'mismatch')
 let t=await record('cash waiting');assert(!t.o.paid&&t.sum('due')===21300&&t.pos.custody===0)
 await api('rider',evt('وردت الفلوس'),true,409)
 await api('pos',{action:'collect',id,ref:t.o.ops.claim,amount:21300})
 assert.equal((await record('cash approved')).pos.custody,21300)
 const settle={action:'settle',id,amount:21300,ref:'DEPOSIT-01'}
 await api('pos',settle,false,409)
 await batch('وردت الفلوس','عهدتي','خلصت الوردية')
 assert.equal((await record('requested')).pos.custody,21300)
 await api('pos',{...settle,amount:19000},false,409)
 await api('pos',settle);await api('pos',settle,false,409)
 const end=await record('deposited')
 assert.equal(end.pos.custody,0);assert.equal(end.sum('drawer'),21300);assert.equal(end.sum('tipsDue'),-500);assert.equal(end.sum('due'),0)
 await batch('عهدتي','خلصت الوردية')
 assert.equal((await api('inventory')).data.stock.cucumber,45750)
 assert.equal((await api('store')).data.orders[0].paid,true)
 const first=db.prepare("SELECT body FROM events WHERE mid='peek'").get()
 assert.equal((await api('rider',JSON.parse(first.body),true)).rider.replayed,true)
 const id2=await prepare('two','instapay'),id3=await prepare('three')
 assert.equal((await api('rider',evt('استلمت'),true)).rider.code,'choose')
 await api('rider',evt('استلمت #'+id2),true);await api('rider',evt('تم التسليم #'+id2),true)
 assert.equal((await api('rider',evt('حصلت ٢١٣ جنيه #'+id2),true)).rider.code,'bank')
 await api('rider',evt('استلمت #'+id3),true);await api('rider',evt('العميل رفض #'+id3),true)
 await api('rider',evt('تم التسليم #'+id3),true)
 assert.equal((await api('admin')).data.orders[0].status,2)
 await api('inventory',{action:'receive',id:id3,fit:true})
 console.log('PASS signature, unknown sender, wrong rider, role enforcement, duplicate, conflicting ID, wrong amount, multiple orders, transfer, refusal, inventory')
}finally{server.close();db.close()}
