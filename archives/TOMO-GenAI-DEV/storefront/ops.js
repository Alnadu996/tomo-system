function opsView(tab){
 const all=state.orders.filter(o=>o.ops),book=state.finance||{journal:[],lots:[]},entries=book.journal
 const balance=(k,arr=entries)=>arr.reduce((n,e)=>n+e.lines.reduce((v,[a,b])=>a===k?v+b:v,0),0)
 const done=all.filter(o=>o.status===3),profit=done.reduce((n,o)=>n+o.ops.net,0)-balance('waste')
 const stats=(label,n)=>'<div class=line><span>'+label+'</span><b>'+fmt(n)+'</b></div>'
 const card=(title,body)=>'<section class="box work"><h3>'+title+'</h3>'+body+'</section>'
 if(tab==='accounts'){
  return '<section class="welcome"><small>صافي الربح التجريبي بعد الهالك</small><h2>'+fmt(profit)+'</h2>'+done.length+' طلب مسلّم • قبل سداد المستحقات</section>'+
  card('نتيجة التشغيل',stats('مبيعات بعد الخصم مع الخدمة والتوصيل',-balance('sales'))+stats('تكلفة الأصناف',balance('cogs'))+stats('التغليف',balance('pack'))+stats('أجرة التوصيل',balance('rider'))+stats('مصاريف أخرى',balance('overhead'))+stats('الهالك',balance('waste'))+'<p>الربح على أساس التسليم. الشكر خارج الإيراد والتكاليف افتراضية. الطلبات القديمة خارج الدفتر.</p>')+
  card('فين الفلوس؟',stats('الصندوق',balance('drawer'))+stats('تحويلات مؤكدة',balance('bank'))+stats('لم يُحصّل بعد',balance('due'))+['أحمد','عمر'].map(r=>stats('عهدة '+r,balance('courierCash',entries.filter(e=>e.details.rider===r)))).join('')+stats('شكر مستحق للطيارين',-balance('tipsDue'))+stats('منه شكر منفصل تجريبي',balance('extraDemo'))+stats('تكاليف تشغيل مستحقة',-balance('payable'))+stats('قيمة المخزون',balance('stock'))+stats('رصيد افتتاحي ومشتريات آجلة',-balance('supplier')))+
  done.map(o=>card('طلب #'+o.id+' · '+o.ops.rider,stats('الإجمالي',o.price.total)+stats('شكر ضمن الفاتورة',o.price.gratuity||0)+stats('التكلفة والتشغيل',o.ops.cost+o.ops.pack+o.ops.freight+o.ops.overhead)+stats('ربح الطلب',o.ops.net)+opsStatus(o))).join('')+
  card('حركة الدفتر',entries.slice().reverse().filter(e=>!e.ref.startsWith('open:')).map(e=>'<div class=line><span>'+({purchase:'شراء',invoice:'تسليم',cash:'عهدة',transfer:'تحويل',deposit:'توريد',waste:'هالك',extra:'شكر'}[e.kind])+' '+(e.order?'#'+e.order:by(e.details.sku).name)+'</span><bdi>'+esc(e.details.proof||e.at.slice(0,10))+'</bdi></div>').join('')||'لسه مفيش حركة')
 }
 if(tab==='stock')return card('حركة مخزون','<p>الأوزان بالجرام، والتكلفة لإجمالي الدفعة. بنصرف الأقدم الأول. الرصيد الافتتاحي بتكلفة تجريبية.</p>'+opsForm('stock',0,'تسجيل الحركة','<label>الصنف<select name=sku>'+list.map(i=>'<option value="'+i.sku+'">'+i.name+'</option>').join('')+'</select></label><label>الحركة<select name=mode onchange="this.form.elements.amount.disabled=this.value===\'waste\'"><option value=buy>شراء آجل</option><option value=waste>هالك</option></select></label>'+numField('qty','الوزن بالجرام','',true)+numField('amount','تكلفة الشراء بالجنيه','')+proofField))+
 card('المتاح للبيع',list.map(i=>{const reserved=all.filter(o=>o.status<3).reduce((n,o)=>n+Math.max(o.items[i.sku]||0,o.ops.pending?.items[i.sku]||0),0);return '<div class=line><span>'+i.name+'</span><b>'+wt(i.available)+'</b></div><small>محجوز '+wt(reserved)+' · فعلي '+wt(i.available+reserved)+'</small>'}).join(''))
 const rows=all.filter(o=>tab==='prep'?o.status===1:tab==='pilot'?o.status>=2&&(!o.paid||o.method==='cod'&&!o.ops.deposit):true)
 return (tab==='cash'?card('تسوية الشيفت',stats('في الصندوق',balance('drawer'))+stats('عهدة مفتوحة',balance('courierCash'))+stats('تحويلات',balance('bank'))):'')+
 (rows.map(o=>card('طلب #'+o.id+' · '+fmt(o.price.total),opsStatus(o)+deliveryLine(o)+'<p>'+methods[o.method]+' · '+esc(o.addr.text)+'</p><p>'+ingredients(o)+'</p>'+opsNext(o,tab))).join('')||card('مفيش طلبات هنا دلوقتي',opsLink('orders','شوف كل الطلبات')+action('جرّب شروة البيت',"go('sale/1')",'alt')))
}
const opsLink=(tab,name)=>action(name,"go('admin/"+tab+"')",'alt')
const proofField='<label>مرجع فريد للتجربة<input name=ref minlength=3 maxlength=35 required placeholder="TEST-101"></label>'
function numField(key,label,v,g=false){return '<label>'+label+'<input required type=number inputmode=decimal name="'+key+'" min=0 max="'+(g?50000:100000)+'" step="'+(g?1:0.01)+'" value="'+v+'"></label>'}
function opsForm(a,id,title,body='',version=0){return '<form class=opform onsubmit="event.preventDefault();opSend(this,\''+a+'\','+id+','+version+')">'+body+'<button class=main>'+title+'</button></form>'}
async function opSend(f,a,id,version){
 const data=Object.fromEntries(new FormData(f)),m={action:data.mode||a,id,version}
 if(a==='weigh')m.items=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,Number(v)]))
 else for(const [k,v] of Object.entries(data))if(k!=='mode')m[k]=['amount','pack','freight','overhead'].includes(k)?Math.round(100*Number(v)):k==='qty'?Number(v):v
 if(await writeDemo(m))tell('اتسجّلت الحركة'+(id?' · طلب #'+id:''))
}
function opsStatus(o){
 const x=o.ops
 const stage=x.deposit?'تم توريد العهدة بالكامل':o.paid?o.method==='cod'?'عهدة عند الطيّار':'تحويل مؤكّد':x.claim?'راجع إيصال الكاش':x.pending?'مستني موافقة العميل':o.status===1&&x.ready?'جاهز للخروج':statusNames[o.status]
 return '<div class="opstate">'+(o.chat?'دردشة تومو · ':'')+stage+(x.rider?' · '+x.rider:'')+'</div>'
}
function reviewWeight(o){
 const q=o.ops?.pending
 if(!q)return ''
 return '<section class="box work"><h3>راجع الوزن قبل ما نخرج</h3>'+Object.entries(q.items).filter(([k,g])=>o.items[k]!==g).map(([k,g])=>'<p>'+by(k).name+' من '+wt(o.items[k])+' إلى '+wt(g)+'</p>').join('')+'الإجمالي السابق '+fmt(o.price.total)+invoice(q.price)+[true,false].map(b=>action(b?'موافق على الوزن والإجمالي الجديد':'رجّع للتجهيز','writeDemo({action:\'review\',id:'+o.id+',version:'+o.ops.version+',accept:'+b+'})',b?'main':'alt')).join('')+'</section>'
}
function opsNext(o,t){
 const x=o.ops,id=o.id,total=o.price.total,cash=o.method==='cod',amt=numField('amount','المبلغ المستلم بالجنيه','')
 if(o.status===0)return opsForm('begin',id,'ابدأ التجهيز')
 if(o.status===1){
  if(x.pending)return action('مراجعة الوزن كعميل',"go('track/"+id+"')")
  if(t!=='prep')return opsLink('prep',x.ready?'تعيين الطيّار':'افتح شاشة التجهيز')
  if(!x.ready)return (x.rejected?'<p>العميل طلب مراجعة الوزن.</p>':'')+opsForm('weigh',id,'اعتماد الوزن',Object.entries(o.items).map(([k,g])=>numField(k,by(k).name+' · جم',g,true)).join('')+'<small>أي تغيير يحتاج موافقة العميل. الخصم يقل بنفس نسبة النقص ومش بيزيد.</small>')
  return opsForm('dispatch',id,'سلّم للطيّار','<label>الطيّار<select name=rider><option>أحمد</option><option>عمر</option></select></label>'+numField('pack','تغليف بالجنيه',5)+numField('freight','أجرة الطيّار',20)+numField('overhead','نصيب الطلب من باقي المصاريف',3))
 }
 if(o.status===2)return t==='pilot'?opsForm('deliver',id,'تم التسليم'):opsLink('pilot','افتح واجهة الطيّار')
 if(!o.paid&&cash&&!x.claim)return t==='pilot'?opsForm('claim',id,'إرسال إيصال الكاش للكاشير',amt+proofField):opsLink('pilot','تسجيل إيصال الطيّار')
 if(t==='pilot')return opsLink('cash','افتح الكاشير للمراجعة')
 if(!o.paid)return opsForm('collect',id,cash?'تأكيد العهدة':'تحقّقت من التحويل',amt+(cash?'<p>إيصال '+esc(x.claim)+'</p><input type=hidden name=ref value="'+esc(x.claim)+'">':proofField))
 return '<p>تم التحصيل · '+esc(o.ref)+' · شكر الطيّار '+fmt(o.tip)+'</p>'+(cash&&!x.deposit?opsForm('settle',id,'تأكيد دخول الكاش للصندوق',amt+proofField):'<p>'+esc(x.deposit||'تم تسجيل التحويل')+'</p>'+opsLink('accounts','عرض الحسابات'))
}
