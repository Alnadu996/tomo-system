import {seed,areas,slots,states,recipes} from './catalog.mjs';
export const names={a:'العميل التجريبي أ',b:'العميل التجريبي ب',c:'العميل التجريبي ج',cashier:'كاشير المالك'};
const addresses=['شارع التجربة، عمارة ١، شقة ٢','مساكن المثال، عمارة ٢، شقة ٤','شارع التجربة، عمارة ١، دور ٢، شقة ٣','شارع  التجربة، عمارة 1، دور 2، شقة 3','شارع التجربة، عمارة ١، دور ٢، شقة ٤'];
const notes=['','طماطم للسلطة','طماطم للطبخ'];
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
const kg=n=>Math.round(n*1000)/1000;
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
export function check(ok,message='راجع بيانات الطلب',status=400){if(!ok)throw Object.assign(new Error(message),{status});}
function number(n,min,max,scale){check(typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n*scale-Math.round(n*scale))<1e-6);return n;}
const draft=(db,who)=>({basket:{},missing:[],paymentMethod:'cod',tip:0,recipe:null,area:Object.keys(db.zones)[0],slot:db.windows[0],note:'',address:addresses[0],channel:who==='cashier'?'الهاتف':'المتجر',version:0});
export function initial(){const db={products:structuredClone(seed),zones:{...areas},windows:[...slots],orders:[],drafts:{},events:{}};for(const who of Object.keys(names))db.drafts[who]=draft(db,who);return db;}
function lines(db,d){return db.products.filter(p=>d.basket[p.id]>0).map(({id,name,unit,price,stock})=>({id,name,unit,price,stock,qty:d.basket[id]}));}
const demoCoupon={code:'GAZAR10',percent:10,enabled:true,start:'2020-01-01',end:'2099-12-31',items:['tomato','potato','carrot']};
const currentCoupon=db=>db.couponConfig??demoCoupon;
// Synthetic phone-verification fixtures. The client cannot supply this identity.
const fixtureNumber={a:'FIXTURE-001',b:'FIXTURE-002',c:'FIXTURE-003'};
const reviewPolicy=db=>db.referralPolicy??{hours:24,maximum:50};
const norm=v=>String(v??'').normalize('NFC').replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/\s+/g,' ').trim();
export function unitKey(zone,address){
 const parts=norm(address).split(/[،,]/).map(norm);
 if(!norm(zone)||parts.length!==4||!parts[0])return null;
 const unit=parts.slice(1).map((v,i)=>v.match([/^عمارة (\d+)$/,/^دور (\d+)$/,/^شقة (\d+)$/][i])?.[1]);
 return unit.every(Boolean)?JSON.stringify([norm(zone),parts[0],...unit]):null;
}
export function needsReview(claims,code,who,key,time,hours){
 return Boolean(key&&claims.some(c=>c.code===code&&c.guest!==who&&c.number&&c.number!==fixtureNumber[who]&&c.unit===key&&time-c.time>=0&&time-c.time<=hours*3600000));
}
function reserveInvite(db,o,who){
 const r=referralState(db),time=Date.now(),key=unitKey(o.area,o.address),policy=reviewPolicy(db);
 const match=needsReview(Object.values(r.claims),o.coupon.code,who,key,time,policy.hours);
 r.claims[o.id]={code:o.coupon.code,guest:who,number:fixtureNumber[who],unit:key,time};
 if(match)o.referralReview='pending';
}
const inviteItems=['tomato','potato','carrot'];
const methods=['cod','instapay','vodafone'];
const refKey=x=>typeof x==='string'?x.normalize('NFKC').trim().toUpperCase().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))):'';
function paidCents(o){return o.collected?Math.round(o.final*100):(o.credits||[]).reduce((sum,c)=>sum+c.cents,0);}
function fullyPaid(o){return !!(o.collected||o.credits?.length)&&o.final!=null&&!o.pending&&paidCents(o)===Math.round(o.final*100);}
const inviteActive=(db,owner)=>db.orders.some(o=>o.owner===owner&&o.state===states[4]&&fullyPaid(o));
function awardSettledReferral(db,o){
 if(o.state!==states[4]||!fullyPaid(o))return;
 const r=referralState(db),claim=r.claims[o.id];if(!claim||r.codes[claim.code].rewardIssued)return;
 const code='GFT-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase();
 r.vouchers[code]={owner:r.codes[claim.code].owner,spent:null};claim.award=code;r.codes[claim.code].rewardIssued=true;
}
function referralState(db){return db.referrals??={codes:{},claims:{},vouchers:{}};}
function policy(db,code,d){
 if(!code)return null;
 const who=Object.keys(db.drafts).find(k=>db.drafts[k]===d),r=referralState(db);
 if(code.startsWith('INV-')){
  const invite=r.codes[code],claims=Object.values(r.claims);
  if(!invite||!fixtureNumber[who]||fixtureNumber[invite.owner]===fixtureNumber[who]||invite.owner===who||!inviteActive(db,invite.owner)||db.orders.some(o=>o.owner===who&&o.state!=='ملغي')||claims.some(x=>x.guest===who||x.number===fixtureNumber[who])||claims.filter(x=>x.code===code).length>=invite.cap)return null;
  return {code,kind:'invite',percent:20,maximum:reviewPolicy(db).maximum,items:inviteItems};
 }
 if(code.startsWith('GFT-')){
  const voucher=r.vouchers[code];if(!voucher||voucher.owner!==who||voucher.spent)return null;
  return {code,kind:'voucher',percent:20,maximum:reviewPolicy(db).maximum,items:inviteItems};
 }
const c=currentCoupon(db),day=today();return code&&c.code===code&&c.enabled&&c.start<=day&&day<=c.end?c:null;}
function pricing(items,coupon,actual=false){
 let gross=0,eligible=0;
 for(const p of items){const units=Math.round((actual?(p.net??p.qty):p.qty)*1000);
  const amount=Math.floor((Math.round(p.price*100)*units+500)/1000);
  gross+=amount;if(coupon?.items.includes(p.id))eligible+=amount;
 }
 const discount=coupon?Math.min(Math.floor((eligible*coupon.percent+50)/100),coupon.maximum==null?Infinity:Math.round(coupon.maximum*100)):0;
 return {gross,eligible,discount,net:gross-discount};
}
function quotedPrices(db,d){const c=policy(db,d.coupon,d),prices=pricing(lines(db,d),c);return {...prices,valid:!d.coupon||!!(c&&prices.eligible),code:d.coupon||''};}
function quote(db,d){const items=lines(db,d);return JSON.stringify([d.version,d.paymentMethod||'cod',db.websiteMinimum??200,d.coupon?currentCoupon(db):null,quotedPrices(db,d),d.tip||0,d.recipe?.id,d.area,d.slot,d.address,d.note,db.zones[d.area],items.map(p=>[p.id,p.qty,p.price])]);}
export function orderFor(db,who,id){const o=db.orders.find(x=>x.id===id&&(who==='cashier'||x.owner===who));check(o,'الطلب غير متاح',404);return o;}
export function view(db,who){const d=db.drafts[who];const r=referralState(db);const myCode=Object.entries(r.codes).find(([,x])=>x.owner===who);
 return {...d,finance:who==="cashier"?finance(db):undefined,courierOps:who==="cashier"?courierBook(db):undefined,referralPolicy:reviewPolicy(db),reviewAudit:who==='cashier'?(r.audit??[]):undefined,invite:myCode?{code:myCode[0],cap:myCode[1].cap,active:inviteActive(db,who)}:null,inviteCaps:who==='cashier'?Object.entries(r.codes).map(([code,x])=>({code,cap:x.cap})):undefined,vouchers:Object.keys(r.vouchers).filter(code=>r.vouchers[code].owner===who&&!r.vouchers[code].spent),couponConfig:who==='cashier'?currentCoupon(db):undefined,exampleCoupon:currentCoupon(db).code,prices:quotedPrices(db,d),websiteMinimum:db.websiteMinimum??200,offersOptIn:db.offers?.[who]===true,role:who,customerName:names[who]??db.customerNames?.[who],notifications:(db.notifications||[]).filter(n=>n.owner===who),recipes,tickets:(db.tickets||[]).filter(t=>who==='cashier'||t.owner===who),quote:quote(db,d),zones:db.zones,windows:db.windows,products:db.products.map(({cost,...p})=>who==='cashier'?{...p,cost}:p),orders:db.orders.filter(o=>who==='cashier'||o.owner===who)};}
function fill(db,d,requested,note,channel){Object.assign(d,{basket:{},missing:[],tip:0,coupon:null,recipe:null,note,channel});for(const [id,q] of Object.entries(requested)){const p=db.products.find(x=>x.id===id);number(q,0.001,99999,p.unit==='كجم'?1000:1);if(q>p.stock)d.missing.push(id);if(p.stock)d.basket[id]=Math.min(q,p.stock);}}
function inbound(db,d,message){
 check(typeof message==='string'&&message.length>0&&message.length<400);
 const msg=message.replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))),items={};
 for(const part of msg.trim().split(/\s+و\s*|[،,]/)){
  const m=part.trim().match(/^(?:(\d+(?:\.\d+)?)\s*)?(?:كيلو(?:جرام)?|كجم|رأس)?\s*(.+)$/);
  const name=m?.[2].replace(/\s+لل(?:سلطة|طبخ)$/,'').trim(),p=db.products.find(x=>x.name===name||x.name.split(' ')[0]===name);
  check(p,'اكتب الكمية واسم الصنف من الكتالوج');items[p.id]=(items[p.id]||0)+Number(m[1]||1);
 }
 fill(db,d,items,msg.includes('للسلطة')?notes[1]:msg.includes('للطبخ')?notes[2]:'','واتساب');
}
function weigh(db,o,a){
 check([states[0],states[1],states[2]].includes(o.state));const p=o.lines.find(x=>x.id===a.item&&x.unit==='كجم');check(p);
 const gross=number(a.gross,.001,99999,1000),tare=number(a.tare,0,99999,1000),net=kg(gross-tare);check(net>0,'صافي الوزن لازم يكون موجب');
 const stock=db.products.find(x=>x.id===p.id),remaining=kg(stock.stock+(p.net??p.qty)-net);check(remaining>=0,'المخزون غير كافٍ');stock.stock=remaining;
 Object.assign(p,{gross,tare,net});const priced=pricing(o.lines,o.coupon,true);o.actualGross=priced.gross;o.actualDiscount=priced.discount;o.final=o.lines.every(x=>x.unit!=='كجم'||x.net!=null)?(Math.round(o.delivery*100)+(o.tip||0)*100+priced.net)/100:null;
 o.pending=o.final!=null&&o.final>o.estimate&&o.approved?.amount!==o.final;
}
function recordNotice(db,owner,id,sequence,type,amount=null){
 db.notifications??=[];
 const key=id+':'+sequence+':'+type;
 if(db.notifications.some(n=>n.key===key))return;
 db.notifications.push({key,owner,id,type,amount,position:db.notifications.length+1,at:new Date().toISOString(),outbox:'pending'});
}
export function mutate(db,who,channel,a){
 const d=db.drafts[who],staff=who==='cashier';
 const ops=['add','minus','field','resolve','confirm','repeat','phone','text','transcript','tip','recipe','coupon'];
 if(channel==='wa')check(!staff&&['text','transcript','repeat','confirm','approve','recipe','support','readOutbox'].includes(a.op),'حدث غير مدعوم',403);
 if(['text','transcript'].includes(a.op))check(channel==='wa');
 if(['advance','weight','cash','product','zones','phone','closeSupport'].includes(a.op))check(staff,'صلاحية الكاشير مطلوبة',403);
 if(ops.includes(a.op)&&a.op!=='confirm')check(a.version===d.version,'تغيرت المسودة. راجع أحدث نسخة.',409);
 const p=db.products.find(x=>x.id===a.item);
 switch(a.op){
 case 'readOutbox':{
  check(channel==='wa'&&!staff);const deliveries=[];
  for(const n of (db.notifications||[]))if(n.owner===who&&n.outbox==='pending'){
   n.outbox='delivered';n.deliveredAt=new Date().toISOString();deliveries.push(n.key);
  }
  return {deliveries,source:'wa-sim:'+who};
 }
 case 'requestReview':{
  check(staff,'صلاحية الكاشير مطلوبة',403);const o=orderFor(db,who,a.id);
  check(o.revision===a.revision&&[states[0],states[1],states[2]].includes(o.state)&&!o.reviewNeeded,'الطلب اتغير أو عنده مراجعة معلقة',409);
  o.reviewNeeded=true;o.revision++;recordNotice(db,o.owner,o.id,o.revision,'review');return {orderId:o.id};
 }
 case 'reviewed':{
  check(!staff);const o=orderFor(db,who,a.id);check(o.reviewNeeded&&a.revision===o.revision,'راجع آخر نسخة',409);
  o.reviewNeeded=false;o.revision++;return {orderId:o.id};
 }
 case 'referralPolicy':{
  check(staff,'صلاحية الكاشير مطلوبة',403);check(a.previous===JSON.stringify(reviewPolicy(db)),'إعدادات المراجعة اتغيرت',409);
  db.referralPolicy={hours:number(a.hours,1,168,1),maximum:number(a.maximum,.01,9999,100)};return {};
 }
 case 'referralDecision':{
  check(staff,'صلاحية الكاشير مطلوبة',403);const o=orderFor(db,who,a.id),r=referralState(db);
  check(o.state!==states[5]&&o.referralReview==='pending'&&a.revision===o.revision,'المراجعة اتغيرت',409);check(['accept','remove'].includes(a.decision));
  r.audit??=[];r.audit.push({order:o.id,actor:who,decision:a.decision,at:new Date().toISOString(),before:o.estimate});
  o.referralReview=a.decision==='accept'?'accepted':'buyer';
  if(a.decision==='remove'){
   delete r.claims[o.id];o.beforeReferralRemoval=o.estimate;o.coupon=null;o.estimateDiscount=0;
   o.estimate=(o.estimateGross+Math.round(o.delivery*100)+(o.tip||0)*100)/100;
   if(o.final!=null)o.final=o.estimate;
   recordNotice(db,o.owner,o.id,o.revision+1,'referralChange',o.estimate);
  }
  r.audit.at(-1).after=o.estimate;o.revision++;return {orderId:o.id};
 }
 case 'acceptReprice':{
  check(!staff);const o=orderFor(db,who,a.id);check(o.referralReview==='buyer'&&o.state!=='ملغي'&&a.amount===o.estimate&&a.revision===o.revision,'راجع المبلغ الحالي',409);
  o.referralReview='repriced';o.referralConsent={actor:who,at:new Date().toISOString(),amount:o.estimate};o.revision++;return {orderId:o.id};
 }
 case 'issueInvite':{
  check(!staff);const r=referralState(db);
  if(!Object.values(r.codes).some(x=>x.owner===who))r.codes['INV-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase()]={owner:who,cap:2};
  return {};
 }
 case 'inviteCap':{
  check(staff,'صلاحية الكاشير مطلوبة',403);const r=referralState(db),invite=r.codes[a.code];check(invite&&invite.cap===a.previous,'حد الكود اتغير',409);
  const used=Object.values(r.claims).filter(x=>x.code===a.code).length;invite.cap=number(a.value,Math.max(1,used),100,1);return {};
 }
 case 'cancel':{
  const o=orderFor(db,who,a.id);check(a.revision===o.revision&&[states[0],states[1],states[2]].includes(o.state)&&!o.collected,'الإلغاء غير متاح',409);
  for(const item of o.lines){const p=db.products.find(x=>x.id===item.id);p.stock=kg(p.stock+(item.net??item.qty));}
  o.state='ملغي';if(['buyer','pending'].includes(o.referralReview))o.referralReview='cancelled';o.pending=false;o.reviewNeeded=false;o.revision++;delete referralState(db).claims[o.id];return {orderId:o.id};
 }
 case 'coupon':{
  check(!staff);const code=String(a.code||'').trim().toUpperCase();if(code){check(!d.coupon||d.coupon===code,'احذف الكود الحالي قبل إدخال كود آخر');const c=policy(db,code,d);check(c&&pricing(lines(db,d),c).eligible>0,'الكود غير صالح أو الأصناف غير مؤهلة');}
  d.coupon=code||null;break;
 }
 case 'couponConfig':{
  check(staff,'صلاحية الكاشير مطلوبة',403);check(a.previous===JSON.stringify(currentCoupon(db)),'إعداد الكود اتغير',409);
  const c=a.config;check(c&&/^[A-Z0-9]{3,20}$/.test(c.code)&&typeof c.enabled==='boolean'&&Array.isArray(c.items)&&c.items.length&&c.items.every(id=>db.products.some(p=>p.id===id)));
  number(c.percent,1,100,1);
  for(const date of [c.start,c.end])check(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date);
  check(c.start<=c.end);db.couponConfig={code:c.code,percent:c.percent,enabled:c.enabled,start:c.start,end:c.end,items:[...new Set(c.items)]};return {};
 }
 case 'minimum':check(staff,'صلاحية الكاشير مطلوبة',403);check(a.previous===(db.websiteMinimum??200),'الإعداد اتغير',409);db.websiteMinimum=number(a.value,0,99999,100);return {};
 case 'offers':check(!staff&&typeof a.value==='boolean');db.offers??={};db.offers[who]=a.value;return {};
 case 'tip':check(a.value===0||a.value===5);d.tip=a.value;break;
 case 'support':{check(!staff);db.tickets??=[];const existing=db.tickets.find(t=>t.owner===who&&!t.closed);if(existing)return {ticketId:existing.id};const ticket={id:'SUP-'+crypto.randomUUID().slice(0,8),owner:who,displayName:names[who]??db.customerNames?.[who],closed:false};db.tickets.push(ticket);return {ticketId:ticket.id};}
 case 'closeSupport':{const t=db.tickets?.find(t=>t.id===a.id);check(t);t.closed=true;return {};}
 case 'recipe':{
  check(channel==='wa'&&!staff);const r=recipes.find(r=>r.id===a.dish);check(r);const n=number(a.servings,1,12,1);
  check(Array.isArray(a.pantry)&&a.pantry.every(id=>Object.hasOwn(r.items,id)||r.pantry.includes(id)));
  const requested={},unavailable=[];for(const [id,each] of Object.entries(r.items)){
   if(a.pantry.includes(id))continue;const need=kg(each*n),product=db.products.find(p=>p.id===id);
   if(product.stock>=need)requested[id]=need;else unavailable.push(product.name);
  }
  fill(db,d,requested,'','واتساب');d.recipe={id:r.id,name:r.name,servings:n,unavailable,pantry:a.pantry};break;}
 case 'phone':db.drafts[who]=draft(db,who);db.drafts[who].version=d.version+1;return {};
 case 'text':case 'transcript':inbound(db,d,a.op==='transcript'?'٢ كيلو طماطم للسلطة':a.message);break;
 case 'add':case 'minus':{check(p);if(a.fromCatalog===true&&!staff&&!d.recipe)d.channel='المتجر';const q=kg((d.basket[p.id]||0)+(a.op==='add'?1:-1));check(q<=p.stock||a.op==='minus','الكمية غير متاحة');if(q>0)d.basket[p.id]=q;else delete d.basket[p.id];break;}
 case 'field':{const choices={paymentMethod:methods,area:[...Object.keys(db.zones),'خارج نطاق التوصيل'],slot:db.windows,address:addresses,note:notes};check(Object.hasOwn(choices,a.field)&&choices[a.field].includes(a.value));d[a.field]=a.value;break;}
 case 'resolve':check(d.missing.includes(a.item));if(a.alt){const alt=db.products.find(x=>x.id===a.alt&&x.id!==a.item);check(alt&&alt.stock>=(d.basket[alt.id]||0)+1);d.basket[alt.id]=(d.basket[alt.id]||0)+1;}d.missing=d.missing.filter(x=>x!==a.item);break;
 case 'repeat':{const o=db.orders.findLast(x=>x.owner===(staff?'b':who)&&x.state===states[4]);check(o,'مفيش طلب سابق تم تسليمه');fill(db,d,Object.fromEntries(o.lines.map(x=>[x.id,x.qty])),o.note,staff?'الهاتف':channel==='wa'?'واتساب':'المتجر');break;}
 case 'confirm':{
  check(a.quote===quote(db,d),'تغيرت المسودة أو السعر. راجع الإجمالي وأكد من جديد.',409);
  if(channel==='wa')check(d.channel==='واتساب');check(Object.hasOwn(db.zones,d.area)&&db.windows.includes(d.slot)&&!d.missing.length);
  const items=lines(db,d);check(items.length&&items.every(p=>p.qty<=p.stock),'راجع المخزون');const delivery=db.zones[d.area],coupon=policy(db,d.coupon,d),prices=pricing(items,coupon);
  if(d.coupon)check(!staff&&channel==='web'&&coupon&&prices.eligible>0,'راجع صلاحية الكود أو احذفه');
  const estimate=(Math.round(delivery*100)+(d.tip||0)*100+prices.net)/100;
  if(!staff&&channel==='web')check(prices.gross>=Math.round((db.websiteMinimum??200)*100),'قيمة الأصناف أقل من الحد الأدنى لطلب الموقع');
  const owner=staff?'b':who,id='GZ-'+crypto.randomUUID().slice(0,13).toUpperCase();
  const o={id,owner,paymentMethod:d.paymentMethod||'cod',customer:names[owner]??db.customerNames?.[owner],channel:staff?'الهاتف':channel==='wa'?'واتساب':'المتجر',draftSource:d.channel,coupon:coupon?structuredClone(coupon):null,estimateGross:prices.gross,estimateDiscount:prices.discount,tip:d.tip||0,recipe:d.recipe||null,area:d.area,slot:d.slot,address:d.address,note:d.note,lines:items.map(({stock,...line})=>line),delivery,estimate,state:states[0],final:items.some(p=>p.unit==='كجم')?null:estimate,revision:0,sourceEvent:a.eventId};
  for(const item of items){const p=db.products.find(x=>x.id===item.id);p.stock=kg(p.stock-item.qty);}
  if(coupon?.kind==='invite')reserveInvite(db,o,who);
  if(coupon?.kind==='voucher')referralState(db).vouchers[coupon.code].spent=id;
  db.orders.push(o);recordNotice(db,owner,id,0,'confirmed',estimate);db.drafts[who]=draft(db,who);db.drafts[who].version=d.version+1;return {orderId:id,paymentMethod:o.paymentMethod,codAmount:o.final??o.estimate,awaitingWeight:o.final==null};}
 case 'product':check(p);check(a.previous===JSON.stringify([p.price,p.cost,p.stock]),'تغير المخزون. حدّث الشاشة.',409);Object.assign(p,{price:number(a.price,.01,99999,100),cost:number(a.cost,0,99999,100),stock:number(a.stock,0,99999,p.unit==='كجم'?1000:1)});return {};
 case 'zones':check(a.previous===JSON.stringify([db.zones,db.windows]),'تغير عرض التوصيل',409);check(Array.isArray(a.windows)&&a.windows.length>0&&a.windows.length<12&&a.windows.every(x=>typeof x==='string'&&x.trim()&&x.length<=60));for(const z of Object.keys(db.zones))db.zones[z]=number(a.fees[z],0,9999,100);db.windows=a.windows;for(const d of Object.values(db.drafts))if(!a.windows.includes(d.slot)){d.slot=a.windows[0];d.version++;}return {};
 case 'submitRef':case 'verifyTransfer':{
  const o=orderFor(db,who,a.id);
  check(o.revision===a.revision&&['instapay','vodafone'].includes(o.paymentMethod)&&o.state!==states[5],'راجع حالة الطلب',409);
  const ref=refKey(a.reference);check(/^[A-Z0-9-]{4,40}$/.test(ref),'اكتب مرجعًا تجريبيًا صالحًا');
  if(a.op==='submitRef'){
   check(!staff&&o.owner===who,'دخول صاحب الطلب مطلوب',403);
   check(!db.orders.some(other=>other.credits?.some(cr=>cr.method===o.paymentMethod&&cr.reference===ref)),'المرجع غير متاح',409);o.submittedRef=ref;
  }else{
   check(staff,'صلاحية الكاشير مطلوبة',403);check(a.checked===true&&o.submittedRef===ref&&a.method===o.paymentMethod,'تأكد من استلام المبلغ والطريقة والمرجع',409);
   check(!o.pending&&!['pending','buyer'].includes(o.referralReview),'موافقة العميل مطلوبة',409);
   const cents=Math.round(number(a.amount,.01,99999999,100)*100),expected=Math.round((o.final??o.estimate)*100)-paidCents(o);
   check(cents===expected,'المبلغ مختلف عن الرصيد المطلوب',409);
   check(!db.orders.some(other=>other.credits?.some(cr=>cr.method===o.paymentMethod&&cr.reference===ref)),'المرجع غير متاح',409);
   o.credits??=[];o.credits.push({reference:ref,cents,method:o.paymentMethod,actor:who,at:new Date().toISOString(),day:today()});o.submittedRef=null;
   awardSettledReferral(db,o);
  }
  o.revision++;return {orderId:o.id};
 }
 case 'approve':case 'advance':case 'weight':case 'cash':{
  const o=orderFor(db,who,a.id);check(a.revision===o.revision,'الطلب اتغير. راجع أحدث نسخة.',409);
  check(!['pending','buyer'].includes(o.referralReview),'الطلب بانتظار مراجعة الدعوة أو موافقة العميل',409);
  if(a.op==='approve'){check(!staff&&o.pending&&a.amount===o.final,'موافقة العميل على المبلغ الحالي مطلوبة',403);o.approved={amount:o.final,at:new Date().toISOString(),by:who};o.pending=false;}
  if(a.op==='weight'){const before=o.pending?o.final:null;weigh(db,o,a);if(o.pending&&o.final!==before)recordNotice(db,o.owner,o.id,o.revision+1,'approval',o.final);}
  if(a.op==='advance'){const i=states.indexOf(o.state);check(i>=0&&i<4&&(i<2||(!o.pending&&!o.reviewNeeded&&o.final!=null)),'التجهيز أو الموافقة لم يكتمل');o.state=states[i+1];if(i===3)o.delivered=today();if(i>=2)recordNotice(db,o.owner,o.id,o.revision+1,i===2?'out':'delivered');}
  if(a.op==='cash'){check((o.paymentMethod||'cod')==='cod'&&o.state===states[4]&&!o.pending&&o.final!=null&&!o.collected,'التحصيل غير متاح');o.collected=today();}
  awardSettledReferral(db,o);
  o.revision++;return {orderId:o.id};}
 default:check(false);
 }
 d.version++;return {};
}

export function upgrade(db){for(const o of db.orders)if(o.state==='خرج للتوصيل')o.state='في الطريق للتوصيل';db.drafts.c??=draft(db,'c');for(const p of seed.filter(p=>p.category==='فاكهة'))if(!db.products.some(x=>x.id===p.id))db.products.push({...p});return db;}
