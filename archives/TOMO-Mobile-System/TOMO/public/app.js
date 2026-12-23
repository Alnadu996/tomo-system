'use strict';
const get=(id)=>document.getElementById(id);
const site={id:null,token:null,code:null};
const buttons=[...document.querySelectorAll('[role=tab]')];
let staffToken=null, mockToken=null, prepSpec=[];
function show(tab){if(tab==="site")displayPrices();for(const b of buttons){const on=b.getAttribute('aria-controls')===tab;b.setAttribute('aria-selected',String(on));get(b.getAttribute('aria-controls')).hidden=!on}}
for(const b of buttons)b.addEventListener('click',()=>show(b.getAttribute('aria-controls')));
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=String(text);if(cls)x.className=cls;return x}
function msg(id,text,isError=false){const e=get(id);e.textContent=text;e.classList.toggle('error',isError);e.hidden=false}
function money(c){const n=Number(c);return c==null||!Number.isFinite(n)?'غير محدد':(n/100).toFixed(2)+' ج'}
function explain(x){return ({out_of_stock:'الكمية غير متاحة. راجع الأوزان.',below_minimum:'الأصناف أقل من ٢٠٠ جنيه. زوّد السلة وافتح مسودة جديدة.',code_selected:'اتطبّق الكود على المسودة',code_unavailable:'الكود غير متاح',code_requires_draft:'الكود يتضاف قبل عرض السعر',cutoff_passed:'ميعاد استقبال الطلبات خلص',payment_selected:'طريقة الدفع اتحفظت',delivered_uncollected:'اتسلّم ولسه مفيش تحصيل',tip_requested:'الشكر اتسجل ولسه ما اتحصّلش',tip_paid:'الشكر اتحصّل كسطر منفصل',order_cancelled:'الطلب ملغي',new:'جديد',approved:'موافق',preparing:'تجهيز',with_rider:'مع الطيار',paid:'مدفوع',cancelled:'ملغي',draft:'مسودة',quoted:'عرض بانتظار الموافقة',confirmed:'مؤكد',revision_hold:'موقوف لمراجعة العرض',prepared:'اتجهّز',delivered:'اتسلّم',stale:'النسخة قديمة',expired:'العرض انتهى',refund_due:'مبلغ واجب الرد',cash_with_rider:'النقد في عهدة الطيّار',cash_settled:'اتسلّمت العهدة',duplicate_payment:'مرجع تحويل مكرر',conflicting_replay:'معرّف الحدث اتكرر ببيانات مختلفة',mock_delivered:'تسليم وهمي',bad_link:'الربط غير صالح',linked:'اتربط نفس الطلب'})[x]??x??'غير محدد'}
async function api(path,{body,token}={}){const headers={};if(body!==undefined)headers['content-type']='application/json';if(token)headers.Authorization='Bearer '+token;const response=await fetch(path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)});let data;try{data=await response.json()}catch{throw Error('رد الخادم غير متاح ('+response.status+')')}if(!response.ok)throw Error(explain(data.message??data.error??data.code??response.status));return data}
function submit(form,fn,notice){form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;try{await fn()}catch(err){msg(notice,err.message,true)}finally{button.disabled=false}})}
function skuLabel(s){return ({'tomato-firm':'طماطم جامدة للسلطة','tomato-soft':'طماطم طرية للتسبيك',orange:'برتقال بلدي',banana:'موز',carrot:'جزر',potato:'بطاطس',onion:'بصل',zucchini:'كوسة',cucumber:'خيار بلدي'})[s]??s}
function render(container,data,{fill=false}={}){
  const o=data.order??data;const id=o.id??o.order_id;const q=data.quotes??o.quotes??[];const ledger=data.ledger??o.ledger??[];
  const box=el('article');box.append(el('h3','طلب '+id),el('p','حالة الطلب: '+explain(o.order_state??o.status)));
  if(o.status==='revision_hold')box.append(el('p','موقوف لحد الموافقة على آخر عرض.'));
  if(o.latest!=null)box.append(el('p','آخر عرض: '+(o.latest||'لسّه مفيش')+' • المقبول: '+(o.accepted??'لسّه مفيش')));
  if(o.cash_owner)box.append(el('p','حائز النقد: '+({rider:'الطيّار',cashier:'الكاشير'})[o.cash_owner]));
  if(Array.isArray(q))for(const quote of q){
    const ver=quote.version;const qBox=el('div',undefined,'quoted');qBox.append(el('strong','عرض V'+ver+' • '+money(quote.total)));
    if(quote.lines?.length){const ul=el('ul');for(const l of quote.lines)ul.append(el('li',(l.label??skuLabel(l.sku))+' — '+l.qty+' '+(l.unit==='g'?'جم':'قطعة')+' — '+money(l.line_total)));qBox.append(ul)}
    qBox.append(el('small','الأصناف '+money(quote.subtotal)+' • الخدمة '+money(quote.fee)+' • التوصيل '+money(quote.delivery)+' • الخصم '+money(quote.discount??0)));box.append(qBox);
  }
  if(data.tip)box.append(el('p','شكر الطيّار: '+money(data.tip.amount)+' • '+(data.tip.verified_at?'محصّل':'بانتظار التحقق')+' (خارج المبيعات)'));
  if(Array.isArray(ledger)&&ledger.length){
    const list=el('ul');const labels={cash:'نقد محصّل',sale:'إيراد بيع',transfer:'قيد تحويل',refund_due:'مبلغ واجب الرد',refund:'رد مثبت',cash_handover:'توريد عهدة'};for(const a of ledger)list.append(el('li',(labels[a.kind]??a.kind)+' • '+money(a.amount)));box.append(el('h4','حركات التسوية'),list);
  }
  if(fill){const b=el('button','اختار الطلب');b.type='button';b.addEventListener('click',()=>{get('staff-order-id').value=id;const selected=q.find?.(x=>x.version===o.accepted)??q.at?.(-1);if(selected){get('action-version').value=selected.version;get('action-amount').value=selected.total;prepSpec=(selected.lines??[]).map(l=>({sku:l.sku,qty:l.qty,unit:l.unit}));get('action-lines').value=JSON.stringify(prepSpec,null,2);renderBag(prepSpec)}get('staff-order-id').focus()});box.append(b)}
  container.append(box);
}
const weights=new Map();
const applied=new Set();
let fromRecipe=false,cartId=crypto.randomUUID();
const clearCart=el('button','ابدأ سلة جديدة');clearCart.type='button';
clearCart.onclick=()=>{
 for(const input of weights.values())input.value=0;
 applied.clear();fromRecipe=false;cartId=crypto.randomUUID();edited();
};
get('draft-form').append(clearCart);
for(const sku of ['tomato-firm','tomato-soft','cucumber','potato','onion','zucchini','orange','banana','carrot']){
 const wrap=el('article'),label=el('label',skuLabel(sku)+' (جم)'),input=el('input');
 Object.assign(input,{id:sku+'-weight',type:'number',min:'0',max:'50000',step:'1',required:true,value:'0'});
 label.htmlFor=input.id;weights.set(sku,input);wrap.append(label,input);get('cart').append(wrap);
}
function edited(){
 get('site-link').hidden=true;get('site-state').replaceChildren();
 Object.assign(site,{id:null,token:null,code:null});
 msg('site-result','راجع السلة وافتح مسودة. أي طلب سابق يفضل بحالته.');
}
get('draft-form').addEventListener('input',edited);
submit(get('draft-form'),async()=>{
  const items=Array.from(weights,([sku,input])=>({sku,qty:Number(input.value),unit:'g'})).filter(x=>x.qty>0);
  if(!items.length)throw new Error('اختار صنف واحد على الأقل');
  const d=await api('/api/site/draft',{token:fromRecipe?mockToken:null,body:{items,from_recipe:fromRecipe,cart_id:cartId}});
  get('use-link').hidden=get('site-link-code').parentElement.hidden=!d.link_code;
  site.id=d.order_id;site.token=d.site_token;site.code=d.link_code;
  get('site-order-id').textContent=site.id;get('site-link-code').textContent=site.code;get('site-link').hidden=false;get('site-state').replaceChildren();msg('site-result','اتحفظت المسودة؛ لسه ما اتأكدش طلب ولا سعر.');
},'site-result');
get('use-link').addEventListener('click',()=>{get('wa-text').value='اربط '+site.code;show('whatsapp');get('wa-text').focus()});
get('site-refresh').addEventListener('click',async()=>{try{await renderSite()}catch(e){msg('site-result',e.message,true)}});
async function renderSite(){
 const d=await api('/api/site/order/'+encodeURIComponent(site.id),{token:site.token});
 get('site-state').replaceChildren();render(get('site-state'),d);
 const q=d.quotes.at(-1);
 function act(label,body){
  const b=el('button',label);b.type='button';get('site-state').append(b);
  b.onclick=async()=>{try{const r=await api('/api/site/offer',{token:site.token,body:{order_id:site.id,...body}});msg('site-result',explain(r.outcome?.code??r.code));await renderSite()}catch(e){msg('site-result',e.message,true)}};
 }
 if(!q){
  const code=el('input');code.placeholder='كود الخصم';code.setAttribute('aria-label','كود الخصم');get('site-state').append(code);
  const b=el('button','طبّق الكود');b.type='button';get('site-state').append(b);
  b.onclick=async()=>{try{const r=await api('/api/site/offer',{token:site.token,body:{order_id:site.id,decision:'coupon',coupon:code.value.trim()}});msg('site-result',explain(r.outcome?.code??r.code))}catch(e){msg('site-result',e.message,true)}};
 }
 if(['new','approved','preparing'].includes(d.order.order_state)&&q){for(const [method,label] of [['cod','كاش'],['instapay','انستاباي'],['vodafone','فودافون كاش']])act(label,{decision:'payment',method});}
 if(d.order.order_state==='paid'&&!d.tip){act('اشكر الطيار ٥ ج',{decision:'tip',tip:5});act('اشكر الطيار ١٠ ج',{decision:'tip',tip:10});}
 if(q&&d.order.order_state==='new'&&!d.order.quote_blocked){
  const b=el('button','موافق على الإجمالي '+money(q.total));b.type='button';get('site-state').append(b);
  b.addEventListener('click',async()=>{b.disabled=true;try{
   const r=await api('/api/site/offer',{token:site.token,body:{order_id:site.id,decision:'approve',version:q.version,total:q.total}});
   msg('site-result',explain(r.outcome?.code??r.code));await renderSite();
  }catch(e){msg('site-result',e.message,true);b.disabled=false}});
 }
}
get('site-offer').addEventListener('click',async()=>{try{const r=await api('/api/site/offer',{token:site.token,body:{order_id:site.id,decision:'quote'}});msg('site-result',explain(r.outcome?.code??r.code));await renderSite()}catch(e){msg('site-result',e.message,true)}});
get('use-recipes').addEventListener('click',()=>{get('wa-text').value='تاكل إيه النهارده؟';get('wa-text').focus()});
get('use-quote').addEventListener('click',()=>{if(site.id)get('wa-text').value='عرض '+site.id;get('wa-text').focus()});
submit(get('wa-form'),async()=>{
  const text=get('wa-text').value.trim();const mock_id=get('mock-id').value.trim();
  if(!mockToken){const session=await api('/api/mock/session',{body:{}});mockToken=session.mock_token;get('household').value=session.household;}
  const d=await api('/api/mock/whatsapp',{token:mockToken,body:{text,...(mock_id?{mock_id}:{})}});
  const ev=d.outcome??d.result??d;
  msg('wa-result',explain(ev.code??d.code));
  const receipt=d.delivery?.message??d.outbox?.message??d.message??ev.message??d.delivery??d;
  const bubble=el('article');bubble.append(el('strong','العميل'),el('p',text),el('strong','تومو / المحاكي'));
  bubble.append(el('pre',typeof receipt==='string'?receipt:receipt?.text??JSON.stringify(receipt)));
  if(d.code==='recipe_suggestion'&&d.plan.items.length){
    const add=el('button','ضيف الناقص لسلة تومو','primary');add.type='button';
    const planKey=JSON.stringify(d.plan.items);
    add.onclick=()=>{
      if(applied.has(planKey))return msg('wa-result','المقادير دي اتضافت قبل كده. عدّل الأوزان في السلة لو محتاج أكتر.');
      const next=d.plan.items.map(({sku,qty})=>[weights.get(sku),Number(weights.get(sku).value)+qty]);
      if(next.some(([,n])=>n>50000))return msg('wa-result','الحد ٥٠ كيلو للصنف',true);
      for(const [input,n] of next)input.value=n;
      applied.add(planKey);add.disabled=true;add.textContent='اتضاف للسلة';fromRecipe=true;edited();show('site');
      msg('site-result','ضفنا الناقص للسلة. راجع الأوزان وافتح المسودة المرتبطة بالمحادثة.');
    };
    bubble.append(add);
  }
  get('wa-thread').prepend(bubble);
},'wa-result');
let staffRole=null;
const allowed={prep:['revise','prepare','dispatch'],rider:['deliver_cash','deliver_transfer'],rider2:['deliver_cash','deliver_transfer'],cashier:['cancel','cash_handover','transfer_pending','transfer_verified','refund_verified','tip_verify']};
function clearStaff(){
 staffRole=null;for(const k of ['badr','staff-orders','staff-notices','staff-money','staff-tools'])get(k).replaceChildren();get('staff-action').hidden=true;
}
async function refreshMoney(){
 if(staffRole!=='cashier'||!staffToken)return;
 const token=staffToken;
 try{
  const d=await api('/api/staff/money',{token});await badrPanel();
  if(staffToken!==token||staffRole!=='cashier')return;
  const zone=get('staff-money');zone.replaceChildren(el('h3','مبيعات وعهدة اليوم • القاهرة'));
  const cols={sales_today:'مبيعات اليوم',cash_at_cashier_today:'نقد ورد للكاشير اليوم',cash_with_riders_end:'نقد مع الطيارين',uncollected_end:'مبيعات غير محصّلة',bank_received_today:'تحويلات متحققة اليوم',refunds_due_end:'مبالغ واجبة الرد'};
  for(const [k,v] of Object.entries(cols))zone.append(el('p',v+': '+money(d[k])));
  for(const r of d.riders)zone.append(el('p',r.rider_id+': افتتاح '+money(r.opening)+'، حُصّل '+money(r.collected)+'، ورّد '+money(r.handed_over)+'، باقي '+money(r.closing)));
  for(const r of d.rider_tips)zone.append(el('p','شكر منفصل '+r.rider+': '+money(r.amount)));
 }catch(e){if(staffToken===token)get('staff-money').replaceChildren(el('p','الحسابات غير متاحة الآن.'));}
}
function opsForm(admin=false){
 const host=get('staff-tools');host.replaceChildren();
 const f=el('form');const schema=admin?
  [['code','الكود','text'],['percent','نسبة الخصم عند الإنشاء','number'],['inviter','معرّف صاحب الدعوة الوهمي، اختياري','text']]:
  [['day','يوم الدفعة','date'],['cutoff','وقت الإغلاق (القاهرة)','time'],['sku','معرّف الصنف للهالك','text'],['qty','كمية الهالك بوحدة الكتالوج','number'],['reason','سبب الهالك','text'],['reference','مرجع الهالك','text']];
 const fields={};for(const [key,label,type] of schema){const l=el('label',label);const v=el('input');v.type=type;v.id='tool-'+key;l.htmlFor=v.id;f.append(l,v);fields[key]=v;}
 if(!admin)fields.day.value=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const result=el('pre');host.append(el('h3',admin?'إدارة الأكواد':'شراء العبور والهالك'),f,result);
 const acts=admin?{on:'إنشاء أو تشغيل الكود',off:'أوقف الكود',read:'الأكواد وسجل التعديلات'}:{configure:'اضبط وقت الإغلاق',close:'أغلق الدفعة',read:'قائمة الشراء والهالك',waste:'سجل الهالك'};
 for(const [op,label] of Object.entries(acts)){
  const b=el('button',label);b.type='button';f.append(b);b.onclick=async()=>{
   const values=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));
   const body=admin?{code:values.code,enabled:op==='on',...(values.percent&&op==='on'?{percent:Number(values.percent)}:{}),...(values.inviter&&op==='on'?{inviter:values.inviter}:{})}:{...values,qty:Number(values.qty),op};
   try{const d=await api(admin?'/api/admin/codes':'/api/staff/purchase',{token:staffToken,...(admin&&op==='read'?{}:{body})});result.textContent=JSON.stringify(d,null,2);}
   catch(e){result.textContent=e.message;}
  };
 }
}
async function refreshStaff(){
 const d=await api('/api/staff/orders',{token:staffToken});
 staffRole=d.role;
 const items=d.orders;get('staff-orders').replaceChildren();
 msg('staff-result','الدور: '+staffRole);
 for(const x of items)render(get('staff-orders'),x,{fill:true});
 if(!items.length)get('staff-orders').append(el('p','مفيش طلبات ظاهرة للدور ده.'));
 for(const o of get('action-type').options)o.hidden=!allowed[staffRole]?.includes(o.value);
 get('action-type').value=allowed[staffRole]?.[0]??'';fields();
 get('staff-action').hidden=false;
 const notices=await api('/api/staff/notices',{token:staffToken});
 get('staff-notices').replaceChildren(...notices.notices.map(n=>el('p','تنبيه تيليجرام تجريبي: '+n.order_id+' • '+explain(n.kind))));
 if(staffRole==='cashier'){if(!get('staff-tools').childNodes.length)opsForm();await refreshMoney();}
}
setInterval(()=>{if(!document.hidden)refreshMoney()},5000);
submit(get('staff-login'),async()=>{
  staffToken=get('staff-token').value.trim();
  clearStaff();
  try{await api('/api/admin/codes',{token:staffToken});staffRole='admin';opsForm(true);await badrPanel();msg('staff-result','الدور: مدير الأكواد');}
  catch{await refreshStaff();}
},'staff-result');
function renderBag(spec){
 const c=get('bag-items');c.replaceChildren();
 for(let i=0;i<spec.length;i++){
   const l=spec[i], item=el('article');item.dataset.unit=l.unit;
   const kind=el('select');kind.id='bag-sku-'+i;
   const options=!l.sku.startsWith('tomato-')?[l.sku]:['tomato-firm','tomato-soft'];
   for(const sku of options){const option=el('option',skuLabel(sku));option.value=sku;kind.append(option)}kind.value=l.sku;
   const kindLabel=el('label','الفرز الفعلي');kindLabel.htmlFor=kind.id;
   const v=el('input');v.type='number';v.min='1';v.step='1';v.id='bag-qty-'+i;
   const lq=el('label','المقاس الفعلي ('+(l.unit==='g'?'جم':'قطعة')+')');lq.htmlFor=v.id;
   item.append(el('p','المطلوب: '+skuLabel(l.sku)+'، '+l.qty+' '+(l.unit==='g'?'جم':'قطعة')),kindLabel,kind,lq,v);c.append(item);
 }
}
function fields(){
  const a=get('action-type').value;
  get('field-version').hidden=a!=='prepare';
  get('field-lines').hidden=a!=='revise';
  get('field-bag').hidden=a!=='prepare';
  get('field-amount').hidden=!['deliver_cash','cash_handover','transfer_verified','refund_verified','tip_verify'].includes(a);
  get('field-reference').hidden=!['transfer_pending','transfer_verified','refund_verified','tip_verify'].includes(a);
  get('field-original').hidden=a!=='refund_verified';
  get('field-extra').hidden=!['dispatch','transfer_verified'].includes(a);
  get('action-extra').replaceChildren(...(a==='dispatch'?[['rider','الطيار ١'],['rider2','الطيار ٢']]:[['instapay','انستاباي'],['vodafone','فودافون كاش']]).map(([value,label])=>{const o=el('option',label);o.value=value;return o;}));
}
get('action-type').addEventListener('change',fields);
fields();
submit(get('staff-action'),async()=>{
  const type=get('action-type').value;const body={type,order_id:get('staff-order-id').value.trim()};
  if(!get('field-lines').hidden){
    const lines=JSON.parse(get('action-lines').value);if(!Array.isArray(lines))throw Error('اكتب قائمة فعليّة للأصناف.');
    body.items=lines;
  }
  if(!get('field-version').hidden){
    body.version=Number(get('action-version').value);
    if(!prepSpec.length)throw Error('اختار الطلب وعرضه المقبول من القائمة الأول.');
    body.bag=prepSpec.map((l,i)=>({sku:get('bag-sku-'+i).value,qty:Number(get('bag-qty-'+i).value),unit:l.unit})).sort((a,b)=>a.sku.localeCompare(b.sku));
    if(body.bag.some(x=>!Number.isInteger(x.qty)||x.qty<=0))throw Error('اكتب الوزن الفعلي لكل صنف.');
  }
  if(!get('field-amount').hidden)body.amount=Number(get('action-amount').value);
  if(!get('field-reference').hidden)body.reference=get('action-reference').value.trim();
  if(type==='dispatch')body.rider=get('action-extra').value;
  if(type==='transfer_verified')body.method=get('action-extra').value;
  if(!get('field-original').hidden)body.original_reference=get('action-original').value.trim();
  const d=await api('/api/staff/action',{body,token:staffToken});await refreshStaff();msg('staff-result',explain(d.outcome?.code??d.result?.code??d.code));
},'staff-result');

async function badrPanel(){
 const token=staffToken,edit=staffRole==='admin',host=get('badr');
 const data=await api('/api/badr',{token});
 if(token!==staffToken||!['admin','cashier'].includes(staffRole))return;
 const form=el('form'),grid=el('div',undefined,'grid'),note=el('p');
 form.append(el('h3','بدر • بيانات اختبار فقط'),el('p','الأسعار بالجنيه للكيلو. الوارد هو إجمالي الجرامات من بداية التجربة، شامل المباع والهالك.'),grid);
 function field(box,obj,k,label,scale=100){
  if(!edit){box.append(el('p',label+' • '+(scale===100?money(obj[k]):obj[k])));return}
  const l=el('label',label),v=el('input');
  Object.assign(v,{type:'number',required:true,step:String(1/scale),min:'0',value:obj[k]/scale,id:'badr-'+(obj.sku||'zone')+'-'+k});
  v.oninput=()=>obj[k]=Math.round(v.valueAsNumber*scale);l.htmlFor=v.id;box.append(l,v);
 }
 for(const i of data.items){
  const card=el('article');grid.append(card);card.append(el('h4',i.label));
  field(card,i,'buy','شراء');field(card,i,'sell','بيع');field(card,i,'received','إجمالي الوارد (جم)',1);
  card.append(el('p','متاح '+i.available+' جم • محجوز '+i.held+' • مباع '+i.sold+' • هالك '+i.wasted));
 }
 field(form,data,'charge','التوصيل على العميل');field(form,data,'cost','تكلفة الرحلة على تومو');
 if(edit){
  const save=el('button','حفظ بيانات التجربة','primary');save.type='submit';form.append(save,note);
  form.onsubmit=async e=>{
   e.preventDefault();save.disabled=true;
   const {revision,items,charge,cost}=data;
   try{await api('/api/badr',{token,body:{revision,items,charge,cost}});if(token===staffToken){await badrPanel();msg('staff-result','اتحفظت نسخة الكتالوج '+(revision+1))}}
   catch(err){note.textContent=err.message;save.disabled=false}
  };
 }
 form.append(el('h4','المسلّم من بداية التجربة'),el('p','المتبقي بعد البضاعة والرحلة فقط، قبل التغليف والهالك وباقي المصروفات. التحصيل منفصل.'));
 for(const x of data.sales)form.append(el('p',x.id+' • بيع '+money(x.total)+' • بضاعة '+money(x.goods)+' • رحلة '+money(x.trip)+' • متبقي '+money(x.contribution)));
 host.replaceChildren(form);
}

const marketNote=el('p');
get('cart').before(marketNote);
async function displayPrices(){
 try{
  const data=await api('/api/store');
  marketNote.textContent='أسعار تجريبية • الحد الأدنى للأصناف ٢٠٠ ج • خدمة ١٫٥٪ قبل الخصم • توصيل '+money(data.charge);
  for(const i of data.items){
   const wrap=weights.get(i.sku).parentElement;
   let info=wrap.querySelector('small');
   if(!info){info=el('small');wrap.append(info)}
   info.textContent=money(i.sell)+' / كجم • '+(i.available>0?'متاح '+i.available+' جم':'نفد');
  }
 }catch{marketNote.textContent='تعذّر تحديث الأسعار. راجع العرض النهائي قبل الموافقة.'}
}
displayPrices();
