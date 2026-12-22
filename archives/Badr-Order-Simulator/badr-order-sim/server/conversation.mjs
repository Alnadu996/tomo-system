function conversation(db,who){
 db.talks??={};return db.talks[who]??={owner:who,rev:0,phase:'draft',role:'مي',basket:{},log:[]};
}
function say(t,role,text){t.log.push({role,text});}
function parseList(db,text){
 const items={};
 for(const part of norm(text).replace(/^(?:عايز[ةه]?|محتاج[ةه]?|لو سمحتي)\s+/,'').split(/\s+و\s*|[،,]/)){
  const m=part.trim().match(/^(?:(نص|نصف|ربع|\d+(?:\.\d+)?)\s*)?(كيلو(?:جرام)?|كجم|ربطة|ربطات|ربط|حبات|حبة|رأس|رؤوس)?\s*(.+)$/);
  const prod=m&&db.products.find(p=>p.name===m[3]||p.name.split(' ')[0]===m[3]);
  if(!prod)return {error:'تقصد أنهي صنف وبكام؟ اكتب الكمية والوحدة واسم الصنف.'};
  const unit=m[2],q=({نص:.5,نصف:.5,ربع:.25})[m[1]]??Number(m[1]||(unit?'1':'0'));
  const valid=prod.unit==='كجم'?['كيلو','كيلوجرام','كجم'].includes(unit):prod.unit==='ربطة'?['ربطة','ربطات','ربط'].includes(unit):['رأس','رؤوس','حبة','حبات'].includes(unit);
  if(!valid||q<=0||q>999||!Number.isInteger(q*(prod.unit==='كجم'?1000:1)))return {error:'محتاج الكمية بوحدة البيع: '+prod.name+' بيتباع بـ'+prod.unit+'. اكتب المسودة كاملة بالكمية المطلوبة.'};
  items[prod.id]=kg((items[prod.id]||0)+q);
 }
 return {items};
}
function sheet(db,t,basket){
 const d={...db.drafts[t.owner],basket,coupon:null,tip:0};check(Object.hasOwn(db.zones,d.area),'المنطقة خارج التغطية');
 const rows=lines(db,d).map(p=>({id:p.id,name:p.name,unit:p.unit,qty:p.qty,price:p.price,line:pricing([p],null).net/100}));
 return {rows,area:d.area,address:d.address,slot:d.slot,fee:db.zones[d.area],total:(pricing(rows,null).net+Math.round(db.zones[d.area]*100))/100};
}
function convAction(db,who,ch,a){
 const staff=a.op==='staffQuote';check(staff?who==='cashier'&&ch==='web':who!=='cashier'&&ch==='wa','الجلسة غير مناسبة',403);
 const t=conversation(db,staff?a.owner:who);check(t.rev===a.rev,'المحادثة اتحدثت. راجع آخر رسالة.',409);
 const previous=t.offer;
 const missing=b=>Object.entries(b).find(([id,n])=>!db.products.some(p=>p.id===id&&p.stock>=n));
 const changed=()=>{t.offer=null;t.phase='draft';};
 if(staff){
  check(t.phase==='review'||t.phase==='offered','لا توجد مسودة للمراجعة',409);
  const b=a.basket;check(b&&typeof b==='object'&&!Array.isArray(b)&&Object.keys(b).length&&Object.keys(b).length<=db.products.length);
  for(const [id,q] of Object.entries(b)){const p=db.products.find(x=>x.id===id);check(p);number(q,.001,999,p.unit==='كجم'?1000:1);}
  check(!missing(b),'صنف غير متاح. عدّل العرض أو اختر بديلًا قبل اعتماده.',409);
  t.weights={};for(const [id,q] of Object.entries(b)){if(db.products.find(p=>p.id===id).unit!=='كجم')continue;const w=a.weights?.[id];check(w,'أدخل الوزن والعبوة');number(w.gross,.001,1000,1000);number(w.tare,0,999,1000);check(kg(w.gross-w.tare)===q,'الصافي مختلف عن الوزن');t.weights[id]={gross:w.gross,tare:w.tare};}
  t.offer=sheet(db,t,b);t.approvedBasket={...b};t.phase='offered';
  const base=previous?.rows||Object.entries(t.basket).map(([id,qty])=>({id,qty,name:db.products.find(p=>p.id===id).name}));
  const delta=[...new Set([...base.map(r=>r.id),...Object.keys(b)])].flatMap(id=>{const old=base.find(r=>r.id===id),row=t.offer.rows.find(r=>r.id===id);return old?.qty!==row?.qty||old?.price!=null&&old.price!==row?.price?[(row||old).name+' '+(old?.qty||0)+' ← '+(row?.qty||0)+(old?.price!=null?'؛ سعر الوحدة '+old.price+' ← '+(row?.price??'—'):'')]:[];});
  say(t,'مي',(delta.length?'تعديل الموظف: '+delta.join('، ')+'. ':'')+t.offer.rows.map(r=>r.name+' '+r.qty+' '+r.unit+' × '+r.price+' = '+r.line+' جنيه').join('، ')+'؛ توصيل '+t.offer.fee+'؛ الإجمالي '+t.offer.total+' جنيه. '+t.offer.area+'، '+t.offer.slot+'. موافق على العرض ده؟');
 }else if(a.op==='talkConfirm'){
  check(t.role==='مي'&&t.phase==='offered'&&a.offerRev===t.rev,'مطلوب عرض معتمد جديد',409);
  if(missing(t.approvedBasket)||JSON.stringify(sheet(db,t,t.approvedBasket))!==JSON.stringify(t.offer)){
   t.phase='review';say(t,'مي','العرض السابق اتوقف: السعر أو التغطية أو المخزون اتغير. الموظف هيراجع ويبعت عرض جديد.');t.rev++;return {needsReview:true};
  }
  const saved=db.drafts[who],d={...draft(db,who),area:t.offer.area,address:t.offer.address,slot:t.offer.slot,basket:t.approvedBasket,channel:'واتساب'};db.drafts[who]=d;
  const res=mutate(db,who,'wa',{op:'confirm',quote:quote(db,d),eventId:a.eventId});db.drafts[who]=saved;
  const o=orderFor(db,who,res.orderId);for(const l of o.lines)if(l.unit==='كجم'){l.net=l.qty;l.gross=t.weights[l.id].gross;l.tare=t.weights[l.id].tare;}
  o.final=o.estimate;o.actualGross=o.estimateGross;o.actualDiscount=o.estimateDiscount;o.state='مؤكد';o.staffQuote={revision:t.rev,staff:'cashier',offer:t.offer};t.phase='saved';t.lastId=o.id;
  say(t,'العميل','موافق على العرض');say(t,'مي','اتأكد طلبك برقم '+o.id+'. الدفع عند الاستلام، ولسه مفيش تحصيل.');t.rev++;return {orderId:o.id};
 }else if(a.op==='cookStart'){
  changed();t.role='ست البيت';t.recipe=null;say(t,'العميل','ناكل إيه النهارده؟');const r=recipes.find(r=>Object.entries(r.items).every(([id,q])=>db.products.find(p=>p.id===id)?.stock>=q));say(t,t.role,(r?'إيه رأيك في '+r.name+' النهارده؟ ':'نراجع الموجود عندك الأول؟ ')+'قولي كام فرد وإيه الموجود في البيت.');
 }else if(a.op==='cookPlan'){
  check(t.role==='ست البيت');const r=recipes.find(r=>r.id===a.dish);check(r);const n=number(a.servings,1,12,1);check(Array.isArray(a.pantry));const b={};
  for(const [id,per] of Object.entries(r.items))if(!a.pantry.includes(id))b[id]=kg(per*n);
  const unavailable=Object.keys(b).filter(id=>db.products.find(p=>p.id===id).stock<b[id]);for(const id of unavailable)delete b[id];
  t.recipe=b;say(t,t.role,r.name+' لـ'+n+' أفراد. '+Object.entries(r.items).map(([id,v])=>db.products.find(p=>p.id===id).name+' '+kg(v*n)+' كجم').join('، ')+'؛ '+r.pantry.join('، ')+'. '+r.steps.join(' ')+(unavailable.length?' مش متاح بالكمية المطلوبة: '+unavailable.map(id=>db.products.find(p=>p.id===id).name).join('، ')+'.':'')+' تحبي أحوّل المقادير الناقصة المتاحة لمي؟');
 }else if(a.op==='handoff'){
  check(t.role==='ست البيت'&&t.recipe&&Object.keys(t.recipe).length);t.basket={...t.recipe};t.role='مي';t.phase='review';say(t,'العميل','موافقة أحوّل المقادير الناقصة لمي');say(t,'مي','وصلتني المقادير. هراجعها مع الموظف.');
 }else{
  check(a.op==='talkText'&&typeof a.text==='string'&&a.text.trim()&&a.text.length<400);
  if(/^(?:ن|ت)اكل [إا]يه النهارده[؟?]?$/.test(a.text.trim()))return convAction(db,who,ch,{...a,op:'cookStart'});
  t.role='مي';changed();say(t,'العميل',(a.mockVoice?'[تفريغ صوت وهمي] ':'')+a.text);
  const parsed=parseList(db,a.text);
  if(parsed.error){say(t,'مي',parsed.error);}else{t.basket=parsed.items;t.phase='review';const miss=missing(t.basket);say(t,'مي',miss?'الكمية المطلوبة من '+db.products.find(p=>p.id===miss[0]).name+' مش متاحة. هنراجع البديل معاك قبل التأكيد.':'المسودة وصلت للموظف لمراجعة الوزن والسعر.');}
 }
 t.rev++;return {phase:t.phase};
}
