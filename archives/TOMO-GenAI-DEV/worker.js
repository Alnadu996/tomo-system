export function transact(data,m){
 let state=data,bag={},charge=1500
 function persist(){}
 /*RULES*/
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
   if(p.sub<20000||selected().some(i=>bag[i.sku]>i.available))throw Error('راجع المخزون والحد الأدنى ٢٠٠ جنيه')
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
