import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import './build.mjs';
const dir=mkdtempSync(join(tmpdir(),'gazar-accounting-')),base='http://127.0.0.1:44195';
const server=spawn(process.execPath,['scripts/local.mjs'],{env:{...process.env,PORT:'44195',GAZAR_STAGE_DIR:dir},stdio:['ignore','pipe','inherit']});
try{
 await once(server.stdout,'data');const keys=JSON.parse(readFileSync(join(dir,'access.json')));
 async function login(role){const r=await fetch(base+'/api/login',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({role,code:keys['STAGE_'+role.toUpperCase()]})});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0];}
 const staff=await login('cashier'),web=await login('a'),view=async cookie=>(await fetch(base+'/api/view',{headers:{cookie}})).json();
 async function action(cookie,op,args={},expected=200){const v=await view(cookie),body={op,eventId:crypto.randomUUID(),version:v.version,...args};const r=await fetch(base+'/api/action',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json();assert.equal(r.status,expected,JSON.stringify(j));return j;}
 const get=async c=>(await view(c)).talk;
 async function event(c,op,args={},status=200,reuse){const t=await get(web);const body=reuse||{op,rev:t.rev,eventId:crypto.randomUUID(),...args};const path=op==='staffQuote'?'/api/action':'/api/wa/event';const r=await fetch(base+path,{method:'POST',headers:{cookie:c,origin:base,'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json();assert.equal(r.status,status,JSON.stringify(j));return {j,body};}
 const msg=text=>event(web,'talkText',{text});
 await msg('طماطم');assert.match((await get(web)).log.at(-1).text,/الكمية/);
 let start=await event(web,'talkText',{text:'نص كيلو طماطم وربطة بقدونس و٣ حبات ليمون',mockVoice:true});assert.deepEqual((await get(web)).basket,{tomato:.5,parsley:1,lemonpiece:3});assert.ok((await event(web,'talkText',{},200,start.body)).j.duplicate);
 const draft=await get(web);const staffQuote=(basket,weights)=>event(staff,'staffQuote',{owner:'a',basket,weights});
 await event(web,'talkConfirm',{offerRev:draft.rev},409);await event(web,'staffQuote',{owner:'a',basket:draft.basket},403);
 await staffQuote(draft.basket,{tomato:{gross:.55,tare:.05}});let t=await get(web);assert.equal(t.offer.total,55);
 const prod=(await view(staff)).products.find(p=>p.id==='tomato');await action(staff,'product',{item:prod.id,previous:JSON.stringify([prod.price,prod.cost,prod.stock]),price:24,cost:prod.cost,stock:prod.stock});
 assert.ok((await event(web,'talkConfirm',{offerRev:t.rev})).j.needsReview);assert.equal((await view(staff)).orders.length,0);
 await staffQuote(draft.basket,{tomato:{gross:.55,tare:.05}});t=await get(web);assert.equal(t.offer.total,56);
 const ok=await event(web,'talkConfirm',{offerRev:t.rev});const id=ok.j.orderId;assert.ok((await event(web,'talkConfirm',{},200,ok.body)).j.duplicate);await event(web,'talkConfirm',{offerRev:t.rev},409);
 let orders=(await view(staff)).orders;assert.equal(orders.length,1);assert.equal(orders[0].id,id);assert.equal(orders[0].final,56);assert.equal(orders[0].state,'مؤكد');assert.ok(!orders[0].collected&&!orders[0].credits?.length);
 console.log(JSON.stringify({conversation:(await get(web)).log,cashier:id,final:56,orders:1,collected:false}));
 const cucumber=(await view(staff)).products.find(p=>p.id==='cucumber');await action(staff,'product',{item:cucumber.id,previous:JSON.stringify([cucumber.price,cucumber.cost,cucumber.stock]),price:cucumber.price,cost:cucumber.cost,stock:0});
 await msg('١ كيلو خيار');assert.match((await get(web)).log.at(-1).text,/مش متاحة/);await event(staff,'staffQuote',{owner:'a',basket:{cucumber:1},weights:{cucumber:{gross:1,tare:0}}},409);
 await staffQuote({tomato:.5},{tomato:{gross:.5,tare:0}});assert.match((await get(web)).log.at(-1).text,/تعديل الموظف/);
 await msg('تاكل إيه النهارده؟');await event(web,'cookPlan',{dish:'salad',servings:2,pantry:['onion']});t=await get(web);assert.equal(t.role,'ست البيت');assert.deepEqual(t.recipe,{tomato:.24});assert.ok(!t.log.at(-1).text.includes('جنيه'));await event(web,'talkConfirm',{offerRev:t.rev},409);
 await event(web,'handoff');assert.equal((await get(web)).role,'مي');await staffQuote({tomato:.24},{tomato:{gross:.25,tare:.01}});t=await get(web);const recipe=(await event(web,'talkConfirm',{offerRev:t.rev})).j.orderId;assert.equal((await view(staff)).orders.at(-1).id,recipe);
 const other=await login('b');assert.deepEqual((await view(other)).talk.log,[]);await msg('ربطة بقدونس');await staffQuote({parsley:1},{});t=await get(web);const written=await event(web,'talkConfirm',{offerRev:t.rev});assert.equal((await view(staff)).orders.at(-1).id,written.j.orderId);
 console.log('PASS written input, mock voice, ambiguity, unavailable item, revised quote, replay, cashier role, customer isolation, cooking handoff:',recipe);
}finally{server.kill();await once(server,'exit');rmSync(dir,{recursive:true,force:true});}
