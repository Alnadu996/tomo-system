const $=k=>document.getElementById(k),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const labels={cash:['الكاشير','راجع التحصيل والتوريد وسجّل طلبات الفرع'],manager:['لوحة التحكم','تابع المبيعات والتكاليف والعهدة من مكان واحد'],prep:['تجهيز الطلبات','راجع كل وزن قبل تسليم الشنطة للطيار'],rider:['مشاوير '+(profile==='other'?'عمر':'أحمد'),'طلباتك المسندة والعهدة المتبقية عليك'],stock:['المخزون','المتاح للبيع بالجرام بعد الحجز']}
const names={'tomato-firm':'طماطم جامدة','tomato-soft':'طماطم طرية',potato:'بطاطس',carrot:'جزر',orange:'برتقال',banana:'موز',onion:'بصل',zucchini:'كوسة',cucumber:'خيار'}
const color=['#e24e2a','#bc3922','#c79733','#ff7123','#eaba25','#f7833a','#9a5467','#689235','#258543']
const product=k=>'<i class=dot style="--c:'+color[Object.keys(names).indexOf(k)]+'"></i>'+names[k]
const prices={cod:'كاش',instapay:'إنستاباي',vodafone:'فودافون كاش'}
const fmt=n=>(n/100).toFixed(2),money=n=>fmt(n)+' ج',grams=n=>Number((n/1000).toFixed(3))+' كجم'
const line=(x,y)=>'<div class=line><span>'+x+'</span><b>'+y+'</b></div>'
const btn=(label,op,id=0,cls='')=>'<button class="'+cls+'" onclick="act(\''+op+'\','+id+')">'+label+'</button>'
const grid=(a,b,c)=>[a,b,c].map(([t,x])=>'<article><small>'+t+'</small><b>'+x+'</b></article>').join('')
let rev=0,data,role,tab='',busy=false,timer,action
const note=t=>{$('note').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('note').textContent='',3200)}
async function request(m){
 const res=await fetch('/api/demo?rev='+rev,m?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...m,rev})}:{cache:'no-store'})
 const v=await res.json()
 if(!res.ok)throw Error(v.error||'راجع الاتصال')
 if(v.data&&v.rev>rev){data=v.data;role=v.role;rev=v.rev;draw()}
 $('live').textContent='● متصل الآن'
 return v
}
async function sync(){if(busy||document.hidden)return;busy=true;try{await request()}catch(e){$('live').textContent='انقطع الاتصال';note(e.message)}finally{busy=false}}
function switchTab(t){tab=t;draw()}
function draw(){
 const [title,desc]=labels[role];document.title='تومو | '+title;$('title').textContent=title;$('desc').textContent=desc
 const all=data.orders,open=all.filter(o=>!o.closed),sum=(f,k)=>open.filter(f).reduce((n,o)=>n+k(o),0)
 const entries=data.finance?.journal||[],bal=k=>entries.flatMap(e=>e.lines).reduce((n,[a,b])=>n+(a===k?b:0),0)
 const profit=-['sales','cogs','rider','pack','overhead','waste'].reduce((n,k)=>n+bal(k),0)
 const remaining=open.filter(o=>o.status<3),done=open.filter(o=>o.status===3),fresh=open.filter(o=>!o.status)
 const stats={
 cash:[['عهدة الطيارين',fmt(data.custody)],['تحصيل مطلوب',done.filter(o=>!o.paid).length],['تم التحصيل',open.filter(o=>o.paid).length]],
 prep:[['جديد',fresh.length],['قيد التجهيز',open.filter(o=>o.status===1&&!o.ops.ready).length],['جاهز',open.filter(o=>o.status===1&&o.ops.ready).length]],
 manager:[['صافي المبيعات',fmt(-bal('sales'))],['نتيجة التشغيل',fmt(profit)],['العهدة',fmt(bal('courierCash'))]],
 rider:[['بعهدتك',fmt(sum(o=>o.ops.claim&&!o.ops.settled,o=>o.total))],['في الطريق',remaining.length],['تم التسليم',done.length]],
 stock:[['الأصناف',Object.keys(data.stock||{}).length],['تحت الفحص',open.filter(o=>o.ops.refused||o.returned?.stage==='requested').length],['نفد',Object.values(data.stock||{}).filter(n=>!n).length]]}
 $('stats').innerHTML=grid(...stats[role])
 const options={cash:['كل الطلبات','التحصيل','التوريد','المرتجعات'],prep:['المطلوب','جديد','جاهز'],manager:['كل الطلبات','الحسابات','العروض','المخزون'],rider:['مشاويري','تم التسليم'],stock:['المخزون','المرتجعات']}[role]
 if(!tab)tab=options[0]
 $('tools').innerHTML='<h2>'+ (role==='cash'?'حركة الصندوق':role==='manager'?'نظرة عامة':role==='prep'?'قائمة العمل':role==='stock'?'حركة الأصناف':'رحلاتك')+'</h2>'+(role==='cash'?btn('＋ طلب يدوي','manual'):role==='stock'?btn('تسجيل حركة','movement'):'<small>بدر • تحديث تلقائي</small>')
 $('tabs').innerHTML=options.map(s=>'<button class="'+(s===tab?'active':'')+'" onclick="switchTab(\''+s+'\')">'+s+'</button>').join('')
 let rows=role==='prep'?remaining.filter(o=>o.status<2):role==='rider'?open.filter(o=>!o.paid||o.method==='cod'&&!o.ops.settled):all
 if(tab==='التحصيل')rows=done.filter(o=>!o.paid)
 if(tab==='التوريد')rows=done.filter(o=>o.paid&&o.method==='cod'&&!o.ops.deposit)
 if(tab==='جديد')rows=fresh
 if(tab==='جاهز')rows=remaining.filter(o=>o.ops.ready)
 if(tab==='تم التسليم')rows=done
 if(tab==='المرتجعات')rows=open.filter(o=>o.returned||o.ops.refused)
 let html=rows.map(card).join('')
 if(tab==='المخزون')html='<section><h3>متاح للبيع</h3>'+Object.entries(data.stock).map(([k,g])=>line(product(k),grams(g))).join('')+'</section>'
 if(tab==='الحسابات')html='<section><h3>التسوية بالجنيه</h3>'+[['الدرج','drawer'],['التحويلات','bank'],['عهدة الطيارين','courierCash'],['متبقي التحصيل','due'],['شكر الطيارين','tipsDue',-1],['مستحق للعملاء','refundDue',-1]].map(([n,k,s=1])=>line(n,money(s*bal(k)))).join('')+'</section><section><h3>نتيجة التشغيل</h3>'+[['المبيعات بعد المرتجع','sales',-1],['تكلفة الأصناف','cogs'],['التغليف','pack'],['التوصيل','rider'],['مصروفات أخرى','overhead'],['الهالك','waste']].map(([n,k,s=1])=>line(n,money(s*bal(k)))).join('')+line('المساهمة بعد التكاليف المسجلة',money(profit))+'<small>الشكر خارج الإيراد. التكاليف تجريبية.</small></section>'
 if(tab==='العروض')html=!data.offers.length?'<section>تجربة بدر بالسعر العادي. العروض متوقفة.</section>':data.offers.map(o=>'<section><h3>'+esc(o.title)+'</h3><p>'+o.used+' من '+o.limit+' استخدام</p>'+btn(o.enabled?'إيقاف العرض':'تشغيل العرض','offer',o.id)+'</section>').join('')
 $('cards').innerHTML=html||'<section class=empty><h3>مفيش طلبات هنا دلوقتي</h3><small>أي تحديث هيظهر هنا تلقائيًا</small></section>'
}
function card(o){
 const x=o.ops,id=o.id,cash=o.method==='cod',r=o.returned
 const stage=o.closed||(x.requestedAt&&!x.deposit&&!x.settled?'طلب توريد':x.rider&&o.status===1?'بانتظار الطيار':null)||(x.refused?'مرفوض عند الباب':x.pending?'بانتظار موافقة العميل':x.deposit||x.settled?'تم التوريد':o.paid?cash?'بانتظار التوريد':'مدفوع':o.status===3?x.claim?'مراجعة الإيصال':'بانتظار التحصيل':o.status===2?'في الطريق':x.ready?'جاهز للتوصيل':o.status===1?'قيد التجهيز':'طلب جديد')
 let html='<section><div class=row><span class=badge>طلب #'+id+'</span><span class="tag '+(x.pending||o.status===3&&!o.paid?'pending':'')+'">'+esc(stage)+'</span></div><small>'+({wa:'واتساب تجريبي',pos:'طلب الفرع',site:'المتجر'}[o.channel]||'تومو')+(o.method?' • '+prices[o.method]:'')+(x.rider?' • '+esc(x.rider):'')+'</small>'
 if(o.addr)html+='<h3>'+esc(o.addr.name)+'</h3>'+esc(o.addr.text)+'<p>'+o.notes.map(i=>['اتصل لما توصل','سيبه عند الباب','من غير جرس'][i]).join(' • ')+'</p>'
 html+='<div class=items>'+Object.entries(o.items||{}).map(([k,g])=>line(product(k),grams(g))).join('')+'</div>'
 if(o.price&&role==='cash')html+='<details><summary>تفاصيل الفاتورة</summary>'+[['الأصناف','sub'],['الخصم','off'],['الخدمة','fee'],['التوصيل','delivery'],['شكر الطيار','gratuity']].map(([n,k])=>line(n,money(o.price[k]||0))).join('')+'</details>'
 if(o.price||o.total)html+=line('إجمالي الفاتورة','<span class=big>'+money(o.price?.total||o.total)+'</span>')
 if(x.alert)html+=line('تنبيه',esc(x.alert))
 if(x.arrivedAt)html+=line('وصول الطيار','تم')
 if(x.claim&&role==='cash')html+=line('مرجع التحصيل',esc(x.claim))
 if(x.deposit)html+=line('مرجع التوريد',esc(x.deposit))
 if(r)html+='<p>مرتجع • '+money(r.amount)+' • '+({requested:'للفحص',due:'رد مستحق',refunded:'تم الرد',denied:'مرفوض'})[r.stage]+'</p>'
 let a='',b=(n,k,c)=>a+=btn(n,k,id,c)
 if(!o.closed){
 if(role==='prep'&&!o.status)b('ابدأ التجهيز','begin')
 if(role==='prep'&&o.status===1&&!x.pending&&!x.rider)b(x.ready?'تسليم للطيار':'راجع الأوزان',x.ready?'dispatch':'weigh')
 if(role==='cash'){
 if(x.pending)b('اعتماد التعديل مع عميل الفرع','review')
 if(o.status<2)b('إلغاء الطلب','cancel','danger')
 if(o.status===3&&!o.paid&&(!cash||x.claim))b(cash?'اعتماد التحصيل':'مطابقة التحويل','collect')
 if(o.paid&&cash&&x.requestedAt&&!x.deposit)b('استلام العهدة','settle')
 if(r?.stage==='due')b('رد المبلغ','refund')
 }
 if(role==='rider'&&o.status===1)b('استلام الطلب','pickup')
 if(role==='rider'&&o.paid&&cash&&!x.requestedAt&&!x.settled)b('طلب توريد','handover')
 if(role==='rider'&&!x.refused&&o.status===2){b('تم التسليم','deliver');b('رفض الاستلام','refuse','danger')}
 if(role==='rider'&&o.status===3&&cash&&!x.claim)b('سجّل الكاش','claim')
 if(role==='stock'&&x.refused)b('فحص الراجع','receive')
 if(role==='stock'&&r?.stage==='requested')b('فحص المرتجع','inspect')
 if(role==='manager'&&r?.stage==='requested')b('رفض المرتجع','deny','danger')
 }
 return html+'<div class=go>'+a+'</div></section>'
}
function act(a,id){
 const o=data.orders.find(t=>t.id===id),fields=$('fields'),submit=$('submitter')
 const text=(n,label,v='')=>'<label>'+label+'<input name="'+n+'" required value="'+esc(v)+'" maxlength=60></label>'
 const num=(n,label,v='',step='.01')=>'<label>'+label+'<input name="'+n+'" required value="'+v+'" type=number inputmode=decimal min=0 step="'+step+'"></label>'
 const select=(n,t,opts)=>'<label>'+t+'<select name="'+n+'">'+Object.entries(opts).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'
 const titles={pickup:'استلام الطلب',handover:'طلب توريد',manual:'طلب يدوي',movement:'حركة المخزون',offer:'تغيير حالة العرض',begin:'ابدأ التجهيز',weigh:'الأوزان بالجرام',dispatch:'تسليم الشنطة',cancel:'إلغاء الطلب',collect:'تأكيد التحصيل',settle:'استلام العهدة',refund:'رد المبلغ',deliver:'تأكيد التسليم',refuse:'رفض عند الباب',claim:'تحصيل الكاش',inspect:'فحص المرتجع',receive:'فحص الشنطة',deny:'رفض المرتجع',review:'اعتماد الوزن الجديد'}
 $('heading').textContent=titles[a]+(id?' #'+id:'');$('fail').textContent='';submit.textContent='تأكيد'
 let h='',payload={id,action:a}
 if(a==='manual'){
 h=text('address','عنوان توصيل تجريبي','مدينة بدر الحي الأول عمارة 12')+select('method','الدفع',prices)+'<small>الكميات بالجرام • الحد الأدنى ٢٠٠ ج</small>'+Object.entries(names).map(([k,n])=>num(k,n,0,1)).join('')
 submit.textContent='مراجعة الحساب'
 }
 if(a==='movement')h=select('mode','الحركة',{buy:'شراء',waste:'هالك'})+select('sku','الصنف',names)+num('qty','الجرامات','',1)+num('amount','تكلفة الشراء بالجنيه، صفر للهالك',0)+text('ref','المرجع')
 if(a==='weigh')h=Object.entries(o.items).map(([k,g])=>num(k,names[k],g,1)).join('')
 if(a==='dispatch')h=select('rider','اسم الطيار',{'أحمد':'أحمد','عمر':'عمر'})+num('pack','التغليف بالجنيه',5)+num('freight','أجر التوصيل',20)+num('overhead','مصروفات أخرى',3)
 if(['refuse','cancel','deny'].includes(a))h=text('reason','سبب الإجراء')
 if(['inspect','receive'].includes(a))h=select('fit','حالة البضاعة',{bad:'تالفة',ok:'صالحة للبيع'})
 if(['collect','settle','claim','refund'].includes(a)){
 h='<p>المطلوب '+money(a==='refund'?o.returned.amount:o.price?.total||o.total)+'</p>'+text('ref','مرجع العملية',a==='collect'?o.ops.claim||'':'')+num('amount','المبلغ الفعلي بالجنيه')+(a==='collect'&&o.method!=='cod'?'<label><input style="width:auto" name=verified required type=checkbox> راجعت الحركة في الحساب التجريبي</label>':'')
 }
 if(a==='offer'){const x=data.offers.find(f=>f.id===id);payload={action:'offer',offer:{...x,enabled:!x.enabled}};h=esc(x.title)}
 if(a==='review'){payload.version=o.ops.version;payload.accept=true;h=money(o.ops.pending.price.total)}
 fields.innerHTML=h
 $('form').onsubmit=async e=>{
 e.preventDefault();submit.disabled=true
 try{
 const v=Object.fromEntries(new FormData(e.target))
 if(a==='manual'&&!payload.price){
 payload={action:'place',key:crypto.randomUUID(),method:v.method,items:Object.fromEntries(Object.keys(names).filter(k=>+v[k]>0).map(k=>[k,+v[k]])),addr:{name:'عميل الفرع',text:v.address}}
 const result=await request({...payload,action:'quote'})
 payload.price=result.quote
 fields.innerHTML=Object.entries(payload.items).map(([k,g])=>line(names[k],grams(g))).join('')+line('الأصناف',money(payload.price.sub))+line('الخصم',money(payload.price.off))+line('الرسوم والتوصيل',money(payload.price.fee+payload.price.delivery))+line('الإجمالي',money(payload.price.total))
 submit.textContent='إنشاء الطلب';return
 }
 if(a==='weigh')payload.items=Object.fromEntries(Object.entries(v).map(([k,g])=>[k,+g]))
 else if(a!=='manual'){
 if(a==='movement')payload={action:v.mode}
 for(const [k,value] of Object.entries(v))if(k!=='mode')payload[k]=['amount','pack','freight','overhead'].includes(k)?Math.round(100*Number(value)):k==='fit'?value==='ok':k==='qty'?+value:value
 }
 if(a==='collect')payload.verified=v.verified==='on'
 await request(payload);$('modal').close();note('اتسجّلت الحركة')
 }catch(err){$('fail').textContent=err.message}finally{submit.disabled=false}
 }
 $('modal').showModal()
}
window.addEventListener('fresh',sync);document.addEventListener('visibilitychange',sync);sync();setInterval(sync,1200)
