import {JSDOM} from 'jsdom'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import app from '../dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_tomo.sql','utf8'))
const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:()=>s.get(...args),run:()=>({meta:s.run(...args)})}}}},batch:commands=>commands.map(c=>c.run())}
const wait=(ms=60)=>new Promise(r=>setTimeout(r,ms))
const call=(path,opt={},owner='test')=>app.fetch(new Request('https://demo.invalid'+path,{...opt,headers:{...opt.headers,...owner?{'oai-authenticated-user-id':owner}:{}}}),{DB})
const windows=[],errors=[]
async function session(path){
 const body=await (await call(path)).text()
 const html=body.replace(/<script src=["']?([^"' >]+)["']?><\/script>/g,(_,f)=>'<script>'+fs.readFileSync('src/web/'+f.split('?')[0].replace(/^\//,''),'utf8')+'</script>')
 const w=new JSDOM(html,{url:'https://demo.invalid'+path,pretendToBeVisual:true,runScripts:'dangerously',beforeParse(w){
 w.addEventListener('error',e=>errors.push(e.message));w.AbortController=AbortController;w.fetch=async(...args)=>{const r=await call(...args);if(!r.ok)console.log(path,r.status,await r.clone().text());return r};w.scrollTo=()=>{};w.IntersectionObserver=class{observe(){}};w.matchMedia=()=>({matches:true});w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}
 }}).window
 windows.push(w);return w
}
const q=(w,s)=>w.document.querySelector(s),click=(w,s)=>{assert(q(w,s),s+' '+w.location.pathname+' '+w.document.body.textContent.slice(-280));q(w,s).click()}
const until=async f=>{const t=Date.now();while(!f()){await wait();if(Date.now()-t>3800)throw Error('timeout '+f+' '+errors)}return Date.now()-t}
async function action(w,a,inputs={}){
 const selector='[onclick*="'+a+'"]'
 await until(()=>q(w,selector));click(w,selector)
 for(const [k,v] of Object.entries(inputs))q(w,'[name="'+k+'"]').value=v
 click(w,'#submitter');await wait();assert(!q(w,'#fail').textContent,q(w,'#fail').textContent)
}
const api=(w,msg)=>w.fetch('/api/demo',msg?{method:'POST',body:JSON.stringify(msg)}:{})
try{
 const [home,cash,prep,pilot,boss,second,stock]=await Promise.all(['/store#sale','/pos','/prep','/rider','/admin','/rider-2','/inventory'].map(session))
 await wait(150)
 assert.deepEqual(errors,[])
 assert.equal((await call('/pos',{},'')).status,401)
 assert.equal((await call('/api/demo',{headers:{'X-Session':cash.eval('ticket')}},'outsider')).status,401)
 click(home,'.offers .take');click(home,'.checkoutBar button');click(home,'.grat button:nth-child(2)')
 q(home,'#pay').value='cod';q(home,'#pay').onchange();click(home,'#confirmAmount')
 console.log('automatic receipt ms',await until(()=>[cash,prep,boss].every(w=>w.eval('data.orders.length===1'))))
 click(home,'#inside .main');await wait()
 assert.equal(home.location.hash,'#track/1001')
 assert.equal((await api(home,{action:'collect',role:'cash',id:1001})).status,403)
 assert.equal((await api(cash,{action:'dispatch',id:1001})).status,403)
 for(const w of [home,cash,prep,pilot,second])assert(!('finance' in (await (await api(w)).json()).data))
 assert(!prep.eval('data.orders[0].price||data.orders[0].addr'))
 console.log('PASS scoped sessions and no private fields')
 await action(prep,'begin');await action(prep,'weigh',{cucumber:'1250'})
 await until(()=>home.eval('!!order(1001)?.ops.pending'))
 assert.equal((await api(cash,{action:'review',id:1001,version:1,accept:true})).status,403)
 click(home,'#screen .work button.main')
 await action(prep,'dispatch')
 await until(()=>pilot.eval('data.orders.length===1'))
 assert.equal((await api(second,{action:'deliver',id:1001})).status,403)
 assert.equal((await (await api(second)).json()).data.orders.length,0)
 console.log('PASS changed weight + customer approval + assigned courier only')
 let serial=0
 const rider=async text=>{const r=await pilot.fetch('/api/wa',{method:'POST',body:JSON.stringify({text,messageId:'msg'+(++serial)})});assert.equal(r.status,200);console.log((await r.json()).rider.reply)}
 await rider('استلمت');await rider('وصلت');await rider('تم التسليم')
 const amount=pilot.eval('data.orders[0].total')/100
 console.log('EGP',amount)
 await rider('حصلت '+amount+' جنيه')
 await action(cash,'collect',{amount})
 await until(()=>cash.eval('data.custody=== '+amount*100))
 await rider('وردت الفلوس');await until(()=>boss.eval('data.orders[0].ops.requestedAt')&&cash.eval('data.orders[0].ops.requestedAt'))
 await action(cash,'settle',{amount,ref:'DROP01'})
 assert.equal((await api(cash,{action:'settle',amount:amount*100,ref:'DUP',id:1001})).status,409)
 await until(()=>boss.eval('data.orders[0].ops.deposit==="DROP01"')&&home.eval('order(1001).paid')&&pilot.eval('data.orders[0].ops.settled'))
 assert.equal(cash.eval('data.custody'),0)
 assert.equal(stock.eval('data.stock.cucumber'),48750)
 console.log('PASS automatic staff sync, collected, deposited, custody zero, inventory 48750g')
 await action(cash,'manual',{cucumber:5000});click(cash,'#submitter')
 await until(()=>prep.eval('data.orders.length===2'))
 await action(cash,'cancel',{reason:'تجربة'})
 await until(()=>stock.eval('data.stock.cucumber===48750'))
 assert.deepEqual(errors,[]);console.log('PASS manual order + cancellation + stock restored')
}finally{windows.forEach(w=>w.close())}
