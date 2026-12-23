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
let state;
try{state=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
state=state||seedState();bag=state.bag;
function persist(){state.bag=bag;try{sessionStorage.setItem(storageKey,JSON.stringify(state))}catch{$('localNote').hidden=false}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function inventory(){for(const p of list)p.available=state.stock[p.sku]}
inventory();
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
const live=()=>state.offers.filter(o=>!reason(o));
function discount(o,base){return o.fixed?Math.max(0,base-o.fixed):Math.round(base*o.pct/100)}
const windowsDemo=['أقرب دور','بعد ساعة','بعد ساعتين'],deliveryNotes=['اتصل لما توصل','سيبه عند الباب','من غير جرس'];
function price(gratuity=0){
 const sub=sum(),fee=Math.round(sub*.015);
 let off=0,pick=null;
 for(const o of live()){
  if(!pairs(o).every(([k,g])=>(bag[k]||0)>=g))continue;
  const d=discount(o,o.type===5?sub:value(o.items));
  if(d>off){off=d;pick=o}
 }
 if(state.coupon==='BADR10'&&!state.orders.some(t=>!t.closed)&&Math.round(sub*.1)>=off){
  off=Math.round(sub*.1);pick={title:'دعوة صديق',id:0}
 }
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
 return {gross,net,buy,remaining:net+Math.round(gross*.015)+charge-buy-2500}
}
function record(p,method,addr){
 if(p.sub<20000||selected().some(i=>bag[i.sku]>i.available)||!addr||!methods[method])return;
 const id=1001+state.orders.length;
 const order={id,items:Object.fromEntries(selected().map(i=>[i.sku,bag[i.sku]])),addr:{...addr},method,price:p,status:0,paid:false,tip:0,day:day()};
 if(p.oid)state.offers.find(o=>o.id===p.oid).used++;
 for(const i of selected())state.stock[i.sku]-=bag[i.sku];
 state.orders.unshift(order);state.coupon='';bag={};inventory();persist();return order
}
