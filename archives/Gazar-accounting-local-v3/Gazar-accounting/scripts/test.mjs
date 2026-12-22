import './build.mjs';
import {verifyProviderSignature} from '../server/provider-signature.mjs';
import {createHmac} from 'node:crypto';
import {unitKey,needsReview} from '../server/model.mjs';
import {uiCheck} from './ui-check.mjs';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
const dir=mkdtempSync(join(tmpdir(),'gazar-qa-')),port=44183,base='http://127.0.0.1:'+port;
let processHandle,stageDir=dir;
async function start(){processHandle=spawn(process.execPath,['scripts/local.mjs'],{env:{...process.env,PORT:String(port),GAZAR_STAGE_DIR:stageDir},stdio:['ignore','pipe','inherit']});await Promise.race([once(processHandle.stdout,'data'),once(processHandle,'exit').then(()=>{throw Error('startup failed');})]);}
async function stop(){if(processHandle&&processHandle.exitCode===null&&processHandle.signalCode===null){const exited=once(processHandle,'exit');processHandle.kill();await exited;}}
async function call(cookie,path,body,expected=200){const res=await fetch(base+path,{method:body?'POST':'GET',headers:{cookie,origin:base,'content-type':'application/json'},body:body&&JSON.stringify(body)});const result=await res.json();assert.equal(res.status,expected,JSON.stringify(result));return result;}
async function login(role){const keys=JSON.parse(readFileSync(stageDir+'/access.json'));const r=await fetch(base+'/api/login',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({role,code:keys['STAGE_'+role.toUpperCase()]})});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0];}
const state=c=>call(c,'/api/view');
async function action(c,op,params={},wa=false,expected=200){const s=await state(c);if(op==='cash'&&s.role==='cashier'){params={proof:'TEST-'+params.id,verified:true,received:Math.round((s.orders.find(o=>o.id===params.id)?.final||0)*100),...params};}return call(c,wa?'/api/wa/event':'/api/action',{eventId:crypto.randomUUID(),version:s.version,op,...params},expected);}
try{
 const fixture=Buffer.from('{"demo":true}'),fixtureKey='synthetic-test-only',signature='sha256='+createHmac('sha256',fixtureKey).update(fixture).digest('hex');
 assert.ok(await verifyProviderSignature(fixture,signature,fixtureKey));assert.equal(await verifyProviderSignature(Buffer.from('{}'),signature,fixtureKey),false);assert.equal(await verifyProviderSignature(fixture,'',fixtureKey),false);
 await start();const web=await login('a'),wa=await login('a'),staff=await login('cashier'),other=await login('b');assert.notEqual(web,wa);
 assert.equal((await state(web)).websiteMinimum,200);assert.equal((await state(web)).offersOptIn,false);await action(web,'offers',{value:true});assert.equal((await state(wa)).offersOptIn,true);assert.equal((await state(other)).offersOptIn,false);await action(web,'offers',{value:false});
 await action(staff,'minimum',{previous:200,value:0}); // Exercise legacy low-value fixtures below; boundary checks restore 200 afterwards.
 await call('', '/api/view',null,401);
 await action(web,'add',{item:'tomato'});await action(web,'field',{field:'area',value:'خارج نطاق التوصيل'});await action(web,'confirm',{quote:(await state(web)).quote},false,400);
 await action(web,'field',{field:'area',value:'الحي الأول'});const order=await action(web,'confirm',{quote:(await state(web)).quote});
 const id=order.orderId,fromWa=()=>call(wa,'/api/wa/status?id='+id).then(x=>x.orders[0]);
 assert.equal((await fromWa()).estimate,57);assert.equal((await state(staff)).orders[0].id,id);
 await call(other,'/api/order?id='+id,null,404);await call(other,'/api/wa/status?id='+id,null,404);assert.equal((await state(other)).orders.length,0);
 await action(web,'advance',{id,revision:0},false,403);await action(staff,'weight',{id,revision:0,item:'tomato',gross:1.2,tare:1.3},false,400);
 await action(staff,'weight',{id,revision:0,item:'tomato',gross:1.2,tare:.1});let o=await fromWa();assert.equal(o.lines[0].net,1.1);assert.equal(o.final,59.2);assert.equal(o.pending,true);
 for(const revision of [1,2])await action(staff,'advance',{id,revision});
 await action(staff,'advance',{id,revision:3},false,400);await action(staff,'cash',{id,revision:3},false,400);
 await action(other,'approve',{id,amount:59.2,revision:3},false,404);await action(staff,'approve',{id,amount:59.2,revision:3},false,403);
 await action(wa,'approve',{id,amount:59.2,revision:3},true);for(const revision of [4,5])await action(staff,'advance',{id,revision});await action(staff,'cash',{id,revision:6});
 assert.ok((await fromWa()).collected);assert.equal((await state(web)).orders[0].state,'تم التسليم');
 await action(wa,'repeat',{},true);assert.equal((await state(web)).basket.tomato,1);
 await action(wa,'text',{message:'٢ كيلو طماطم و١ كيلو خيار'},true);const s=await state(wa);
 const body={op:'confirm',version:s.version,quote:s.quote,eventId:crypto.randomUUID()};const results=await Promise.all([call(wa,'/api/wa/event',body),call(wa,'/api/wa/event',body)]);
 assert.equal(results[0].orderId,results[1].orderId);assert.equal(results.filter(r=>r.duplicate).length,1);
 await call(wa,'/api/wa/event',{...body,quote:'different'},409);
 const second=results[0].orderId;assert.equal((await state(web)).orders[1].id,second);assert.equal((await state(staff)).orders[1].id,second);
 await action(staff,'advance',{id:second,revision:0});assert.equal((await call(wa,'/api/wa/status?id='+second)).orders[0].state,'مؤكد');
 const tomato=(await state(staff)).products.find(p=>p.id==='tomato');await action(staff,'product',{item:'tomato',previous:JSON.stringify([tomato.price,tomato.cost,tomato.stock]),price:25,cost:15,stock:0});
 await action(wa,'transcript',{},true);assert.deepEqual((await state(web)).missing,['tomato']);await action(web,'resolve',{item:'tomato',alt:'potato'});assert.equal((await state(web)).basket.potato,1);
 await action(staff,'phone');await action(staff,'add',{item:'lettuce'});const phone=await action(staff,'confirm',{quote:(await state(staff)).quote});assert.equal((await state(other)).orders[0].id,phone.orderId);
 await stop();await start();assert.equal((await state(staff)).orders.length,3);assert.equal((await fromWa()).final,59.2);assert.equal((await call(wa,'/api/wa/event',body)).duplicate,true);
 const ui=await uiCheck(base,{web,wa,staff});
 const rid=ui.recipeID,lookup=async()=> (await call(wa,'/api/wa/status?id='+rid)).orders[0];
 let recipe=await lookup();assert.equal(recipe.state,'مؤكد');assert.equal(recipe.tip,5);assert.deepEqual(recipe.lines.map(x=>x.id),['potato']);assert.equal(recipe.lines[0].qty,1);assert.equal(recipe.estimate,61);assert.equal((await state(staff)).orders.filter(x=>x.id===rid).length,1);
 await action(staff,'weight',{id:rid,revision:3,item:'potato',gross:1.1,tare:.1});assert.equal((await lookup()).final,61);for(const revision of [4,5,6])await action(staff,'advance',{id:rid,revision});
 await action(staff,'cash',{id:rid,revision:7});await action(staff,'cash',{id:rid,revision:8},false,400);await action(wa,'repeat',{},true);assert.equal((await state(wa)).tip,0);
 for(const cookie of [web,wa,staff]){await action(cookie,'tip',{value:5});await action(cookie,'tip',{value:0});await action(cookie,'tip',{value:10},false,400);}
 await call(other,'/api/wa/status?id='+rid,null,404);await stop();await start();assert.equal((await lookup()).tip,5);assert.ok((await lookup()).collected);
 const notices=(await state(web)).notifications.filter(n=>n.id===id);assert.deepEqual(notices.map(n=>n.type),['confirmed','approval','out','delivered']);assert.equal(notices[1].amount,59.2);assert.deepEqual(notices.map(n=>n.position),notices.map(n=>n.position).sort((a,b)=>a-b));
 assert.equal((await state(other)).notifications.some(n=>n.id===id||n.id===rid),false);
 const delivery={op:'readOutbox',eventId:crypto.randomUUID()};const first=await call(wa,'/api/wa/event',delivery);const again=await call(wa,'/api/wa/event',delivery);assert.equal(again.duplicate,true);assert.deepEqual(first.deliveries,again.deliveries);assert.equal((await action(wa,'readOutbox',{},true)).deliveries.length,0);
 const out=(await call(wa,'/api/wa/outbox')).items;assert.equal(new Set(out.map(n=>n.key)).size,out.length);assert.ok(out.some(n=>n.id===rid&&n.type==='review'));assert.equal((await call(other,'/api/wa/outbox')).items.some(n=>n.id===rid),false);
 assert.deepEqual((await state(web)).notifications.filter(n=>n.id===rid).map(n=>n.type),['confirmed','review','out','delivered']);
 await action(staff,'minimum',{previous:0,value:200});
 await action(wa,'text',{message:'١ كيلو بطاطس'},true);
 async function pricePotato(price){const p=(await state(staff)).products.find(p=>p.id==='potato');await action(staff,'product',{item:p.id,previous:JSON.stringify([p.price,p.cost,p.stock]),price,cost:p.cost,stock:p.stock});}
 await pricePotato(199.99);await action(web,'tip',{value:5});let q=await state(web);assert.equal(q.prices.gross,19999);
 const failId=crypto.randomUUID(),failed={op:'confirm',eventId:failId,version:q.version,quote:q.quote};await call(web,'/api/action',failed,400);await call(web,'/api/action',failed,400);assert.equal((await call(web,'/api/attempt?channel=web&id='+failId)).state,'rejected');assert.equal((await call(other,'/api/attempt?channel=web&id='+failId)).state,'unresolved');
 await pricePotato(200);await action(web,'coupon',{code:'WRONG'},false,400);
 const config=(await state(staff)).couponConfig;
 async function changeCoupon(config){await action(staff,'couponConfig',{previous:JSON.stringify((await state(staff)).couponConfig),config});}
 await changeCoupon({...config,start:'2000-01-01',end:'2001-01-01'});await action(web,'coupon',{code:'GAZAR10'},false,400);await changeCoupon(config);
 await action(web,'coupon',{code:'GAZAR10'});assert.equal((await state(web)).prices.discount,2000);await action(web,'coupon',{code:''});assert.equal((await state(web)).prices.discount,0);
 await action(web,'coupon',{code:'GAZAR10'});const stale=(await state(web)).quote;await changeCoupon({...config,percent:15});await action(web,'confirm',{quote:stale},false,409);await changeCoupon(config);
 q=await state(web);const promote=await action(web,'confirm',{quote:q.quote});const getPromo=async()=>(await call(web,'/api/order?id='+promote.orderId)).orders[0];const promoted=await getPromo();assert.equal(promoted.estimate,215);assert.equal(promoted.estimateDiscount,2000);
 await action(staff,'weight',{id:promote.orderId,item:'potato',revision:0,gross:1.2,tare:.1});const weighed=await getPromo();assert.equal(weighed.actualGross,22000);assert.equal(weighed.actualDiscount,2200);assert.equal(weighed.final,233);assert.equal(weighed.pending,true);
 await action(wa,'text',{message:'١ كيلو خيار'},true);await action(wa,'confirm',{quote:(await state(wa)).quote},true);
 await action(staff,'phone');await action(staff,'add',{item:'lettuce'});await action(staff,'confirm',{quote:(await state(staff)).quote});
 await action(web,'issueInvite');const oldCode=(await state(web)).invite.code;await action(other,'text',{message:'١ كيلو بطاطس'},true);await action(other,'coupon',{code:oldCode},false,400);
 await stop();stageDir=join(dir,'referrals');await start();
 {
 const web=await login('a'),wa=await login('a'),other=await login('b'),third=await login('c'),staff=await login('cashier');
 await action(web,'issueInvite');const invite=(await state(web)).invite;assert.equal(invite.cap,2);assert.equal(invite.active,false);assert.match(invite.code,/^INV-[A-F0-9]{16}$/);
 await action(wa,'text',{message:'١ كيلو بطاطس'},true);await action(web,'coupon',{code:invite.code},false,400);
 await action(other,'text',{message:'١ كيلو بطاطس'},true);await action(other,'coupon',{code:invite.code},false,400);
 const pp=(await state(staff)).products.find(x=>x.id==='potato');await action(staff,'product',{item:pp.id,previous:JSON.stringify([pp.price,pp.cost,pp.stock]),price:200,cost:pp.cost,stock:pp.stock});
 const own=(await action(web,'confirm',{quote:(await state(web)).quote})).orderId;
 async function deliver(id){await action(staff,'weight',{id,revision:0,item:'potato',gross:1.1,tare:.1});for(const revision of [1,2,3,4])await action(staff,'advance',{id,revision});}
 await deliver(own);assert.equal((await state(web)).invite.active,false);await action(staff,'cash',{id:own,revision:5});assert.equal((await state(web)).invite.active,true);await action(web,'text',{message:'١ كيلو بطاطس'},true);await action(web,'coupon',{code:invite.code},false,400);
 await action(staff,'inviteCap',{code:invite.code,previous:2,value:1});
 for(const guest of [other,third]){await action(guest,'text',{message:'١ كيلو بطاطس'},true);await action(guest,'tip',{value:5});await action(guest,'coupon',{code:invite.code});await action(guest,'coupon',{code:'GAZAR10'},false,400);}
 const race=await Promise.all([other,third].map(async cookie=>{const s=await state(cookie);const body={op:'confirm',version:s.version,quote:s.quote,eventId:crypto.randomUUID()};const res=await fetch(base+'/api/action',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify(body)});return {cookie,body,status:res.status,result:await res.json()};}));
 assert.equal(race.filter(x=>x.status===200).length,1);const winner=race.find(x=>x.status===200),loser=race.find(x=>x.status!==200);assert.ok([400,409].includes(loser.status));assert.equal((await call(winner.cookie,'/api/action',winner.body)).duplicate,true);
 const cancelled=winner.result.orderId;await action(winner.cookie,'cancel',{id:cancelled,revision:0});assert.deepEqual((await state(web)).vouchers,[]);
 const guest=loser.cookie;const ref=(await action(guest,'confirm',{quote:(await state(guest)).quote})).orderId;
 const readRef=async()=>(await call(guest,'/api/order?id='+ref)).orders[0];const ro=await readRef();assert.equal(ro.estimateGross,20000);assert.equal(ro.estimateDiscount,4000);assert.equal(ro.estimate,195);assert.equal(ro.delivery,30);assert.equal(ro.tip,5);assert.equal(JSON.stringify(ro.coupon).includes('owner'),false);
 await action(staff,'cash',{id:ref,revision:0},false,400);assert.deepEqual((await state(web)).vouchers,[]);
 await action(staff,'weight',{id:ref,item:'potato',revision:0,gross:1.1,tare:.1});for(const revision of [1,2,3,4])await action(staff,'advance',{id:ref,revision});
 assert.equal((await readRef()).state,'تم التسليم');assert.deepEqual((await state(web)).vouchers,[]);
 const st=await state(staff),collect={op:'cash',proof:'TEST-'+ref,verified:true,received:Math.round(st.orders.find(o=>o.id===ref).final*100),id:ref,revision:5,version:st.version,eventId:crypto.randomUUID()};await call(staff,'/api/action',collect);assert.equal((await call(staff,'/api/action',collect)).duplicate,true);await action(guest,'cancel',{id:ref,revision:6},false,409);
 const rewards=(await state(web)).vouchers;assert.equal(rewards.length,1);assert.deepEqual((await state(guest)).vouchers,[]);const gift=rewards[0];
 await action(staff,'inviteCap',{code:invite.code,previous:1,value:2});await action(guest,'text',{message:'١ كيلو بطاطس'},true);await action(guest,'coupon',{code:invite.code},false,400);await action(guest,'coupon',{code:gift},false,400);
 const secondGuest=winner.cookie;await action(secondGuest,'text',{message:'١ كيلو بطاطس'},true);await action(secondGuest,'coupon',{code:invite.code});const friend2=(await action(secondGuest,'confirm',{quote:(await state(secondGuest)).quote})).orderId;await deliver(friend2);await action(staff,'cash',{id:friend2,revision:5});assert.deepEqual((await state(web)).vouchers,[gift]);
 await action(web,'text',{message:'١ كيلو بطاطس'},true);await action(web,'coupon',{code:gift});const redemption=await action(web,'confirm',{quote:(await state(web)).quote});assert.deepEqual((await state(web)).vouchers,[]);await action(web,'cancel',{id:redemption.orderId,revision:0});await action(web,'text',{message:'١ كيلو بطاطس'},true);await action(web,'coupon',{code:gift},false,400);
 await stop();await start();assert.deepEqual((await state(web)).vouchers,[]);assert.equal((await state(web)).invite.cap,2);
 const vm=(await import('node:vm')).default,script=await (await fetch(base+'/app.js')).text();const fragment=script.slice(script.indexOf('function receipt(o)'),script.indexOf('const approval='));const receipt=vm.runInNewContext('('+fragment.trim()+')',{money:n=>n+' ج.م',esc:String,round:n=>Math.round(n*100)/100,subtotal:ls=>ls.reduce((s,l)=>s+l.price*l.qty,0)});
 const printed=receipt(await readRef());for(const label of [invite.code,'40 ج.م','30 ج.م','5 ج.م','195 ج.م'])assert.ok(printed.includes(label),label);
 console.log(JSON.stringify({referralOrder:ref,race:race.map(x=>x.status),released:cancelled,twoFriendsOneVoucher:true,priorCustomerDenied:true,activationAfterOwnCollection:true,awardOnlyAfterCollection:true,voucherConsumedOnce:true,invoiceGross:200,invoiceDiscount:40,delivery:30,tip:5,total:195}));
 }
 await stop();stageDir=join(dir,'unit-review');await start();
 {
 const a=await login('a'),b=await login('b'),c=await login('c'),staff=await login('cashier');
 const addr='شارع التجربة، عمارة ١، دور ٢، شقة ٣',alias='شارع  التجربة، عمارة 1، دور 2، شقة 3',otherFlat='شارع التجربة، عمارة ١، دور ٢، شقة ٤',incomplete='شارع التجربة، عمارة ١، شقة ٢';
 const k=unitKey('الحي الأول',addr);assert.equal(k,unitKey('الحي الأول',alias));assert.notEqual(k,unitKey('الحي الثاني',addr));assert.notEqual(k,unitKey('الحي الأول',otherFlat));assert.equal(unitKey('الحي الأول',incomplete),null);assert.equal(unitKey('الحي الأول','شارع التجربة، عمارة ١، دور ٢'),null);
 const sample=[{code:'demo',guest:'b',number:'FIXTURE-002',time:0,unit:k}];assert.equal(needsReview(sample,'demo','c',k,24*3600000+1,24),false);assert.equal(needsReview(sample,'other','c',k,100,24),false);
 const product=(await state(staff)).products.find(p=>p.id==='potato');await action(staff,'product',{item:'potato',price:400,cost:product.cost,stock:product.stock,previous:JSON.stringify([product.price,product.cost,product.stock])});
 async function order(cookie,address,code){await action(cookie,'text',{message:'١ كيلو بطاطس'},true);await action(cookie,'field',{field:'address',value:address});if(code)await action(cookie,'coupon',{code});return (await action(cookie,'confirm',{quote:(await state(cookie)).quote})).orderId;}
 const get=async(cookie,id)=>(await call(cookie,'/api/order?id='+id)).orders[0];
 async function finish(id,rev=0,net=1){await action(staff,'weight',{id,revision:rev++,item:'potato',gross:net+.1,tare:.1});for(let i=0;i<4;i++)await action(staff,'advance',{id,revision:rev++});await action(staff,'cash',{id,revision:rev});}
 const own=await order(a,addr);await finish(own);await action(a,'issueInvite');const code=(await state(a)).invite.code;
 const first=await order(b,addr,code);assert.equal((await get(b,first)).estimateDiscount,5000);
 for(const address of [otherFlat,incomplete]){const id=await order(c,address,code);assert.equal((await get(c,id)).referralReview,undefined);await action(c,'cancel',{id,revision:0});}
 const accepted=await order(c,alias,code);assert.equal((await get(c,accepted)).referralReview,'pending');
 await action(c,'referralDecision',{id:accepted,revision:0,decision:'accept'},false,403);await action(staff,'weight',{id:accepted,revision:0,item:'potato',gross:1.1,tare:.1},false,409);
 await action(staff,'referralDecision',{id:accepted,revision:0,decision:'accept'});assert.equal((await get(c,accepted)).estimate,380);await action(c,'cancel',{id:accepted,revision:1});
 const refused=await order(c,alias,code);const dec={op:'referralDecision',id:refused,revision:0,decision:'remove',eventId:crypto.randomUUID()};await call(staff,'/api/action',dec);assert.equal((await call(staff,'/api/action',dec)).duplicate,true);
 let o=await get(c,refused);assert.equal(o.beforeReferralRemoval,380);assert.equal(o.estimate,430);assert.equal(o.referralReview,'buyer');
 await action(staff,'advance',{id:refused,revision:1},false,409);await action(staff,'cash',{id:refused,revision:1},false,409);await action(c,'cancel',{id:refused,revision:1});assert.equal((await get(c,refused)).collected,undefined);
 const revised=await order(c,alias,code);await action(staff,'referralDecision',{id:revised,revision:0,decision:'remove'});await action(b,'acceptReprice',{id:revised,revision:1,amount:430},false,404);await action(c,'acceptReprice',{id:revised,revision:1,amount:380},false,409);
 await action(c,'acceptReprice',{id:revised,revision:1,amount:430});await action(staff,'weight',{id:revised,revision:2,item:'potato',gross:1.2,tare:.1});o=await get(c,revised);assert.equal(o.final,470);assert.equal(o.pending,true);await action(c,'approve',{id:revised,revision:3,amount:470});
 for(const revision of [4,5,6,7])await action(staff,'advance',{id:revised,revision});await action(staff,'cash',{id:revised,revision:8});assert.deepEqual((await state(a)).vouchers,[]);
 assert.equal((await state(c)).reviewAudit,undefined);assert.ok(!(await state(c)).orders.some(o=>o.id===first));assert.equal((await state(staff)).reviewAudit.length,3);
 await finish(first);const [gift]=(await state(a)).vouchers;assert.ok(gift);const redeemed=await order(a,addr,gift);assert.equal((await get(a,redeemed)).estimateDiscount,5000);
 await action(staff,'referralPolicy',{previous:JSON.stringify({hours:24,maximum:50}),hours:6,maximum:35});assert.deepEqual((await state(staff)).referralPolicy,{hours:6,maximum:35});
 const html=await (await fetch(base+'/app.js')).text();assert.ok(html.includes('مدام سميحة، ست البيت'));assert.ok(html.includes('الطلب مع مي'));assert.ok(!html.includes('مشاركة الفاتورة'));assert.ok(!html.includes('data-share-file'));
 console.log(JSON.stringify({unitReview:'same full unit only',cashierAudit:3,keptDiscount:50,repriced:[380,430,470],rejectedDiscountAward:false,fixtureOnly:true}));
 }
 await stop();stageDir=join(dir,'accounts-migration');
 {
  const {mkdirSync}=await import('node:fs');mkdirSync(stageDir,{mode:0o700});
  const {DatabaseSync}=await import('node:sqlite');const old=new DatabaseSync(join(stageDir,'staging.sqlite'));old.exec(readFileSync('drizzle/0000_staging.sql','utf8'));
  const {initial}=await import('../server/model.mjs');const legacy=initial();legacy.orders.push({id:'old-demo',owner:'a',customer:'اختبار',state:'خرج للتوصيل'});old.prepare('INSERT INTO gazar_staging_v3 VALUES(1,0,?)').run(JSON.stringify(legacy));old.close();
  await start();const staff=await login('cashier'),fixture=await login('a');
  assert.equal((await call(fixture,'/api/order?id=old-demo')).orders[0].state,'في الطريق للتوصيل');
  const one={name:'اسم تجريبي',username:'  ميدو١٢  ',password:crypto.randomUUID()},two={name:one.name,username:'  DEMO_User۲ ',password:crypto.randomUUID()};
  async function auth(path,body,cookie='',status=200){const res=await fetch(base+'/api/'+path,{method:'POST',headers:{origin:base,'content-type':'application/json',cookie},body:JSON.stringify(body)});assert.equal(res.status,status);return res;}
  const take=r=>r.headers.get('set-cookie').split(';')[0];
  const first=await auth('register',one);assert.match(first.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);let firstCookie=take(first);
  await auth('register',{...one,username:'ميدو12'},'',409);
  const secondCookie=take(await auth('register',{...two,role:'cashier',phone:'FIXTURE-001'}));
  await auth('register',{...two,username:'ｄｅｍｏ_user2'},'',409);
  const original=firstCookie;firstCookie=take(await auth('signin',{username:'ميدو12',password:one.password},original));assert.notEqual(firstCookie,original);
  await call(original,'/api/view',null,401);assert.deepEqual((await state(firstCookie)).orders,[]);await call(secondCookie,'/api/order?id=old-demo',null,404);
  const wrong=await (await auth('signin',{...one,password:crypto.randomUUID()},'',401)).json(),unknown=await (await auth('signin',{username:'unknown_name',password:crypto.randomUUID()},'',401)).json();assert.deepEqual(wrong,unknown);
  await action(staff,'minimum',{previous:200,value:0});for(const cookie of [firstCookie,secondCookie]){await action(cookie,'text',{message:'١ كيلو بطاطس'},true);await action(cookie,'confirm',{quote:(await state(cookie)).quote},true);await action(cookie,'issueInvite');}
  const x=await state(firstCookie),y=await state(secondCookie);assert.equal(x.customerName,one.name);assert.equal(y.customerName,one.name);assert.notEqual(x.role,y.role);assert.equal(x.orders.length,1);assert.equal(y.orders.length,1);assert.notEqual(x.invite.code,y.invite.code);assert.equal(x.orders[0].customer,one.name);
  for(const path of ['/api/order?id=','/api/wa/status?id='])await call(secondCookie,path+x.orders[0].id,null,404);assert.equal((await call(firstCookie,'/api/wa/status')).orders[0].id,x.orders[0].id);await action(secondCookie,'advance',{id:y.orders[0].id,revision:0},false,403);await action(firstCookie,'minimum',{value:1,previous:0},false,403);
  const csrf=await fetch(base+'/api/logout',{method:'POST',headers:{cookie:firstCookie,origin:'https://example.invalid','content-type':'application/json'},body:'{}'});assert.equal(csrf.status,403);
  const db=new DatabaseSync(join(stageDir,'staging.sqlite'));const record=db.prepare('SELECT salt,verifier,iterations FROM customer_accounts').all();assert.equal(record.length,2);assert.notEqual(record[0].salt,record[1].salt);assert.equal(record[0].verifier.length,64);assert.equal(record[0].iterations,210000);db.close();
  for(let i=0;i<7;i++)await auth('signin',{username:'unknown_name',password:crypto.randomUUID()},'',401);
  await auth('signin',{username:'unknown_name',password:crypto.randomUUID()},'',429);await stop();await start();
  assert.equal((await state(firstCookie)).orders[0].id,x.orders[0].id);await auth('signin',{username:'unknown_name',password:crypto.randomUUID()},'',429);
  await call(firstCookie,'/api/logout',{});await call(firstCookie,'/api/view',null,401);await call(firstCookie,'/api/order?id='+x.orders[0].id,null,401);assert.equal((await state(secondCookie)).orders.length,1);
  const last=take(await auth('signin',{username:'ميدو12',password:one.password}));assert.equal((await state(last)).invite.code,x.invite.code);
  console.log(JSON.stringify({registeredAccounts:2,matchedDisplayNamesIsolated:true,normalizedDuplicateDenied:true,csrfDenied:true,rotationAndLogoutRevoked:true,persistentThrottle:true,legacyOrderScoped:true}));
 }
 await stop();stageDir=join(dir,'manual-payments');await start();
 {
 const a=await login('a'),b=await login('b'),staff=await login('cashier');
 const p=(await state(staff)).products.find(p=>p.id==='potato');await action(staff,'product',{item:p.id,previous:JSON.stringify([p.price,p.cost,p.stock]),price:200,cost:p.cost,stock:p.stock});
 async function place(cookie,method,code){await action(cookie,'text',{message:'١ كيلو بطاطس'},true);await action(cookie,'field',{field:'paymentMethod',value:method});if(code)await action(cookie,'coupon',{code});return (await action(cookie,'confirm',{quote:(await state(cookie)).quote})).orderId;}
 const read=async(cookie,id)=>(await call(cookie,'/api/order?id='+id)).orders[0];
 const own=await place(a,'instapay');await action(a,'issueInvite');const invite=(await state(a)).invite.code;await action(a,'submitRef',{id:own,reference:'DEMO-IP-1',revision:0});assert.equal((await read(a,own)).credits,undefined);
 const verify={id:own,revision:1,reference:'DEMO-IP-1',method:'instapay',checked:true,amount:230};
 await action(a,'verifyTransfer',verify,false,403);await action(staff,'verifyTransfer',{...verify,amount:225},false,409);await action(staff,'verifyTransfer',{...verify,checked:false},false,409);await action(staff,'verifyTransfer',{...verify,reference:'OTHER'},false,409);
 const event={op:'verifyTransfer',...verify,eventId:crypto.randomUUID()};await call(staff,'/api/action',event);assert.equal((await call(staff,'/api/action',event)).duplicate,true);assert.equal((await read(a,own)).credits.length,1);
 await action(staff,'weight',{id:own,revision:2,item:'potato',gross:1.2,tare:.1});const weighed=await read(a,own);assert.equal(weighed.final,250);assert.equal(weighed.pending,true);assert.equal(weighed.credits[0].cents,23000);
 await action(a,'submitRef',{id:own,reference:'DEMO-IP-2',revision:3});const supplement={id:own,revision:4,reference:'DEMO-IP-2',method:'instapay',checked:true,amount:20};await action(staff,'verifyTransfer',supplement,false,409);
 await action(a,'approve',{id:own,amount:250,revision:4});await action(staff,'verifyTransfer',{...supplement,revision:5});assert.equal((await state(a)).invite.active,false);
 for(const revision of [6,7,8,9])await action(staff,'advance',{id:own,revision});
 assert.equal((await state(a)).invite.active,true);await action(staff,'cash',{id:own,revision:10},false,400);
 const friend=await place(b,'vodafone',invite);await action(b,'submitRef',{id:friend,reference:'DEMO-VC-1',revision:0});await action(staff,'weight',{id:friend,revision:1,item:'potato',gross:1.1,tare:.1});for(const revision of [2,3,4,5])await action(staff,'advance',{id:friend,revision});
 assert.deepEqual((await state(a)).vouchers,[]);await action(staff,'verifyTransfer',{id:friend,revision:6,reference:'DEMO-VC-1',amount:190,method:'vodafone',checked:true});assert.equal((await state(a)).vouchers.length,1);
 const duplicateOrder=await place(a,'instapay');await action(a,'submitRef',{id:duplicateOrder,revision:0,reference:'demo-ip-1'},false,409);await stop();await start();assert.equal((await read(a,own)).credits.reduce((sum,x)=>sum+x.cents,0),25000);assert.equal((await state(a)).vouchers.length,1);
 console.log(JSON.stringify({manualMethods:2,estimateVerified:230,approvedFinal:250,secondVerified:20,cashierAttestationRequired:true,duplicateAssignmentDenied:true,rewardAfterFullVerifiedAndDelivered:true}));
 }
 const css=await (await fetch(base+'/style.css')).text();assert.match(css,/prefers-reduced-motion:reduce/);
 console.log(JSON.stringify({ui,webOrder:id,whatsappOrder:second,phoneOrder:phone.orderId,cash:59.2,separateSessions:4,restartPreserved:true,duplicateConfirmedOnce:true,otherCustomerDenied:true}));
}finally{await stop();rmSync(dir,{recursive:true,force:true});}
