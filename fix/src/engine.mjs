export function transact(data,m){
 let state=data,bag={},charge=pilotPricing.delivery
 function persist(){}
 let list=[['tomato-firm','طماطم للسلطة',30,0],['potato','بطاطس',26,1],['cucumber','خيار بلدي',40,2],['orange','برتقال بلدي',32,4,1],['banana','موز',36,5,1],['carrot','جزر',24,3],['onion','بصل أحمر',20,8],['zucchini','كوسة',32,9],['tomato-soft','طماطم للتسبيك',32,0]].map(([sku,name,p,img,fruit])=>({sku,name,sell:p*100,img,fruit,available:50000}));
const fmt=n=>(n/100).toFixed(n%100?2:0)+' ج',wt=n=>n>=1000?n/1000+' كجم':n+' جم',line=i=>Math.round(i.sell*(bag[i.sku]||0)/1000),selected=()=>list.filter(i=>bag[i.sku]),sum=()=>selected().reduce((a,i)=>a+line(i),0),by=k=>list.find(i=>i.sku===k);
const storageKey='tomo-preview-shared-v1',types=['اليوم','شروة الأسبوع','الكميات','الفاكهة','الأكلات','أول طلب'],statusNames=['اتأكد','بنجَهّز الشروة','مع الطيّار','اتسلّم'],methods={cod:'كاش عند الاستلام',instapay:'إنستاباي',vodafone:'فودافون كاش'};
const day=(offset=0)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo'}).format(new Date(Date.now()+offset*86400000));
const seedOffer=(id,title,type,items,pct,where='كل الأماكن')=>({id,title,type,items,pct,fixed:0,where,enabled:true,start:day(),end:day(30),limit:30,used:0});
const seedState=()=>({name:'',bag:{},favorites:[],orders:[],coupon:'',address:1,addresses:[{id:1,name:'البيت التجريبي',text:'مدينة بدر، الحي الأول، عمارة ١٢'}],stock:Object.fromEntries(list.map(i=>[i.sku,50000])),offers:[
 seedOffer(1,'شروة البيت',1,{'tomato-firm':2000,potato:2000,cucumber:1000,orange:1000,banana:1000},15),
 seedOffer(2,'طماطم السلطة',0,{'tomato-firm':1000},20),
 seedOffer(3,'وفّر مع ٣ كيلو بطاطس',2,{potato:3000},15),
 seedOffer(4,'موز وبرتقال',3,{banana:1000,orange:1000},10),
 seedOffer(5,'خضار صينية البطاطس',4,{potato:1000,'tomato-soft':500,onion:240},12),
 seedOffer(6,'أهلاً بيك في تومو',5,{},5,'صفحة العروض')
]});

function inventory(){for(const p of list)p.available=state.stock[p.sku]}

const pairs=o=>Object.entries(o.items),value=items=>Object.entries(items).reduce((a,[k,g])=>a+Math.round(by(k).sell*g/1000),0);
function reason(o){
 if(!o.enabled)return 'متوقف';
 if(o.start>day())return 'مجدول';
 if(o.end<day())return 'انتهى';
 if(o.used>=o.limit)return 'اكتمل العدد';
 if(pairs(o).some(([k,g])=>state.stock[k]<g))return 'نفد المخزون';
 if(o.type===5&&state.orders.some(t=>!t.closed))return 'للعملاء الجدد';
 return ''
}
const live=()=>[];
function discount(o,base){return o.fixed?Math.max(0,base-o.fixed):Math.round(base*o.pct/100)}
const windowsDemo=['أقرب دور','بعد ساعة','بعد ساعتين'],deliveryNotes=['اتصل لما توصل','سيبه عند الباب','من غير جرس'];
function price(gratuity=0){
 const sub=sum(),fee=pilotPricing.service(sub);
 const off=0,pick=null;
 return {sub,fee,delivery:charge,off,total:sub-off+fee+charge+gratuity,...(gratuity?{gratuity}:{}),offer:pick?.title||'',oid:pick?.id??null}
}
function invoice(p){
 return '<section class="box receipt"><h3>تفاصيل الفاتورة</h3>'+row('الأصناف',p.sub)+(p.off?row('خصم '+esc(p.offer),-p.off):'')+row('خدمة ١٫٥٪ قبل الخصم',p.fee)+row('توصيل بدر',p.delivery)+(p.gratuity?row('شكر الطيّار',p.gratuity):'')+'<div class=tot>'+row('الإجمالي',p.total)+'</div></section>'
}
function forecast(o){
 const sample=o.type===5?state.offers[0].items:o.items;
 const costs=[2000,1800,2700,2000,2400,1600,1300,2200,2100];
 const buy=Object.entries(sample).reduce((a,[k,g])=>a+Math.round(costs[list.indexOf(by(k))]*g/1000),0);
 const gross=value(sample),net=gross-discount(o,gross);
 return {gross,net,buy,remaining:net+pilotPricing.service(gross)+charge-buy-2500}
}
function record(p,method,addr){
 if(p.sub<pilotPricing.minimum||selected().some(i=>bag[i.sku]>i.available)||!addr||!methods[method])return;
 const id=1001+state.orders.length;
 const order={id,items:Object.fromEntries(selected().map(i=>[i.sku,bag[i.sku]])),addr:{...addr},method,price:p,status:0,paid:false,tip:0,day:day()};
 if(p.oid)state.offers.find(o=>o.id===p.oid).used++;
 for(const i of selected())state.stock[i.sku]-=bag[i.sku];
 state.orders.unshift(order);state.coupon='';bag={};inventory();persist();return order
}

const finance = db => db.finance ??= {journal:[],lots:[]};
function journal(db,kind,order,ref,actor,lines,details={}){
 const book=finance(db);
 check(!book.journal.some(e=>e.ref===ref),'مستند مسجل بالفعل',409);
 check(lines.every(([,n])=>Number.isSafeInteger(n))&&lines.reduce((s,[,n])=>s+n,0)===0,'قيد غير متوازن');
 const e={kind,order,ref,actor,at:new Date().toISOString(),lines:lines.filter(([,n])=>n),details};
 book.journal.push(e);return e;
}
function ledgerBalance(entries,account){return entries.flatMap(e=>e.lines).reduce((s,[k,n])=>s+(k===account?n:0),0);}
 function allocate(lots,quantity){
  const allocations=[];let left=quantity;
  for(const lot of lots){if(!left)break;if(!lot.remaining)continue;
   const used=Math.min(left,lot.remaining),cost=used===lot.remaining?lot.value:Number((2n*BigInt(used)*BigInt(lot.value)+BigInt(lot.remaining))/(2n*BigInt(lot.remaining)));
   lot.remaining-=used;lot.value-=cost;left-=used;allocations.push({lot:lot.ref,used,cost});
  }
  check(left===0,'رصيد دفعات الشراء غير كافٍ',409);return allocations;
 }
// Journal, balances and FIFO allocation adapted from Gazar-accounting/server/ledger.mjs
function check(ok,msg){if(!ok)throw new Error(msg)}
function operate(s,m,o){
 const book=finance(s), money=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000000
 const proof=typeof m.ref==='string'?m.ref.trim().toUpperCase():''
 const requireProof=()=>check(proof.length>=3&&proof.length<=35&&!s.orders.some(t=>t.ref===proof||t.ops?.claim===proof||t.ops?.deposit===proof)&&!book.journal.some(e=>e.details.proof===proof),'اكتب مرجع جديد من ٣ حروف أو أكتر')
 function lot(sku,qty,cost,ref){
  book.lots.push({ref,sku,remaining:qty,value:cost})
  journal(s,'purchase',null,ref,'المخزن',[['stock',cost],['supplier',-cost]],{sku,qty,proof:ref=== 'buy:'+proof?proof:''})
 }
 if(!book.open){
  const costs=[2000,1800,2700,2000,2400,1600,1300,2200,2100]
  list.forEach(({sku},i)=>lot(sku,s.stock[sku],Math.round(costs[i]*s.stock[sku]/1000),'open:'+sku))
  book.open=true
 }
 if(m.action==='place')return
 if(['buy','waste'].includes(m.action)){
  requireProof()
  const {sku,qty,amount}=m
  check(by(sku)&&Number.isInteger(qty)&&qty>0&&qty<=50000,'راجع الوزن')
  if(m.action==='buy'){
   check(money(amount)&&amount>0&&s.stock[sku]+qty<=50000,'راجع التكلفة والحد الأقصى ٥٠ كجم')
   lot(sku,qty,amount,'buy:'+proof);s.stock[sku]+=qty
  }else{
   check(qty<=s.stock[sku],'الهالك أكبر من المتاح')
   const parts=allocate(book.lots.filter(l=>l.sku===sku),qty),cost=parts.reduce((a,l)=>a+l.cost,0)
   s.stock[sku]-=qty
   journal(s,'waste',null,'waste:'+proof,'المخزن',[['waste',cost],['stock',-cost]],{sku,qty,proof,parts})
  }
  return
 }
 const x=o.ops,p=o.price,id=o.id,a=m.action,total=p.total
 const post=(kind,actor,lines,details={})=>journal(s,kind,id,kind+':'+id,actor,lines,{rider:x.rider,...details})
 const reserve=items=>{for(const [k,g] of Object.entries(items)){
  s.stock[k]+=o.items[k]-g;check(s.stock[k]>=0,'المخزون مش كفاية')
 }}
 if(a==='begin'&&o.status===0){o.status=1;return}
 if(a==='weigh'&&o.status===1&&!x.ready&&!x.pending){
  const weights=m.items
  check(weights&&Object.keys(weights).length===Object.keys(o.items).length&&Object.keys(o.items).every(k=>Number.isInteger(weights[k])&&weights[k]>=0&&weights[k]<=50000),'راجع الأوزان بالجرام')
  const sub=value(weights)
  check(sub>=pilotPricing.minimum,'الوزن النهائي أقل من ٢٠٠ ج قبل الخصم. راجع الكميات')
  const fee=pilotPricing.service(sub),off=Math.round(p.off*Math.min(1,sub/p.sub))
  reserve(weights)
  if(Object.keys(weights).some(k=>weights[k]!==o.items[k])){
   x.version++;x.pending={items:weights,price:{...p,sub,fee,off,total:sub+fee+p.delivery-off+(p.gratuity||0)}}
   for(const k in weights)s.stock[k]-=Math.max(0,o.items[k]-weights[k])
  }else x.ready=true
  return
 }
 if(a==='review'&&x.pending&&x.version===m.version&&typeof m.accept==='boolean'){
  const q=x.pending
  for(const k in o.items)s.stock[k]+=Math.max(o.items[k],q.items[k])-(m.accept?q.items[k]:o.items[k])
  if(m.accept){x.original={items:o.items,price:p};o.items=q.items;o.price=q.price;x.ready=true}
  x.rejected=!m.accept;delete x.pending;return
 }
 if(a==='dispatch'&&o.status===1&&x.ready&&!x.rider){
  check(['أحمد','عمر'].includes(m.rider)&&[m.pack,m.freight,m.overhead].every(money),'راجع الطيّار والمصاريف')
  Object.assign(x,{rider:m.rider,pack:m.pack,freight:m.freight,overhead:m.overhead,assignedAt:new Date().toISOString()});return
 }
 if(a==='pickup'&&o.status===1&&x.rider&&!x.pickedAt){x.pickedAt=new Date().toISOString();o.status=2;return}
 if(a==='arrive'&&o.status===2&&!x.arrivedAt){x.arrivedAt=new Date().toISOString();return}
 if((['issue','unreachable'].includes(a)&&o.status===2)||(a==='unpaid'&&o.status===3&&!x.claim&&!o.paid)){
  x.alert={issue:'مشكلة توصيل',unreachable:'العميل مش بيرد',unpaid:'لم يتم التحصيل'}[a];return
 }
 if(a==='handover'&&o.method==='cod'&&o.paid&&!x.deposit&&!x.requestedAt){
  x.requestedAt=new Date().toISOString();return
 }
 if(a==='deliver'&&o.status===2){
  const parts=Object.entries(o.items).flatMap(([sku,g])=>allocate(book.lots.filter(l=>l.sku===sku),g))
  x.cost=parts.reduce((n,l)=>n+l.cost,0)
  const tip=p.gratuity||0,expense=x.pack+x.freight+x.overhead
  x.net=total-tip-x.cost-expense
  post('invoice','الطيّار',[['due',total],['sales',-total+tip],['tipsPending',-tip],['stock',-x.cost],['cogs',x.cost],['pack',x.pack],['rider',x.freight],['overhead',x.overhead],['payable',-expense]],{parts})
  o.status=3;return
 }
 const cash=o.method==='cod'
 if(a==='claim'&&cash&&o.status===3&&!x.claim&&!o.paid){
  requireProof();check(m.amount===total,'المبلغ مختلف عن الفاتورة');x.claim=proof;delete x.alert;return
 }
 if(a==='collect'&&o.status===3&&!o.paid){
  check(m.amount===total,'المبلغ مختلف عن الفاتورة')
  if(cash)check(x.claim&&proof===x.claim,'راجع إيصال الطيّار')
  else {check(m.verified===true,'أكد مراجعة التحويل يدويًا');requireProof()}
  o.ref=proof;o.paid=true;o.tip=p.gratuity||0
  post(cash?'cash':'transfer','الكاشير',[[cash?'courierCash':'bank',total],['due',-total],['tipsPending',o.tip],['tipsDue',-o.tip]],{proof});return
 }
 if(a==='settle'&&cash&&o.paid&&x.requestedAt&&!x.deposit){
  requireProof();check(m.amount===total,'التوريد لازم يطابق العهدة كاملة')
  x.deposit=proof;x.settledAt=new Date().toISOString();post('deposit','الكاشير',[['drawer',total],['courierCash',-total]],{proof});return
 }
 throw Error('الحالة اتغيّرت. راجع الطلب')
}

// Called inside transact. All amounts in piastres, all weights in grams.
function reverseOrder(s,m,o){
 check(o&&!o.closed,'طلب غير متاح')
 const x=o.ops,a=m.action,p=o.price,book=finance(s),r=o.returned
 const reason=()=>{check(typeof m.reason==='string'&&m.reason.trim()&&m.reason.length<=120,'اكتب السبب');return m.reason.trim()}
 function release(){
  for(const [sku,g] of Object.entries(o.items))s.stock[sku]+=Math.max(g,x.pending?.items[sku]||0)
  if(p.oid)s.offers.find(f=>f.id===p.oid).used--
  delete x.pending
 }
 if(a==='cancel'){
  check(o.status<2,'الطلب خرج للتوصيل')
  o.closed='ملغي';o.reason=reason();release();return
 }
 if(a==='refuse'){
  check(o.status===2&&!x.refused,'راجع حالة التوصيل')
  x.refused=reason();return
 }
 if(a==='receive'){
  check(o.status===2&&x.refused&&typeof m.fit==='boolean','راجع استلام المرتجع')
  release()
  if(!m.fit)for(const [sku,qty] of Object.entries(o.items))if(qty)operate(s,{action:'waste',sku,qty,ref:'LOSS-'+o.id+'-'+sku})
  journal(s,'failedDelivery',o.id,'failed:'+o.id,'المخزن',[['pack',x.pack],['rider',x.freight],['overhead',x.overhead],['payable',-x.pack-x.freight-x.overhead]],{fit:m.fit})
  o.closed='مرفوض عند الباب';return
 }
 check(o.paid&&o.status===3,'راجع التسليم والتحصيل أولا')
 if(a==='return'){
  check(!r&&m.items&&Object.keys(m.items).length&&Object.entries(m.items).every(([k,g])=>Object.hasOwn(o.items,k)&&Number.isInteger(g)&&g>0&&g<=o.items[k]),'راجع الكميات أو الطلب السابق')
  const base=value(m.items)
  const amount=Math.round((p.sub-p.off+p.fee)*base/p.sub)
  check(amount>0&&amount<=p.total-p.delivery-(p.gratuity||0),'قيمة غير صحيحة')
  o.returned={items:m.items,amount,reason:reason(),stage:'requested'};return
 }
 if(a==='deny'){
  check(r?.stage==='requested','لا يوجد طلب مفتوح')
  r.stage='denied';r.note=reason();return
 }
 if(a==='inspect'){
  check(r?.stage==='requested'&&typeof m.fit==='boolean','راجع حالة الفحص')
  let cost=0
  const parts=book.journal.find(e=>e.order===o.id&&e.kind==='invoice').details.parts
  if(m.fit)for(const [sku,qty] of Object.entries(r.items)){
   const original=parts.filter(t=>book.lots.find(l=>l.ref===t.lot).sku===sku).reduce((n,t)=>n+t.cost,0)
   const credit=Math.round(original*qty/o.items[sku])
   cost+=credit;s.stock[sku]+=qty
   book.lots.push({ref:'restock:'+o.id+':'+sku,sku,remaining:qty,value:credit})
  }
  // Unsaleable goods stay expensed in COGS, never deducted twice.
  journal(s,'return',o.id,'return:'+o.id,'المخزن',[['sales',r.amount],['refundDue',-r.amount],['stock',cost],['cogs',-cost]],{fit:m.fit,items:r.items})
  x.net+=cost-r.amount
  Object.assign(r,{stage:'due',fit:m.fit});return
 }
 check(a==='refund'&&r?.stage==='due'&&m.amount===r.amount,'راجع قيمة الرد المستحق')
 const cash=o.method==='cod',proof=String(m.ref||'').trim().toUpperCase()
 check(!cash||x.deposit,'ورّد العهدة كاملة قبل رد الكاش')
 check(/^[A-Z0-9_-]{3,35}$/.test(proof)&&!s.orders.some(t=>t.ops.claim===proof)&&!book.journal.some(e=>e.details.proof===proof),'مرجع مكرر أو غير صالح')
 journal(s,'refund',o.id,'refund:'+o.id,'الكاشير',[['refundDue',r.amount],[cash?'drawer':'bank',-r.amount]],{proof})
 r.stage='refunded'
}

 if(!data){
  const {offers,stock}=seedState()
  return {orders:[],offers,stock}
 }
 const bad='راجع بيانات التجربة',stale='البيانات اتغيّرت، راجع الطلب تاني'
 const valid=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max
 const validItems=x=>x&&Object.entries(x).every(([k,g])=>by(k)&&valid(g,50000)&&g>0)
 const str=(x,n)=>typeof x==='string'&&x.trim()&&x.length<=n
 if(m.action==='cost')return value(m.items)
 const o=state.orders.find(x=>x.id===m.id)
 if(o?.closed)return 'الطلب مقفول'
 if(['cancel','refuse','receive','return','inspect','refund','deny'].includes(m.action))return reverseOrder(state,m,o)
 if(m.action==='place'||m.action==='quote'){
  if(!str(m.key,64)||!validItems(m.items)||!Object.hasOwn(methods,m.method)||!str(m.addr?.name,60)||!str(m.addr.text,240))return bad
  bag=m.items;inventory();state.coupon=m.coupon==='BADR10'?m.coupon:''
  const {gratuity=0,slot=0,notes=[]}=m
  if(![0,500,1000].includes(gratuity)||!valid(slot,2)||!Array.isArray(notes)||notes.length>3||notes.some(n=>!valid(n,2)))return bad
  const all=state.orders
  state.orders=all.filter(t=>t.owner===m.owner&&!t.closed)
  const p=price(gratuity)
  state.orders=all
  if(m.action==='quote'){
   delete state.coupon
   if(p.sub<pilotPricing.minimum||selected().some(i=>bag[i.sku]>i.available))throw Error('راجع المخزون والحد الأدنى ٢٠٠ جنيه')
   return p
  }
  if(!m.price||Object.keys(p).length!==Object.keys(m.price).length||Object.keys(p).some(k=>p[k]!==m.price[k]))return stale
  if(state.orders.length>=400)return 'اكتمل عدد طلبات المعاينة'
  operate(state,m)
  const created=record(p,m.method,{name:m.addr.name,text:m.addr.text})
  if(!created)return 'راجع الحد الأدنى والمخزون'
  if(m.chat===true)created.chat=true;created.owner=m.owner;created.channel=m.channel;created.ops={version:0};created.key=m.key;created.slot=slot;created.notes=[...new Set(notes)]
  delete state.coupon
 }else if(['buy','waste'].includes(m.action)||o?.ops&&m.action!=='tip'){
  try{return operate(state,m,o)}catch(e){return e.message}
 }else if(m.action==='offer'){
  const x=m.offer
  if(!x||!valid(x.id,Number.MAX_SAFE_INTEGER)||!valid(x.type,5)||!str(x.title,38)||!validItems(x.items)||!valid(x.limit,100000)||!x.limit||typeof x.enabled!=='boolean'||!['كل الأماكن','العروض والمنتجات','صفحة العروض'].includes(x.where)||![x.start,x.end].every(t=>/^\d{4}-\d\d-\d\d$/.test(t))||x.start>x.end||!valid(x.fixed,99999999)||!Number.isFinite(x.pct)||x.pct<0||x.pct>=100||(!x.fixed&&!x.pct)||(x.type!==5&&value(x.items)<=x.fixed)||(x.type===5&&x.fixed))return bad
  const prev=state.offers.find(y=>y.id===x.id)
  x.used=prev?.used||0
  if(prev)Object.assign(prev,x);else state.offers.push(x)
 }else if(!o)return bad
 else if(m.action==='advance'&&o.status===m.from&&o.status<3)o.status++
 else if(m.action==='collect'&&o.status===3&&!o.paid){
  const ref=String(m.ref||'').trim().toUpperCase()
  if(!str(ref,35)||state.orders.some(x=>x.ref===ref))return 'اكتب مرجع جديد غير مكرر'
  o.ref=ref;o.paid=true;o.tip=o.price.gratuity||0
 }else if(m.action==='tip'&&o.status===3&&o.paid&&!o.tip&&!o.price.gratuity&&[5,10].includes(m.amount)){
  o.tip=m.amount*100
  if(o.ops)journal(state,'extra',o.id,'extra:'+o.id,'العميل',[['extraDemo',o.tip],['tipsDue',-o.tip]],{rider:o.ops.rider})
 }
 else return stale
}
