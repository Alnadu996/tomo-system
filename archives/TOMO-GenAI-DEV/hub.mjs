import {converse,understand} from './conversation.mjs'
import {transact} from './engine.mjs'
import parse from './parser.cjs'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
export const actors={home:['customer','B1'],neighbor:['customer','B2'],prep:['prep'],stock:['stock'],cash:['cash'],rider:['rider','أحمد'],other:['rider','عمر'],manager:['manager']}
const rights={
 customer:'place review cancel return tip draft',prep:'begin weigh dispatch',stock:'receive inspect buy waste',
 cash:'collect settle refund cancel',rider:'deliver claim refuse',manager:'offer deny'
}
function ensure(ok,message='غير مسموح',status=409){if(!ok)throw Object.assign(Error(message),{status})}
const money=n=>(n/100).toFixed(2)
const names={'tomato-firm':'طماطم جامدة','tomato-soft':'طماطم طرية',potato:'بطاطس',carrot:'جزر',orange:'برتقال',banana:'موز',onion:'بصل',zucchini:'كوسة',cucumber:'خيار'}
const lines=items=>Object.entries(items).map(([k,g])=>names[k]+' '+g+' جم').join('، ')
const amounts=p=>'أصناف '+money(p.sub)+' خصم '+money(p.off)+' خدمة '+money(p.fee)+' توصيل '+money(p.delivery)+' شكر '+money(p.gratuity||0)+' = '+money(p.total)+' جنيه'
const digest=({items,method,addr,price,gratuity=0,coupon='',slot=0,notes=[]})=>JSON.stringify([items,method,addr,price,gratuity,coupon,slot,notes])
const methodName={cod:'كاش',instapay:'إنستاباي',vodafone:'فودافون كاش'}
function summary(d){
 const p=d.payload
 return lines(p.items)+' • '+methodName[p.method]+' • '+amounts(p.price)+' • صالح ١٠ دقائق من الإنشاء. للتأكيد اكتب موافق '+d.number+' V'+d.version+' بمبلغ '+money(p.price.total)
}
function project(s,who){
 const [role,id]=actors[who]
 if(role==='manager')return {finance:s.finance,stock:s.stock,offers:s.offers,orders:s.orders.map(({addr,owner,fingerprint,key,...o})=>o)}
 const orders=[]
 for(const o of s.orders){
  if(role==='customer'&&o.owner!==id||role==='rider'&&(o.ops.rider!==id||o.status<2||o.closed))continue
  const {status,closed,items,paid,returned,method,price,day,addr,tip,key,slot,notes}=o
  const {ready,pending,version,refused,claim,deposit,rider}=o.ops
  let v={id:o.id,status,closed}
  if(role==='customer')Object.assign(v,{items,addr,paid,price,tip,returned,method,day,slot,notes,key,ops:{pending,version,refused}})
  if(role==='prep')Object.assign(v,{items,ops:{ready,pending:!!pending,refused}})
  if(role==='stock')Object.assign(v,{items,returned,ops:{refused}})
  if(role==='rider')Object.assign(v,{addr:status===2?addr:undefined,notes,method,total:price.total,paid,ops:{claim:!!claim,refused}})
  if(role==='cash')Object.assign(v,{price,paid,method,returned,ops:{claim,deposit,rider}})
  orders.push(v)
 }
 const result={orders}
 if(['stock','customer','prep'].includes(role))result.stock=s.stock
 if(role==='customer')Object.assign(result,{offers:s.offers,messages:s.outbox.filter(x=>x.to===id).slice(-15).map(x=>x.text)})
 if(role==='cash')result.custody=s.orders.filter(o=>o.method==='cod'&&o.paid&&!o.ops.deposit).reduce((n,o)=>n+o.price.total,0)
 return result
}
export function openHub(path=':memory:'){
 const db=new DatabaseSync(path)
 db.exec('CREATE TABLE IF NOT EXISTS tomo_demo(id INTEGER PRIMARY KEY,rev INTEGER,payload TEXT)')
 db.prepare('INSERT OR IGNORE INTO tomo_demo VALUES(1,1,?)').run(JSON.stringify({...transact(),drafts:[],inbox:[],outbox:[],audit:[]}))
 function run(who,input,wa=false,inferred=null,proposal=null){
  ensure(Object.hasOwn(actors,who),'جلسة مطلوبة',403)
  const [role,id]=actors[who],row=db.prepare('SELECT * FROM tomo_demo WHERE id=1').get(),s=JSON.parse(row.payload)
  let extra={},dirty=false
  function push(to,text){s.outbox.push({to,text,at:Date.now(),state:'local_only'})}
  function mutate(m,channel='site'){
   const a=m.action
   ensure(rights[role].split(' ').includes(a),'الصلاحية غير متاحة',403)
   const o=s.orders.find(t=>t.id===m.id)
   if(!['place','draft','buy','waste','offer'].includes(a)){
    ensure(o&&(role!=='customer'||o.owner===id)&&(role!=='rider'||o.ops.rider===id),'طلب غير متاح',403)
    ensure(!o.ops.refused||a==='receive','ارجع الشنطة للمخزن')
   }else ensure(m.id===undefined,'رقم غير متوقع')
   if(['buy','waste','offer'].includes(a))ensure(row.rev===m.rev,'حدّث الشاشة')
   if(['place','draft'].includes(a)){
    ensure(typeof m.key==='string'&&m.key.length&&m.key.length<=64,'مفتاح الطلب مطلوب')
    const prior=s.orders.find(t=>t.owner===id&&t.key===m.key)
    if(prior){ensure(prior.fingerprint===digest(m),'بيانات مختلفة لنفس الطلب');return prior}
    const active=s.drafts.find(d=>d.owner===id&&d.key===m.key&&!d.used)
    if(a==='place'&&active)ensure(!active.void&&active.hash===digest(m)&&Date.now()<active.exp,'راجع النسخة الحالية')
    if(a==='draft'){
     const price=transact(s,{...m,action:'quote',owner:id})
     ensure(typeof price==='object','بيانات غير سليمة')
     const prev=s.drafts.find(d=>d.owner===id&&d.key===m.key)
     if(prev){ensure(!prev.used&&prev.exp>Date.now()&&prev.hash===digest({...m,price}),'راجع المسودة');extra.draft=prev;return}
     const draft={number:'L-'+randomBytes(5).toString('hex'),owner:id,key:m.key,hash:digest({...m,price}),version:1,exp:Date.now()+600000,payload:{items:m.items,price,method:m.method,key:m.key,addr:m.addr,gratuity:m.gratuity,coupon:m.coupon,slot:m.slot,notes:m.notes}}
     s.drafts.push(draft);extra.draft=draft;dirty=true;return
    }
   }
   if(a==='tip')ensure(!o.returned,'راجع المرتجع أولًا')
   if(a==='deliver')ensure(!o.ops.refused)
   if(a==='weigh')ensure(Object.values(m.items||{}).every(g=>g>0),'اطلب تعديل الأصناف بدل تصفير الوزن')
   const error=transact(s,{...m,owner:id,channel})
   ensure(!error,error)
   const t=a==='place'?s.orders[0]:o
   if(a==='place'){t.fingerprint=digest(m);if(s.chats?.[id]?.code&&s.drafts.some(d=>d.number===s.chats[id].code&&d.key===m.key))delete s.chats[id];for(const d of s.drafts)if(d.key===m.key&&d.owner===id)d.used=true}
   if(t){
    const q=t.ops.pending
    const status={place:'اتأكد',begin:'بدأ التجهيز',weigh:q?lines(q.items)+' '+amounts(q.price)+' • موافق L-'+t.id+' V'+(1+t.ops.version)+' بمبلغ '+money(q.price.total):'جاهز',review:m.accept?'تم اعتماد الوزن':'رجع للتجهيز',dispatch:'خرج للتوصيل',deliver:'اتسلّم',collect:'اتأكد التحصيل',cancel:'اتلغى',refuse:'بانتظار استلام المخزن',receive:'استلم المخزن',return:'المرتجع تحت المراجعة',inspect:'رد مستحق '+money(t.returned?.amount||0),refund:'تم رد المبلغ',deny:'الطلب مرفوض '+(t.returned?.note||''),tip:'شكرًا ليك'}
    if(status[a])push(t.owner,'طلب '+t.id+' • '+status[a])
   }
   s.audit.push({who,channel,action:a,id:t?.id,at:Date.now()});dirty=true;return t
  }
  function incoming({messageId,text}){
   ensure(role==='customer','عميل فقط',403)
   ensure(typeof text==='string'&&text.trim()&&text.length<=500&&typeof messageId==='string'&&messageId.length<=200&&messageId,'رسالة غير سليمة')
   const prev=s.inbox.find(e=>e.messageId===messageId)
   if(prev){ensure(prev.owner===id&&prev.text===text,'تعارض معرّف الرسالة');extra={...prev.result,replay:true};return}
   const before=JSON.stringify(s),n=s.outbox.length
   try{
    const link=text.trim().match(/^اربط (L-[a-f0-9]{10})$/),cancel=text.trim().match(/^الغاء (\d+)$/)
    const parsed=parse({type:'customer',text})
    const returned=text.trim().match(/^مرتجع (\d+) (.+)$/)
    const tracking=text.trim().match(/^متابعة (\d+)$/)
    if(proposal==='[طلب محتاج توضيح]')throw Error('مش متأكد من الصنف والكمية. اكتب كل صنف ووزنه من فضلك. السلة زي ما هي.')
    if(converse({s,id,text:proposal||text,push,mutate,lines,summary,ensure,intent:inferred||understand(text)})){}
    else if(cancel)mutate({action:'cancel',id:+cancel[1],reason:'طلب واتساب'},'wa')
    else if(returned){
     const q=parse({type:'customer',text:returned[2]})
     ensure(q.kind==='quote','اكتب كمية المرتجع والصنف')
     mutate({action:'return',id:+returned[1],reason:'طلب عبر واتساب',items:Object.fromEntries(q.items.map(i=>[i.sku,i.qty]))},'wa')
    }else if(tracking){
     const o=s.orders.find(t=>t.owner===id&&t.id===+tracking[1])
     ensure(o,'طلب غير متاح')
     push(id,'طلب '+o.id+' • '+(o.closed||(o.ops.refused?'راجع للمخزن':o.ops.pending?'بانتظار موافقتك':['اتأكد','تجهيز','في الطريق','اتسلّم'][o.status]))+' • '+(o.paid?'تم التحصيل':'غير محصل'))
    }else if(['payment_method','tip_request'].includes(parsed.kind)){
     const d=s.drafts.find(v=>v.owner===id&&v.number===parsed.order_id)
     ensure(d?.linked&&!d.used&&!d.void&&d.exp>Date.now(),'مسودة غير متاحة')
     if(parsed.kind==='payment_method')d.payload.method=parsed.method
     else d.payload.gratuity=parsed.amount
     const price=transact(s,{...d.payload,action:'quote',owner:id})
     ensure(typeof price==='object','راجع بيانات العرض')
     d.payload.price=price;d.hash=digest(d.payload);d.version++
     push(id,summary(d))
    }else if(parsed.kind==='approve'){
     const code=parsed.order_id,d=s.drafts.find(v=>v.number===code&&v.owner===id)
     if(d){
      ensure(!d.used&&!d.void&&d.linked&&Date.now()<d.exp&&parsed.version===d.version&&parsed.total===d.payload.price.total,'العرض قديم أو المبلغ مختلف')
      mutate({...d.payload,action:'place'},'wa')
     }else{
      const t=s.orders.find(o=>o.owner===id&&'L-'+o.id===code)
      ensure(t?.ops.pending&&parsed.version===1+t.ops.version&&parsed.total===t.ops.pending.price.total,'راجع النسخة والمبلغ')
      mutate({action:'review',id:t.id,version:t.ops.version,accept:true},'wa')
     }
    }else{
     let d
     if(link){d=s.drafts.find(v=>v.owner===id&&v.number===link[1]);ensure(d&&!d.linked&&!d.used&&!d.void&&d.exp>Date.now(),'الكود غير صالح')}
     else{
      ensure(parsed.kind==='quote','اكتب الكمية والصنف بوضوح، مثال كيلو طماطم جامدة، ٤٫٢٥ كيلو خيار')
      mutate({action:'draft',key:randomBytes(12).toString('hex'),method:'cod',addr:{name:'بيت تجريبي',text:'مدينة بدر • عنوان اختبار'},items:Object.fromEntries(parsed.items.map(i=>[i.sku,i.qty]))},'wa')
      d=extra.draft
     }
     d.linked=true
     push(id,summary(d))
    }
   }catch(e){Object.assign(s,JSON.parse(before));push(id,e.message);extra={rejected:true}}
   extra={...extra,replies:s.outbox.slice(n).map(x=>x.text)}
   s.inbox.push({owner:id,text,messageId,result:extra});dirty=true
  }
  if(input){if(wa)incoming(input);else mutate(input)}
  if(dirty)ensure(db.prepare('UPDATE tomo_demo SET rev=rev+1,payload=? WHERE id=1 AND rev=?').run(JSON.stringify(s),row.rev).changes===1,'تعارض تحديث')
  return {rev:row.rev+Number(dirty),role,data:project(s,who),...extra}
 }
 return {run,close:()=>db.close()}
}
