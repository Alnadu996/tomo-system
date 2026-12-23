import {start} from './server.mjs'
import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const {server,tokens,secret}=start(),base='http://127.0.0.1:18787'
await new Promise(r=>server.listen(18787,'127.0.0.1',r))
const call=async(role,m)=>{
 const r=await fetch(base+'/api/demo',{headers:{authorization:'Bearer '+tokens[role]},...m?{method:'POST',body:JSON.stringify({id:1001,...m})}:{}})
 const result=await r.json();assert.equal(r.status,200,result.error);return result.data
}
let num=0
async function inject(messages,expected=200){
 const raw=JSON.stringify({entry:[{changes:[{value:{metadata:{phone_number_id:'TEST-BADR'},messages}}]}]})
 const sig='sha256='+createHmac('sha256',secret).update(raw).digest('hex')
 const resp=await fetch(base+'/webhook/whatsapp',{method:'POST',headers:{'x-hub-signature-256':sig},body:raw})
 assert.equal(resp.status,expected)
}
const event=(body,id='id'+(++num))=>({from:'SYN-A',type:'text',text:{body},id})
let seen=0
async function run(texts){
 const rows=texts.map(t=>event(t))
 await inject(rows);await inject(rows)
 const {stdout,stderr}=await promisify(execFile)('n8n',['execute','--id=TomoBadrQwenDev1','--rawOutput'],{timeout:170000})
 assert(stdout.includes('local_only'),'no workflow output')
 const msgs=(await call('home')).messages
 console.log('n8n CLI • PASS',texts.length,'events, signed batch replayed')
 console.log(texts, msgs.slice(seen));seen=msgs.length;return msgs.at(-1)
}
try{
 await inject([event('bad','')],409)
 let msg=await run(['احنا اربعة وعايزين حاجة تدفينا','يا تومو هاتلي كيلو طماطم ماسكة ومعاهم اربعة كيلو وربع خيار بلدي','العنوان مدينة بدر الحي الأول عمارة ٧','كاش','شكر 5','تمام'])
 assert((await call('home')).messages[0].includes('شوربة'))
 assert.equal((await call('cash')).orders.length,0)
 const approve=msg.match(/موافق L-\w+ V1 بمبلغ 213\.00/)[0]
 await run([approve,approve])
 assert.equal((await call('cash')).orders.length,1)
 assert.equal((await call('stock')).stock.cucumber,45750)
 await call('prep',{action:'begin'});await call('prep',{action:'weigh',items:{'tomato-firm':1000,cucumber:4500}})
 await run(['موافق L-1001 V1 بمبلغ 213.00','موافق L-1001 V2 بمبلغ 223.15'])
 await call('prep',{action:'dispatch',rider:'أحمد',pack:500,freight:2000,overhead:300})
 await call('rider',{action:'deliver'})
 for(const [role,action,ref] of [['rider','claim','CASH1'],['cash','collect','CASH1'],['cash','settle','DROP1']])await call(role,{action,ref,amount:22315})
 assert.equal((await call('cash')).custody,0)
 const o=(await call('home')).orders[0];assert(o.paid&&o.status===3&&o.price.total===22315)
 assert.equal((await call('neighbor')).orders.length,0)
 console.log('PASS site order',o.id,'cash 223.15, tip 5, cucumber remaining',(await call('stock')).stock.cucumber,'g, custody 0, customer isolation PASS')
}finally{server.close()}
