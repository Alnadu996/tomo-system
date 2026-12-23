const paths={home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',sale:'M3 3h9l10 10-9 9L3 12Z M8 8h.1',cart:'M2 9h20l-3 11H5L2 9Zm4 0 4-6m8 6-4-6M9 13v3m6-3v3',me:'M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',heart:'M12 21C-7 8 6-2 12 7c6-9 19 1 0 14Z',box:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',admin:'M3 21V10h4v11ZM10 21V3h4v18ZM17 21V7h4v14Z',back:'M20 12H3m10-7 7 7-7 7'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const dock=document.querySelector('footer'),pal=dock.querySelector('.pal'),screen=$('screen'),homePage=$('home');
const nav=(k,name,fn)=>`<button data-nav="${k}" onclick="${fn}">${ic(k)}<span>${name}</span></button>`;
dock.insertAdjacentHTML('beforeend',nav('home','الرئيسية',"go('home')")+nav('sale','العروض',"go('sale')")+nav('cart','السلة','cart()')+nav('me','حسابي',"go('me')"));
dock.insertBefore(pal,dock.querySelector('[data-nav=cart]'));pal.onclick=()=>go('chat');pal.setAttribute('aria-label','تومو • تاكل إيه النهارده؟');pal.insertAdjacentHTML('beforeend','<span>تومو</span>');
const logo=document.querySelector('.logo');logo.onclick=()=>go('home');
const current=()=>location.hash.slice(1)||'home';
const loc=()=>state.addresses.find(a=>a.id===state.address);
const link=(to,text,icon,extra='')=>`<button class="linkrow" onclick="go('${to}')">${ic(icon)}${text}<small>${extra}</small>‹</button>`;
const head=(title,back='home')=>`<div class="subhead"><button class=round aria-label="رجوع" onclick="go('${back}')">${ic('back')}</button><h2>${title}</h2></div>`;
const action=(name,fn,cl='main')=>`<button type=button class="${cl}" onclick="${fn}">${name}</button>`;
function go(path){if(sheet.open)sheet.close();if(current()===path){if(path==='home'){group=0;$('find').value=''}render()}else location.hash=path}
const favorite=i=>state.favorites.includes(i.sku);
function heart(i){return `<button class="fav ${favorite(i)?'liked':''}" aria-pressed="${favorite(i)}" aria-label="مفضلة ${i.name}" onclick="like('${i.sku}')">${ic('heart')}</button>`}
function like(k){state.favorites=favorite(by(k))?state.favorites.filter(x=>x!==k):[...state.favorites,k];refresh();tell(favorite(by(k))?'حفظتها في المفضلة':'اتشالت من المفضلة')}
const promoName=o=>o.fixed?'بسعر '+fmt(o.fixed):'خصم '+o.pct+'٪';
const ingredients=o=>pairs(o).map(([k,g])=>wt(g)+' '+by(k).name).join('، ');
const visibleProducts=i=>live().filter(o=>o.where!=='صفحة العروض'&&o.type!==5&&o.items[i.sku]);
function productCard(i){
 const deal=visibleProducts(i).sort((a,b)=>pairs(a).length-pairs(b).length)[0];
 const direct=deal&&pairs(deal).length===1&&deal.items[i.sku]===1000;
 const tag=deal?(pairs(deal).length>1?'ضمن شروة':direct?promoName(deal):promoName(deal)+' لـ '+wt(deal.items[i.sku])):'';
 return `<article><div class=photo><button class=productImage onclick="go('item/${i.sku}')" aria-label="تفاصيل ${i.name}">${pic(i)}</button>${heart(i)}${tag?'<span class=ribbon>'+tag+'</span>':''}${bag[i.sku]||!i.available?'':action('+',"adjust('"+i.sku+"',"+Math.min(1000,i.available)+")",'add').replace('<button','<button aria-label="ضيف '+i.name+'"')}</div><div class=info><button onclick="go('item/${i.sku}')">${i.name}</button><span class=tag>${uses[i.sku]}</span><b>${direct?'<del>'+fmt(i.sell)+'</del> '+fmt(i.sell-discount(deal,i.sell)):fmt(i.sell)} <small>/ كيلو</small></b>${bag[i.sku]?counter(i):i.available?'':' • نفد'}</div></article>`
}
function detail(i){
 return head(i.name)+`<div class=detail><div class=photo>${pic(i)}${heart(i)}</div><div><h2>${i.name}</h2>${uses[i.sku]}<p>${fmt(i.sell)} للكيلو • المتاح ${wt(i.available)}</p><div class=chips>${[250,500,1000,2000].filter(g=>g<=i.available).map(g=>action(wt(g),"adjust('"+i.sku+"',"+g+",true)",bag[i.sku]===g?'pick':'')).join('')}</div>${bag[i.sku]?counter(i)+action('شوف السلة بالتوصيل • '+fmt(price().total),'cart()'):i.available?action('ضيف للسلة',"adjust('"+i.sku+"',"+Math.min(i.available,1000)+")"):'نفد مؤقتًا'}${visibleProducts(i).map(o=>offerTile(o)).join('')}</div></div>`
}
let category=-1,slide=0;
function offerTile(o,banner=false){
 const base=value(o.items),save=discount(o,base),sku=pairs(o)[0]?.[0]||'orange';
 const multi=pairs(o).length>1;
 return `<section class="ticket ${banner?'banner':''}"><div><small>${types[o.type]} • ${promoName(o)}</small><h3>${esc(o.title)}</h3>${banner?'':'<p>'+ (ingredients(o)||'على أول شروة في المعاينة')+'</p><small>لحد '+o.end+' بتوقيت القاهرة • باقي '+(o.limit-o.used)+'</small>'}${base?'<div><del>'+fmt(base)+'</del> <strong>'+fmt(base-save)+'</strong><small class=beforeFees>قبل الخدمة والتوصيل</small></div>':''}${action(o.type===5?'ابدأ شروتك':banner?'شوف العرض':multi?'ضيف الشروة':'ضيف للسلة',o.type===5?"go('home')":banner?"go('sale/"+o.id+"')":"take("+o.id+")",'take')}</div><div class="previewPic ${multi?'multi':''}">${(multi?pairs(o).slice(0,3).map(([k])=>by(k)):[by(sku)]).map(pic).join('')}</div></section>`
}
function take(id){
 const o=live().find(x=>x.id===id);if(!o)return tell('العرض خلص');
 if(pairs(o).some(([k,g])=>Math.max(g,bag[k]||0)>by(k).available))return tell('الكمية مش متاحة');
 for(const [k,g] of pairs(o))bag[k]=Math.max(g,bag[k]||0);
 draw();cart()
}
function banners(){
 const arr=live().filter(o=>o.where==='كل الأماكن');slide=slide%Math.max(1,arr.length);
 $('heroDeals').innerHTML=arr.length?offerTile(arr[slide],true)+(arr.length>1?'<div class=dots>'+arr.map((_,j)=>'<button aria-label="عرض '+(j+1)+'" class="'+(j===slide?'now':'')+'" onclick="slide='+j+';banners()"></button>').join('')+'</div>':''):''
}
setInterval(()=>{if(!document.hidden&&!sheet.open&&current()==='home'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!$('heroDeals').matches(':hover,:focus-within')){slide++;banners()}},7500);
function deals(id){
 const arr=live().filter(o=>id?o.id===+id:category===-1||o.type===category);
 return head(id?'تفاصيل العرض':'عروض تومو',id?'sale':'home')+`<p class=muted>الحد الأدنى ٢٠٠ ج قبل الخصم. بنكمّل كميات العرض من الموجود في السلة. بنطبّق أكبر خصم مؤهل مرة واحدة لكل طلب.</p>${id?'':'<div class=chips>'+['الكل',...types].map((t,i)=>action(t,'category='+(i-1)+';refresh()',category===i-1?'pick':'')).join('')+'</div>'}<div class=offers>${arr.map(o=>offerTile(o)).join('')||'<p>مفيش عرض متاح هنا دلوقتي.</p>'}</div>`
}
function account(){
 return head('حسابي')+`<div class=welcome><h2>أهلًا ${esc(state.name||'يا جارنا')}!</h2><span>مدينة بدر • حساب تجريبي على الجهاز ده</span><form class=row onsubmit="event.preventDefault();state.name=this.elements.nick.value.trim();refresh();tell('حفظنا الاسم')"><input name=nick aria-label="الاسم" placeholder="اسمك الأول" maxlength=25 required value="${esc(state.name)}"><button>حفظ</button></form></div><div class=box>${link('orders','طلباتي وتتبع الطيار','box',state.orders.length)}${link('addresses','عناويني','pin',esc(loc()?.name||''))}${link('favorites','المفضلة','heart',state.favorites.length)}${link('refer','ادعُ صديقك','sale','١٠٪')}</div><a href="/desk.html">واتساب والإلغاء والمرتجعات</a><p class=muted>الطلبات مشتركة بين أجهزتك. السلة والمفضلة على جهازك. استخدم بيانات وهمية.</p>`
}
function addresses(){
 return head('عناويني','me')+'<p>استخدم عنوان تجريبي في بدر.</p>'+state.addresses.map(a=>`<div class=box><b>${esc(a.name)}</b><p>${esc(a.text)}</p><div class=chips>${action(a.id===state.address?'العنوان المختار':'اختيار','state.address='+a.id+';refresh()',a.id===state.address?'pick':'')}${action('تعديل','editAddress('+a.id+')','')}${action('حذف','removeAddress('+a.id+')','')}</div></div>`).join('')+'<div id=addressForm>'+action('ضيف عنوان','editAddress()')+'</div>'+action('رجوع للسلة','cart()','alt')
}
function removeAddress(id){state.addresses=state.addresses.filter(a=>a.id!==id);if(!loc())state.address=state.addresses[0]?.id;refresh()}
function editAddress(id){
 const a=state.addresses.find(a=>a.id===id);
 $('addressForm').innerHTML=`<form class=box id=editAddress><label>اسم العنوان<input name=nick required maxlength=25 value="${esc(a?.name||'')}" placeholder="البيت"></label><label>الحي والشارع والعمارة<input name=place required maxlength=130 value="${esc(a?.text||'')}" placeholder="مثال • الحي الأول، عمارة ١٢"></label><button class=main>احفظ واختار العنوان</button></form>`;
 $('editAddress').onsubmit=e=>{e.preventDefault();const f=e.target,b={id:id||Date.now(),name:f.elements.nick.value.trim(),text:f.elements.place.value.trim()};if(!b.name||!b.text)return;if(a)Object.assign(a,b);else state.addresses.push(b);state.address=b.id;refresh();tell('اتحفظ عنوانك التجريبي')};$('editAddress').elements.nick.focus()
}
function refer(){return head('ادعُ صديقك','me')+`<section class=welcome><h2>١٠٪ لصاحبك على أول شروة</h2><p>كود تجريبي للصديق</p><h2>BADR10</h2>${action('انسخ الكود',"navigator.clipboard.writeText('BADR10').then(()=>tell('نسخنا الكود')).catch(()=>tell('الكود BADR10'))",'take')}</section><div class=box>جرّب الكود في السلة قبل أول طلب. استحقاق الداعي بيظهر بعد التسليم والدفع، بدون صرف تلقائي. المحاكاة على نفس الجهاز.</div>${state.orders.filter(o=>o.price.oid===0).map(o=>'<p>طلب '+o.id+' • '+(o.paid&&o.status===3?'مكافأة مستحقة':'في انتظار التسليم والتحصيل')+'</p>').join('')}${action('شوف السلة','cart()')}`}
function orders(admin=false){
 return (admin?'':head('طلباتي','me'))+(state.orders.map(o=>`<section class=box><div class=line><b>طلب #${o.id}</b><small>${o.day}</small></div><p>${o.closed||statusNames[o.status]} • ${o.paid?'مدفوع':'غير محصّل'} • ${fmt(o.price.total)}</p>${admin?manage(o):action('تتبّع وتفاصيل الطلب',"go('track/"+o.id+"')")}</section>`).join('')||'<div class=box>مفيش طلبات لسه.</div>'+action('ابدأ التسوّق',"go('home')"))
}
const order=id=>state.orders.find(o=>o.id===+id);
function deliveryLine(o){
 return o.slot==null?'':'<div class="dispatch">'+windowsDemo[o.slot]+' • موعد تجريبي'+(o.notes.length?'<br>'+o.notes.map(i=>deliveryNotes[i]).join(' · '):'')+'</div>'
}
function follow(id,on){
 state.following={...state.following,[id]:on};persist();if(sheet.open)sheet.close();go('track/'+id);refresh()
}
function track(id){
 const o=order(id);if(!o)return orders();if(o.closed||o.ops?.refused)return head('طلب #'+o.id,'orders')+'<section class=box>'+esc(o.closed||'في انتظار رجوع الشنطة')+'</section>';
 return head('طلب #'+o.id,'orders')+`<div class="riderHero stage${o.status}"><div class=actor>${tomoActor.face}</div><div><small>تومو معاك • ${fmt(o.price.total)}</small><h2>${['طلبك وصلني!','بنجهّز شروتك','الطيّار في الطريق','بالهنا والشفا!'][o.status]}</h2></div></div>
 ${reviewWeight(o)}${o.paid?'':`<button class=updates onclick="follow(${o.id},${!state.following?.[id]})">${state.following?.[id]?'✓ تنبيهات المتجر شغّالة · إيقاف':'فعّل تنبيهات الطلب داخل المتجر'}</button>`}
 <section class=box>${deliveryLine(o)}<div class=steps>${statusNames.map((n,i)=>'<div class="'+(i<=o.status?'done':'')+'">'+(i<=o.status?'✓ ':'')+n+'</div>').join('')}</div>${o.status===2?'الطيّار في الطريق • مفيش تتبّع GPS حقيقي':''}<p>${esc(o.addr.name)} • ${esc(o.addr.text)}</p>${methods[o.method]} • ${o.paid?'مدفوع':o.method==='cod'?'الكاش لسه ما اتحصّلش':'بانتظار مراجعة الكاشير'}</section>
 <div class=box>${Object.entries(o.items).map(([k,g])=>'<div class=line>'+by(k).name+'<b>'+wt(g)+'</b></div>').join('')}</div>${invoice(o.price)}
 <div class=box><b>اشكر الطيّار</b>${o.price.gratuity?'<p>'+fmt(o.price.gratuity)+' ضمن الفاتورة • '+(o.paid?'اتسجّل للطيّار بعد التحصيل':'هيتسجّل للطيّار بعد التسليم والتحصيل')+'</p>':o.tip?'<p>سجّلنا شكر بقيمة '+fmt(o.tip)+' منفصل عن الفاتورة. مفيش تحويل حقيقي.</p>':o.paid&&o.status===3?'<p>اختياري ومنفصل عن الفاتورة. اختار مبلغ للتجربة مرة واحدة.</p><div class=chips>'+[5,10].map(n=>action(n+' جنيه','tip('+o.id+','+n+')','')).join('')+'</div>':(o.status===3?'<p>اتسلّم طلبك، الشكر هيتفتح بعد تأكيد التحصيل.</p>':'<p>متاح بعد التسليم والتحصيل.</p>')}</div>${action('كرّر الشروة','repeatOrder('+o.id+')')}<a href="/desk.html">واتساب والإلغاء والمرتجعات</a>`
}
function tip(id,n){writeDemo({action:"tip",id,amount:n})}
function repeatOrder(id){const items=order(id).items;if(Object.entries(items).some(([k,g])=>g+(bag[k]||0)>by(k).available))return tell('الكمية مش متاحة');for(let [k,g] of Object.entries(items))bag[k]=(bag[k]||0)+g;draw();cart()}
function manage(o){
 if(o.ops)return opsStatus(o)+deliveryLine(o)+'<p>'+methods[o.method]+' · '+ingredients(o)+'</p>'+opsNext(o,'cash')+action('عرض كعميل',"go('track/"+o.id+"')",'alt')

 const b=o.status<3?action(['ابدأ التجهيز','سلّم للطيّار','تم التسليم'][o.status],'advance('+o.id+','+o.status+')'):!o.paid?`<form onsubmit="event.preventDefault();collect(${o.id},this.elements.ref.value)"><label>${o.method==='cod'?'مرجع إيصال نقدي وهمي':'مرجع تحويل وهمي بعد المراجعة اليدوية'}<input data-order="${o.id}" name=ref required maxlength=35 placeholder="TEST-101"></label><button class=main>${o.method==='cod'?'إثبات استلام الكاش':'تحقّقت من التحويل'} • ${fmt(o.price.total)}</button></form>`:`<div class=paid>تم التحصيل مرة واحدة • <bdi>${esc(o.ref||'')}</bdi>${o.price.gratuity?'<br>مستحق الطيّار ضمن التحصيل • '+fmt(o.tip):o.tip?'<br>شكر الطيّار منفصل • '+fmt(o.tip):''}</div>`;
 return `${deliveryLine(o)}${o.price.gratuity&&!o.paid?'<p>شامل شكر الطيّار '+fmt(o.price.gratuity)+' • معلّق للتحصيل</p>':''}<p>${methods[o.method]} • ${esc(o.addr.text)}</p><p>${ingredients(o)}</p>${b}${action('عرض كعميل',"go('track/"+o.id+"')",'alt')}`
}
function advance(id,n){writeDemo({action:"advance",id,from:n})}
function collect(id,raw){writeDemo({action:"collect",id,ref:raw})}
const routes={offers:'العروض'};
function admin(tab='offers'){
 const total=state.orders.filter(o=>o.paid).reduce((a,o)=>a+o.price.total,0);
 return head('لوحة التحكم','me')+`<section class=welcome><small>وضع الإدارة التجريبي • مزامنة بين أجهزتك</small><div class=line><b>${state.orders.length} طلب</b><b>تحصيل ${fmt(total)}</b></div></section><div class=opsnav>${Object.keys(routes).map(k=>action(routes[k],"go('admin/"+k+"')",k===tab?'pick':'')).join('')}</div>`+
 (tab==='orders'?orders(true):tab!=='offers'?opsView(tab):action('＋ عرض جديد',"go('editor')")+state.offers.map(o=>`<section class=box><div class=line><b>${esc(o.title)}</b><em>${reason(o)||'نشط'}</em></div><p>${promoName(o)} • ${o.used} من ${o.limit} • ${o.where}</p><small>${o.start} — ${o.end}</small><div class=chips>${action('تعديل',"go('editor/"+o.id+"')",'')}${action(o.enabled?'إيقاف':'تشغيل','toggleOffer('+o.id+')','')}</div></section>`).join(''))
}
function toggleOffer(id){const o=state.offers.find(x=>x.id===id);writeDemo({action:"offer",offer:{...o,enabled:!o.enabled}})}
function editor(id){
 const o=state.offers.find(x=>x.id===+id)||{...seedOffer(Date.now(),'',0,{},10),enabled:false};
 const fields=(arr,val)=>arr.map((s,i)=>`<option ${val===i?'selected':''}>${s}</option>`).join('');
 const number=(name,label,value,min,max,step=1)=>`<label>${label}<input type=number required name="${name}" min=${min} max=${max} step=${step} value=${value}></label>`;
 const view=head('إعداد العرض','admin')+`<form id=offerForm class=box><label>اسم العرض<input name=caption maxlength=38 required value="${esc(o.title)}"></label>
 <label>القسم<select name=kind>${fields(types,o.type)}</select></label>
 <label>مكان الظهور<select name=place>${['كل الأماكن','العروض والمنتجات','صفحة العروض'].map(w=>'<option '+(w===o.where?'selected':'')+'>'+w+'</option>').join('')}</select></label>
 <div id=offerItems><b>كميات العرض بالجرام</b><small> اترك الصنف غير المطلوب صفرًا</small><div class=twos>${list.map(i=>number(i.sku,i.name,o.items[i.sku]||0,0,50000)).join('')}</div></div>
 <label>طريقة الخصم<select name=mode>${fields(['نسبة مئوية','سعر نهائي للأصناف بالجنيه'],o.fixed?1:0)}</select></label>
 <div class=twos>${number('deal','قيمة النسبة أو السعر',o.fixed?o.fixed/100:o.pct,0.01,50000,0.01)}${number('cap','عدد الطلبات',o.limit,Math.max(1,o.used),100000)}<label>بداية العرض<input name=since type=date required value="${o.start}"></label><label>النهاية<input name=until type=date required value="${o.end}"></label></div>
 <label><input type=checkbox name=enabled ${o.enabled?'checked':''}> تفعيل العرض</label><div class=notice id=forecast></div><button class=main>احفظ العرض</button></form>`;
 queueMicrotask(()=>{
  const f=$('offerForm');if(!f)return;
  function preview(){
   const type=f.elements.kind.selectedIndex;f.elements.mode.disabled=type===5;if(type===5)f.elements.mode.selectedIndex=0;
   $('offerItems').hidden=type===5;
   const items=type===5?{}:Object.fromEntries(list.map(i=>[i.sku,Number(f.elements[i.sku].value)]).filter(([,g])=>g>0));
   const v=Number(f.elements.deal.value),fixed=f.elements.mode.selectedIndex?Math.round(v*100):0;
   const x={...o,title:f.elements.caption.value.trim(),type,items,fixed,pct:fixed?0:v,where:f.elements.place.value,enabled:f.elements.enabled.checked,start:f.elements.since.value,end:f.elements.until.value,limit:+f.elements.cap.value};
   const invalid=type!==5&&!pairs(x).length?'حدّد كمية لصنف واحد على الأقل':fixed>=value(items)&&type!==5?'السعر لازم يقل عن الأصناف':!fixed&&v>=100?'النسبة أقل من ١٠٠٪':x.start>x.end?'راجع ترتيب التواريخ':'';
   const a=forecast(x);$('forecast').textContent=invalid||(type===5?'مثال على شروة البيت • ':a.gross<20000?'مثال لوحده أقل من الحد الأدنى • ':'')+'بيع '+fmt(a.net)+'، شراء تقديري '+fmt(a.buy)+'، المتبقي '+fmt(a.remaining)+' بعد الخدمة والتوصيل وقبل التغليف والهالك. تكلفة الرحلة التجريبية ٢٥ ج.';
   return invalid||!x.title?null:x
  }
  f.oninput=preview;preview();f.onsubmit=e=>{e.preventDefault();const x=preview();if(!x)return tell('راجع بيانات العرض');writeDemo({action:'offer',offer:x}).then(ok=>{if(ok)go('admin')})}
 });return view
}

const oldDraw=draw;
draw=()=>{
 oldDraw();persist();const q=$('find').value.trim(),items=list.filter(i=>(!group||(i.fruit?2:1)===group)&&i.name.includes(q));
 if(items.length)$('goods').innerHTML=items.map(productCard).join('');
 dock.querySelector('[data-nav=cart] span').textContent=sum()?fmt(price().total):'السلة';
 const [route,id]=current().split('/');
 if(route==='item'&&by(id))screen.innerHTML=detail(by(id));
 if(route==='favorites')screen.innerHTML=head('المفضلة','me')+(state.favorites.length?'<div class=products>'+list.filter(favorite).map(productCard).join('')+'</div>':action('اختار من الفرشة',"go('home')"));
};
function refresh(){
 const [route,id]=current().split('/');
 const pages={chat:talk.page,sale:()=>deals(id),me:account,addresses,refer,orders:()=>orders(),track:()=>track(id),admin:()=>activeRole==='manager'?admin('offers'):account(),editor:()=>activeRole==='manager'?editor(id):account()};
 const isHome=!(pages[route]||route==='favorites'||route==='item'&&by(id));
 homePage.hidden=!isHome;screen.hidden=isHome;
 for(const el of dock.querySelectorAll('[data-nav]'))el.classList.toggle('selected',el.dataset.nav===(isHome?'home':route==='sale'?'sale':'me'));
 if(Object.hasOwn(pages,route))screen.innerHTML=pages[route]();
 draw();banners()
}
function render(){if(sheet.open)sheet.close();refresh();window.scrollTo(0,0)}
window.addEventListener('hashchange',render);
function couponBox(){
 return `<div class="inset promo"><b>عندك كود خصم؟</b><div class="row coupon"><input id=code aria-label="كود الخصم" maxlength=24 placeholder="كود دعوة صديق" value="${esc(state.coupon)}"><button onclick="useCode()">تطبيق</button></div><small>بنطبّق أكبر خصم بس. امسح الكود واضغط تطبيق لإلغائه.</small></div>`
}
function useCode(){
 const code=$('code').value.trim().toUpperCase();
 if(code&&(code!=='BADR10'||state.orders.some(t=>!t.closed)))return tell('الكود غير متاح. دعوة الصديق لأول طلب فقط.');
 state.coupon=code;persist();if(inside.querySelector('#pay'))recalc();else cart();
 tell(!code?'اتشال الكود':price().oid===0?'طبقنا خصم الدعوة':'خصم العرض الحالي أكبر من الدعوة')
}
function complements(){
 const others=list.filter(i=>!bag[i.sku]&&i.available>=250).sort((a,b)=>Number(b.fruit===selected()[0]?.fruit)-Number(a.fruit===selected()[0]?.fruit)).slice(0,3)
 return !others.length?'':`<section class=pairings><h3>كمّل شروتك</h3><div>${others.map(i=>`<button onclick="adjust('${i.sku}',${Math.min(1000,i.available)})">${pic(i)}<span>+</span>${i.name}<small>${wt(Math.min(1000,i.available))} · ${fmt(Math.round(i.sell*Math.min(1000,i.available)/1000))}</small></button>`).join('')}</div></section>`
}
function emptyCart(){if(!confirm('تفضّي السلة كلها؟'))return;bag={};state.coupon='';draw();cart()}
const previousCart=cart;
cart=()=>{
 const scroll=sheet.open&&inside.querySelector('.item')?sheet.scrollTop:0
 previousCart();if(!sum()){gratuity=slot=0;notes=[];method='';return}
 const p=price();
 $('heading').textContent='سلّتك · '+selected().length
 inside.insertAdjacentHTML('afterbegin','<button class=clearBag onclick="emptyCart()">فضّي السلة</button>')
 const near=live().filter(o=>o.type===2&&pairs(o).length===1).find(o=>{const [k,g]=pairs(o)[0];return bag[k]&&bag[k]<g&&discount(o,value(o.items))>p.off});
 const suggest=near?`<button class="hint" onclick="take(${near.id})">كمّل ${by(pairs(near)[0][0]).name} بـ ${wt(pairs(near)[0][1]-bag[pairs(near)[0][0]])} عشان تاخد ${promoName(near)} ←</button>`:'';
 inside.querySelector('.box').outerHTML=suggest+complements()+couponBox()+invoice(p)
 const next=inside.querySelector('button.main')
 if(next){
  const bar=document.createElement('div')
  bar.className='checkoutBar'
  bar.innerHTML='<span>شامل التوصيل<b>'+fmt(p.total)+'</b></span>'
  bar.append(next);inside.append(bar)
 }
 sheet.scrollTop=scroll
};
let shown,gratuity=0,slot=0,notes=[],method=''
function choices(labels,key,active){
 return '<div class="choose '+key+'">'+labels.map((t,i)=>`<button type=button aria-pressed="${active(i)}" onclick="chooseOption('${key}',${i})">${t}</button>`).join('')+'</div>'
}
function chooseOption(key,i){
 if(key==='grat')gratuity=i*500
 if(key==='slot')slot=i
 if(key==='note')notes=notes.includes(i)?notes.filter(x=>x!==i):[...notes,i]
 recalc()
}
function recalc(){
 shown=price(gratuity)
 $('picks').innerHTML=choices(['بدون','٥ جنيه','١٠ جنيه'],'grat',i=>gratuity===i*500)
 $('slots').innerHTML=choices(windowsDemo,'slot',i=>slot===i)
 $('notes').innerHTML=choices(deliveryNotes,'note',i=>notes.includes(i))
 $('finalBill').innerHTML=invoice(shown)
 $('confirmAmount').textContent=(method?'تأكيد الطلب':'اختار وسيلة الدفع')+' · '+fmt(shown.total)+' ←'
 $('confirmAmount').disabled=!loc()
 $('discountMsg').textContent=shown.off?'وفّرت '+fmt(shown.off)+' مع '+shown.offer:''
}
review=()=>{
 if(sum()<20000)return cart()
 show('نكمّل الطلب؟',`
 <section class="inset place"><label>التوصيل داخل بدر<select id=dest>${state.addresses.map(a=>'<option value="'+a.id+'" '+(a.id===state.address?'selected':'')+'>'+esc(a.name)+'</option>').join('')}</select></label><div id=addressPreview></div>${action('إضافة أو تعديل عنوان',"go('addresses')",'editPlace')}
 <h3>نوصّلك إمتى؟</h3><div id=slots></div><small>مواعيد تجريبية من وقت تأكيد الطلب</small></section>
 <section class=inset><h3>اشكر الطيّار <small>اختياري</small></h3><div id=picks></div><small>المبلغ كله للطيّار بعد التسليم والتحصيل.</small></section>
 <section class=inset><h3>تعليمات التوصيل</h3><div id=notes></div></section>
 <details class=inset><summary>شروتك · ${selected().length} أصناف</summary>${selected().map(i=>'<div class=line>'+i.name+'<b>'+wt(bag[i.sku])+'</b></div>').join('')}${action('تعديل السلة','cart()','alt')}</details>
 ${couponBox()}<div id=discountMsg></div>
 <div id=finalBill></div>
 <div class=inset><label>طريقة الدفع<select id=pay><option value="" disabled>اختار وسيلة الدفع</option>${Object.keys(methods).map(k=>'<option value="'+k+'">'+methods[k]+'</option>').join('')}</select></label><p id=paymentHint></p><small>معاينة مشتركة بين أجهزتك. استخدم بيانات وهمية فقط.</small></div>
 <button id=sendWA class=alt onclick="confirmDemo(this,true)">كمّل على واتساب التجريبي</button><div class="checkoutBar finalBar"><button class=main id=confirmAmount onclick="confirmDemo(this)"></button></div>`)
 const dest=$('dest')
 dest.onchange=()=>{state.address=Number(dest.value);persist();$('addressPreview').textContent=loc()?.text||'ضيف عنوان الأول'}
 dest.onchange()
 const pay=$('pay')
 pay.value=method
 pay.onchange=()=>{method=pay.value;recalc();$('paymentHint').textContent=!method?'اختار طريقة دفع للتجربة فقط.':method==='cod'?'هتدفع كاش عند الاستلام.':'تأكيد التحويل يدوي من الكاشير. ما تحوّلش فلوس حقيقية.'}
 pay.onchange();tomoActor.pose('nod','اختار معادك وراجع الفاتورة قبل التأكيد.');recalc()
};
confirmDemo=async (btn,wa=false)=>{
 if(!$('pay').value){
  const input=$('pay');input.scrollIntoView({block:'center'});input.focus()
  if(input.showPicker)try{input.showPicker()}catch{}
  return
 }
 if(JSON.stringify(shown)!==JSON.stringify(price(gratuity))){cart();return tell('العرض اتغيّر. راجع الإجمالي الجديد')}
 state.address=Number($('dest').value);const addr=loc()
 if(!addr)return tell('راجع العنوان')
 const payload={action:'place',chat:state.chatBasket===JSON.stringify(bag),items:Object.fromEntries(selected().map(i=>[i.sku,bag[i.sku]])),gratuity,slot,notes,method:$('pay').value,addr,price:shown,coupon:state.coupon}
 const fingerprint=JSON.stringify(payload)
 if(state.pending?.fingerprint!==fingerprint||state.pending?.expires<=Date.now()){state.pending={fingerprint,key:crypto.randomUUID()};persist()}
 const key=state.pending.key
 btn.disabled=true;inside.inert=true;btn.textContent='بنأكّد الطلب…'
 if(wa){
  try{
   const resp=await fetch('/api/demo',{method:'POST',body:JSON.stringify({...payload,key,action:'draft'})})
   const v=await resp.json()
   if(!v.draft)return tell(v.error||'راجع طلباتك')
   state.pending.expires=v.draft.exp;persist();sessionStorage.linkDraft='اربط '+v.draft.number;location.href='/desk.html'
  }finally{inside.inert=false;btn.disabled=false;btn.textContent='كمّل على واتساب التجريبي'}
  return
 }
 const result=await writeDemo({...payload,key})
 inside.inert=false;btn.disabled=false
 if(!result&&$('confirmAmount'))recalc()
 if(!result)return
 const o=result.orders.find(x=>x.key===key)
 if(!o)return tell('راجع طلباتي قبل المحاولة تاني')
 delete state.pending;delete state.chatBasket;talk.reset();state.coupon='';bag={};gratuity=slot=0;notes=[];method='';refresh()
 show('بالهنا والشفا!',`<div class=notice>طلبك التجريبي #${o.id} • ${fmt(o.price.total)}</div><p>${o.method==='cod'?'كاش عند الاستلام':'في انتظار مراجعة الكاشير'} • مفيش تحصيل حقيقي.</p><h3>نطمنك على شروتك؟</h3><p>هنعرض لك تنبيه مع كل تحديث طول ما المتجر مفتوح، من غير صوت.</p>${action('خلّيني متابع','follow('+o.id+',true)')}${action('تتبّع من غير تنبيهات','follow('+o.id+',false)','alt')}`)

};

let activeRole,revision=0,writing=false,reading=false,network='جاري الاتصال…'
function indicator(label){
 network=label
 const el=$('syncStatus')
 if(el){el.textContent=label;el.classList.toggle('lost',label.includes('انقطع'))}
}
function applyDemo(v){
 if(!v.data||v.rev<=revision)return
 const old=state.orders,first=revision===0
 activeRole=v.role;revision=v.rev
 Object.assign(state,v.data)
 if(!writing&&state.pending&&state.orders.some(t=>t.key===state.pending.key)){
  if(JSON.stringify(bag)===JSON.stringify(JSON.parse(state.pending.fingerprint).items)){bag={};state.coupon=''}
  delete state.pending
 }
 inventory();persist()
 const route=current(),id=Number(route.split('/')[1])
 const changed=order(id)
 if(!first)for(const next of state.orders){
  const before=old.find(x=>x.id===next.id)
  if(before&&state.following?.[next.id]&&(before.status!==next.status||before.paid!==next.paid)){
   tell('طلب #'+next.id+' · '+(next.paid?'تم تأكيد التحصيل':statusNames[next.status]))
   tomoActor.pose(next.paid?'cheer':'wave')
  }
 }
 if(!first&&route.startsWith('track/')&&changed&&!state.following?.[id]){
  const prev=old.find(x=>x.id===id)
  if(prev?.paid!==changed.paid||prev?.status!==changed.status)tomoActor.pose('nod')
 }
 if(!first&&['admin/orders','admin/cash'].includes(route)&&old.length<state.orders.length)tell('طلب جديد #'+state.orders[0].id)
 if(!first&&route==='chat'){draw();return}
 if(!first&&/^(editor|addresses)/.test(route)&&!writing)return
 const drafts=[...screen.querySelectorAll('.opform')].map(f=>[f.getAttribute('onsubmit'),[...f.elements].map(e=>[e.name,e.value,e===document.activeElement,e.disabled])])
 const focus=document.activeElement,refs=[...screen.querySelectorAll('input[data-order]')].map(e=>[e.dataset.order,e.value,e===focus])
 refresh()
 for(const f of screen.querySelectorAll('.opform')){
  const d=drafts.find(([key])=>key===f.getAttribute('onsubmit'))
  if(d&&!writing)for(const [k,v,active,disabled] of d[1]){if(!k||!f.elements[k])continue;const e=f.elements[k];e.value=v;e.disabled=disabled;if(active)e.focus({preventScroll:true})}
 }
 for(const [k,value,active] of refs){
  const field=screen.querySelector('input[data-order="'+k+'"]')
  if(field){field.value=value;if(active)field.focus({preventScroll:true})}
 }
}
async function exchange(msg){
 const ctrl=new AbortController(),deadline=setTimeout(()=>ctrl.abort(),8500)
 try{
  const res=await fetch('/api/demo?rev='+revision,{cache:'no-store',signal:ctrl.signal,...(msg?{method:'POST',headers:{'Content-Type':'application/json','X-Tomo':'demo'},body:JSON.stringify({...msg,rev:revision})}:{})})
  const v=await res.json()
  if(v.error){indicator('● متصل · تحديث تلقائي');tell(v.error);return}
  if(!res.ok||!v.rev)throw Error()
  applyDemo(v);indicator('● متصل · تحديث تلقائي')
  return v.data
 }catch{
  indicator('انقطع الاتصال · بنحاول تاني')
  if(msg)tell('الاتصال اتقطع. راجع حالة الطلب قبل إعادة المحاولة.')
 }finally{clearTimeout(deadline)}
}
async function poll(){
 if(reading||writing||document.hidden)return
 reading=true
 try{await exchange()}finally{reading=false}
}
async function writeDemo(msg){
 if(writing)return
 if(!revision){tell('استنى اتصال المعاينة');poll();return}
 writing=true;indicator('جاري الحفظ…')
 try{return await exchange(msg)}finally{writing=false;poll()}
}
screen.insertAdjacentHTML('beforebegin','<div id="syncStatus" role="status"></div>')
function statusView(){
 $('syncStatus').hidden=!/^(track|orders|admin|me)(\/|$)/.test(current())
 indicator(network);poll()
}
window.addEventListener('hashchange',statusView)
document.addEventListener('visibilitychange',poll)
window.addEventListener('online',poll)
window.addEventListener('pageshow',poll)
setInterval(()=>{if(state.orders.some(o=>!o.paid&&state.following?.[o.id])||/^(track|orders|admin|chat|me)(\/|$)/.test(current())||!revision||network.includes('انقطع'))poll()},1200)
setInterval(poll,15000)
render();statusView()
