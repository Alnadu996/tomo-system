const root = document.querySelector('#app');
const money = value => new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(value)+' ج.م';
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
let data, customer, category="الكل",search="",adminTab="orders",timer;
const notify = message => {
  document.querySelector('#notice').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => document.querySelector('#notice').textContent = '',3200);
};
const orderLines = () => data.products.filter(p=>data.basket[p.id]>0).map(p=>({...p,qty:data.basket[p.id]}));
const subtotal = lines => lines.reduce((sum,p)=>sum+round(p.qty*p.price),0);
const options = values => values.map(value=>'<option>'+esc(value)+'</option>').join('');
const count = () => document.querySelector('#count').textContent = Object.values(data.basket).reduce((a,b)=>a+b,0);
const cards = () => data.products.filter(p=>(category==='الكل'||category===p.category)&&p.name.includes(search)).map(p=>`
  <article class="card"><div class="produce" aria-hidden="true">${p.icon||'🌿'}</div><h3><a href="#item-${p.id}">${p.name}</a></h3>
  <p>${money(p.price)} / ${p.unit}</p><div class="row"><small>${p.stock ? 'متاح' : 'نفد المخزون'}</small>
  <button class="primary" data-add="${p.id}" aria-label="أضف ${p.name} للسلة" ${(data.basket[p.id]||0)>=p.stock?'disabled':''}>أضف للسلة</button></div></article>`).join('') || '<p>مفيش أصناف مطابقة للبحث.</p>';
function shop() {
  root.innerHTML = `<section class="hero"><article><div class="tag">سوق الخضار في مدينة بدر</div><h1>من سوق بدر<br>لحد مطبخك.</h1>
  <p>اختار اللي محتاجه وحدد موعد التوصيل. اختار كاش عند الاستلام أو تحويل يدوي تجريبي.</p><a href="#catalog" style="color:#ffbb80">اختار خضارك</a></article>
  <img src="market.jpg" alt="خضراوات معروضة في السوق"></section>
  <section class="panel"><h2>التوصيل في بدر</h2><p>أسعار ومخزون ومناطق تجريبية قابلة للتعديل • كاش أو تحويل يدوي تجريبي.</p>${coverage()}<div class="filters"><a class="cart" href="#catalog">طلب من المتجر</a><a class="cart" href="#chat">اطلب مع مي</a> <a class="cart" href="#cook">اطبخ مع مدام سميحة، ست البيت</a></div></section><div class="toolbar" id="catalog"><h2>الخضار المتاح</h2><input id="search" placeholder="ابحث عن صنف" aria-label="ابحث عن صنف" value="${esc(search)}"></div>
  <div class="filters">${['الكل','أساسيات','سلطات','للطبخ','فاكهة'].map(c=>`<button data-category="${c}" aria-pressed="${c===category}">${c}</button>`).join('')}</div>
  <section class="grid" aria-label="نتائج المنتجات">${cards()}</section>`;
}
const productNotes={orange:'فاكهة للوجبات الخفيفة أو للعصير. الكمية المطلوبة بالكيلو.',banana:'اختار الكمية بالكيلو لوجبة خفيفة أو سموذي.',tomato:'للصلصة أو السلطة البلدي. اختار تفضيلك وقت مراجعة السلة.',potato:'للصواني والطبيخ. سميحة تحسب لك الكمية حسب عدد الأفراد.',onion:'للتسبيكة أو التقطيع مع السلطة.',carrot:'للسلطة والشوربة أو يتاكل طازة.',cucumber:'مناسب للسلطة البلدي والتقطيع.',pepper:'للصواني والسلطات الملونة.',lettuce:'يباع بالرأس، مناسب للسلطة والسندوتشات.',zucchini:'للطبيخ بالصلصة. جرّب وصفة سميحة.',eggplant:'للمسقعة أو الشوي.'};
function productDetail(id){
 const p=data.products.find(x=>x.id===id);if(!p){shop();return;}
 root.innerHTML=`<a href="#catalog">كل الخضار</a><article class="panel detail"><div class="produce" aria-hidden="true">${p.icon||'🌿'}</div><div><p>${p.category}</p><h1>${p.name}</h1><p>${productNotes[id]}</p><strong>${money(p.price)} / ${p.unit}</strong><p>المتاح التجريبي: ${p.stock} ${p.unit}</p><button class="primary" data-add="${id}" ${p.stock-(data.basket[id]||0)<1?'disabled':''}>أضف للسلة</button> <a href="#checkout">مراجعة السلة</a></div></article>`;
}
let selectedDish='tray';
function cook(){
 const r=data.recipes.find(x=>x.id===selectedDish)||data.recipes[0];
 root.innerHTML=`<h1>مطبخ مدام سميحة، ست البيت</h1><p>هتطبخي إيه النهارده؟ قوليلي عندك إيه وأنا أجهز لك الناقص.</p><section class="dishlist">${data.recipes.map(x=>`<button data-dish="${x.id}" aria-pressed="${r.id===x.id}"><span>${x.icon}</span>${x.name}</button>`).join('')}</section><form class="panel" id="recipe"><h2>${r.name}</h2><label>كام فرد؟<input type="number" name="servings" value="4" min="1" max="12" required></label><fieldset><legend>إيه الموجود عندك؟</legend>${[...Object.keys(r.items),...r.pantry].map(id=>`<label class="pantry"><input name="pantry" type="checkbox" value="${esc(id)}">${esc(data.products.find(p=>p.id===id)?.name||id)}</label>`).join('')}</fieldset><details><summary>خطوات الوصفة</summary><ol>${r.steps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol></details><p>هنجهز مسودة جديدة بالناقص المتاح من المتجر بس، وتراجعيها قبل التأكيد.</p><button class="primary">ورّيني سلة الوصفة</button></form>`;
}
function productsPanel() {
  return '<div class="grid">'+data.products.map(p=>`<form class="card" data-product="${p.id}"><h3>${p.name}</h3><p>الوحدة • ${p.unit}</p>
  <label>سعر البيع بالجنيه<input name="price" type="number" min="1" max="99999" step=".01" value="${p.price}" required></label>
  <label>تكلفة الشراء بالجنيه<input name="cost" type="number" min="0" max="99999" step=".01" value="${p.cost}" required></label>
  <label>المخزون المتاح<input name="stock" type="number" min="0" max="99999" step=".001" value="${p.stock}" required></label>
  <button class="primary">حفظ ${p.name}</button></form>`).join('')+'</div>';
}
const round = n => Math.round((n+Number.EPSILON)*100)/100;
const kg = n => Math.round(n*1000)/1000;
const day = () => new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const states=['جديد','مؤكد','قيد التجهيز','في الطريق للتوصيل','تم التسليم','ملغي'];
const addresses = ['شارع التجربة، عمارة ١، شقة ٢','مساكن المثال، عمارة ٢، شقة ٤','شارع التجربة، عمارة ١، دور ٢، شقة ٣','شارع  التجربة، عمارة 1، دور 2، شقة 3','شارع التجربة، عمارة ١، دور ٢، شقة ٤'];
const outside = 'خارج نطاق التوصيل';
const supported = () => Object.hasOwn(data.zones,data.area);
const total = lines => round(data.prices.net/100+(data.tip||0)+(supported()?data.zones[data.area]:0));
const select = (values,chosen) => values.map(v=>`<option ${v===chosen?'selected':''}>${esc(v)}</option>`).join('');
function coverage(){
  return `<label>منطقة التوصيل<select data-field="area">${select([...Object.keys(data.zones),outside],data.area)}</select></label><p>${supported()?'رسوم التوصيل '+money(data.zones[data.area]):'التوصيل غير متاح في المنطقة دي'}</p><label>ميعاد الوصول<select data-field="slot">${select(data.windows,data.slot)}</select></label>`;
}
function checkout(){
  const independent=data.channel==='واتساب'&&!data.recipe&&!data.coupon;
  const remaining=Math.max(0,round(data.websiteMinimum-data.prices.gross/100));

  const lines=orderLines();
  root.innerHTML=`<h1>مراجعة الطلب</h1><section class="panel"><p>${data.recipe?'مدام سميحة، ست البيت • '+esc(data.recipe.name)+' • '+data.recipe.servings+' أفراد':data.channel} • ${data.channel==='الهاتف'?'العميل التجريبي ب':esc(customer)}</p>${coverage()}
  ${data.recipe?.unavailable.length?'<p>مكونات غير متاحة بالكمية المطلوبة واستبعدتها سميحة: '+data.recipe.unavailable.map(esc).join('، ')+'</p>':''}
  ${lines.map(p=>`<div class="row line"><strong>${p.name}</strong><span>${p.qty} ${p.unit} × ${money(p.price)} = ${money(round(p.qty*p.price))}</span><div class="qty"><button data-minus="${p.id}">−</button><button data-add="${p.id}">+</button></div></div>`).join('')}
  ${data.missing.map(id=>{const p=data.products.find(x=>x.id===id);return `<div class="panel"><strong>${p.name} • الكمية المطلوبة غير متاحة</strong><label>اختيارك للكمية الناقصة<select id="sub-${id}"><option value="">احذف الكمية الناقصة</option>${data.products.filter(x=>x.id!==id&&x.stock-(data.basket[x.id]||0)>=1).map(x=>`<option value="${x.id}">${x.name} • ١ ${x.unit} • ${money(x.price)}</option>`).join('')}</select></label><button data-resolve="${id}">أوافق على التعديل</button></div>`}).join('')}
  <label>عنوان التوصيل التجريبي<select data-field="address">${select(addresses,data.address)}</select></label><label>تفضيل التجهيز<select data-field="note">${select(['','طماطم للسلطة','طماطم للطبخ'],data.note)}</select></label><p>قيمة الأصناف ${money(round(subtotal(lines)))} • التوصيل ${supported()?money(data.zones[data.area]):'غير متاح'}</p>${data.role==='cashier'?'':`<form id="coupon"><label>كود خصم أو دعوة أو قسيمة مكافأة<input name="code" value="${esc(data.coupon||'')}" placeholder="${esc(data.exampleCoupon)}" maxlength="20" required></label><button>تطبيق الكود</button>${data.coupon?' <button type="button" data-remove-coupon>إزالة الكود</button>':''}</form><p>خصم الأصناف المؤهلة: ${money(data.prices.discount/100)} ${data.prices.valid?'':'• الكود محتاج مراجعة أو إزالة'}</p>`}
  <button type="button" class="tip" data-tip aria-pressed="${data.tip===5}">${data.tip===5?"إزالة «اشكر الطيّار» −٥ ج.م":"اشكر الطيّار +٥ ج.م"}</button><p>شكر الطيّار الاختياري • ${money(data.tip||0)}</p><h2>الإجمالي التقديري ${money(total(lines))}</h2><p>الوزن النهائي من ميزان منفصل بعد خصم العبوة. أي زيادة تحتاج موافقة مسجلة.</p>${data.role==='cashier'?'':`<p>الحد الأدنى لطلب الموقع: ${money(data.websiteMinimum)} من الأصناف قبل الخصم والتوصيل وشكر الطيّار. ${remaining?'باقي '+money(remaining):'وصلت للحد الأدنى.'}</p>`}
  <label>طريقة الدفع<select data-field="paymentMethod">${Object.entries(payNames).map(([k,v])=>`<option value="${k}" ${(data.paymentMethod||'cod')===k?'selected':''}>${v}</option>`).join('')}</select></label>${manual(data)?'<p>تجربة فقط. استخدم مرجعًا وهميًا بعد حفظ الطلب. المرجع أو صورة التحويل لا يؤكدان استلام المبلغ.</p>':''}<label class="pantry"><input type="checkbox" data-order-sound ${soundEnabled?"checked":""}>صوت قصير عند تأكيد الطلب</label><button class="primary" data-confirm ${!supported()||!lines.length||data.missing.length||!data.prices.valid||(remaining>0&&!independent&&data.role!=='cashier')?'disabled':''}>${independent?'تأكيد من محاكاة واتساب':manual(data)?'تأكيد طلب التحويل التجريبي':'تأكيد طلب الدفع عند الاستلام'}</button>${independent?` <button data-web-confirm ${remaining||!supported()||!lines.length||data.missing.length?'disabled':''}>تأكيد من الموقع</button>`:''} <a href="#shop">تعديل الأصناف</a></section>`;
}
function chat(){
  root.innerHTML=`<h1>الطلب مع مي</h1><section class="panel"><p>محاكاة متصلة بقاعدة بيانات التجربة • ${esc(customer)}</p>${coverage()}<form id="chat"><label>رسالة الطلب<textarea name="message" required placeholder="٢ كيلو طماطم و١ كيلو خيار"></textarea></label><button class="primary">راجع مسودة الرسالة</button></form><p><button data-voice>استخدم نص رسالة صوتية تجريبي</button></p><small>النص الجاهز: ٢ كيلو طماطم للسلطة. لا يتم تسجيل صوت.</small><p><button data-repeat>كرر آخر طلب تم تسليمه</button> <button data-inbox>استلام تنبيهات واتساب التجريبية</button> <button data-wa-status>اعرض حالتي من واتساب</button> <button data-support>اطلب مساعدة الكاشير</button> <a href="#cook">اسأل مدام سميحة، ست البيت، عن أكلة</a></p></section>`;
}
function noticeTimeline(notices){
 const labels={referralChange:'مراجعة خصم الدعوة انتهت. راجع المبلغ الجديد قبل التجهيز',confirmed:'طلبك اتسجّل',approval:'مطلوب موافقتك على المبلغ بعد الوزن',out:'طلبك في الطريق للتوصيل',delivered:'تم تسليم طلبك',review:'الكاشير محتاج تأكيد عنوان وميعاد التوصيل'};
 return '<section class="panel"><h2>تنبيهات طلباتك</h2>'+(notices.length?'<ol>'+notices.map(n=>{
  const o=data.orders.find(x=>x.id===n.id);
  const approve=n.type==='approval'&&o?.pending&&o.final===n.amount&&n.key===data.notifications.findLast(x=>x.id===n.id&&x.type==='approval')?.key;
  const review=n.type==='review'&&o?.reviewNeeded&&n.key===data.notifications.findLast(x=>x.id===n.id&&x.type==='review')?.key;
  return '<li class="line"><bdi>'+esc(n.id)+'</bdi> • '+labels[n.type]+(n.amount==null?'':' • '+money(n.amount))+(approve?' '+approval(o):'')+(review?' • '+esc(o.area)+'، '+esc(o.address)+'، '+esc(o.slot)+' <button data-reviewed="'+esc(o.id)+'">أؤكد العنوان والميعاد</button>':'')+'</li>';
 }).join('')+'</ol>':'<p>التنبيهات هتظهر هنا مع طلباتك.</p>')+'</section>';
}
function track(){
  const mine=data.orders.filter(o=>o.owner===data.role).slice().reverse();
  root.innerHTML=`<h1>طلباتي ومساعدة</h1><section class="panel"><h2>ادعُ صاحبك</h2><p>خصم ٢٠٪ على الطماطم والبطاطس والجزر، بحد تجريبي ${money(data.referralPolicy.maximum)} للدعوة والقسيمة. الكود يتفعّل بعد تسليم وتحصيل طلبك. صاحبك الجديد يستخدمه في أول طلب. أول دعوة تتسلّم ويتأكد استلام مبلغها بالكامل تديك قسيمة واحدة بس للكود كله.</p>${data.invite?`<p>كودك <bdi>${esc(data.invite.code)}</bdi> <button data-copy-invite ${data.invite.active?'':'disabled'}>نسخ الكود</button></p><p>${data.invite.active?'الكود نشط':'بانتظار تسليم وتحصيل طلبك'} • حد الكود التجريبي: ${data.invite.cap}</p>`:'<button data-issue-invite>إظهار كود دعوتي</button>'}${data.vouchers.map(v=>`<p>قسيمة متاحة للطلب الجاي: <bdi>${esc(v)}</bdi></p>`).join('')}</section><section class="panel"><label class="pantry"><input type="checkbox" data-offers ${data.offersOptIn?'checked':''}>أوافق على عروض جَزَر وتحديثاته التجريبية</label><small>اختياري وتقدر تلغي الاشتراك هنا. تنبيهات طلبك بتفضل متاحة.</small></section><section class="panel"><p>${esc(customer)} • لو الوزن زاد، تقدر تراجع الحساب وتوافق قبل التحصيل.</p><button data-repeat>كرر آخر طلب تم تسليمه</button></section>${noticeTimeline(data.notifications||[])}${mine.map(o=>`<section class="panel">${receipt(o)}${transferControls(o,false)}${o.referralReview==='buyer'?`<button data-accept-reprice="${o.id}">أوافق على الإجمالي الجديد ${money(o.estimate)}</button>`:''}${o.pending?approval(o):''}${states.indexOf(o.state)<3?`<button data-cancel-order="${o.id}">إلغاء الطلب</button>`:''}</section>`).join('')||'<p>لسه مفيش طلبات للحساب التجريبي.</p>'}`;
}
const payNames={cod:'كاش عند الاستلام',instapay:'إنستاباي',vodafone:'فودافون كاش'};
const manual=o=>!!o.paymentMethod&&o.paymentMethod!=='cod';
const paid=o=>(o.credits||[]).reduce((n,c)=>n+c.cents,0)/100;
const balance=o=>round((o.final??o.estimate)-paid(o));
function paymentText(o){
 const due=balance(o);let status=due<0||o.state==='ملغي'&&paid(o)>0?'مراجعة يدوية للمبلغ الزائد أو الإلغاء':due===0?(o.final==null?'التحويل التقديري مؤكد • بانتظار الوزن':'استلام المبلغ الكامل مؤكد يدويًا'):o.submittedRef?'مرجع مقدم • بانتظار تحقق الكاشير':paid(o)?'تحويل جزئي مؤكد':'بانتظار التحويل';
 return payNames[o.paymentMethod]+' • '+status+' • المؤكد '+money(paid(o))+' • '+(due<0?'زيادة تحتاج مراجعة '+money(-due):'الرصيد '+money(Math.max(0,due)));
}
function transferControls(o,staff){
 if(!manual(o))return '';
 const credits=(o.credits||[]).map(c=>'<p>'+esc(c.reference)+' • '+money(c.cents/100)+' • تحقق الكاشير '+esc(c.at)+'</p>').join('');
 if(o.state==='ملغي'||balance(o)<=0)return credits;
 if(!staff)return credits+`<form data-transfer-ref="${o.id}"><label>مرجع تحويل تجريبي • ${payNames[o.paymentMethod]}<input name="reference" maxlength="40" required value="${esc(o.submittedRef||'')}"></label><button>إرسال المرجع للمراجعة</button></form>`;
 if(!o.submittedRef)return credits+'<p>بانتظار مرجع من العميل.</p>';
 return credits+`<form data-verify-transfer="${o.id}"><p>المرجع المقدّم: <bdi>${esc(o.submittedRef)}</bdi></p><label>مرجع الاستلام الذي راجعته<input name="reference" required></label><label>المبلغ المستلم بالجنيه<input name="amount" type="number" min=".01" step=".01" required></label><label><input type="checkbox" name="checked" required>أقر أنني تحققت يدويًا من الاستلام في هذه المحاكاة</label><button>تسجيل استلام ${payNames[o.paymentMethod]}</button></form>`;
}
function receipt(o){
  return `${o.referralReview==='pending'?'<p>خصم الدعوة قيد المراجعة. طلبك محفوظ.</p>':''}${o.referralReview==='buyer'?'<p>بعد مراجعة الدعوة اتشال الخصم. الإجمالي السابق '+money(o.beforeReferralRemoval)+'، والجديد '+money(o.estimate)+'. التجهيز والتحصيل بانتظار موافقتك.</p>':''}<h2>طلب <bdi>${o.id}</bdi></h2><p>${o.recipe?'مدام سميحة، ست البيت • '+esc(o.recipe.name)+' • ':''}${o.channel} • ${esc(o.customer)} • ${o.area} • ${esc(o.slot)}</p><p>عنوان التوصيل التجريبي: مدينة بدر، ${esc(o.area)}، ${esc(o.address||addresses[0])}</p><p>التوصيل: ${o.state} • الدفع: ${o.paymentMethod&&o.paymentMethod!=='cod'?paymentText(o):o.collected?'تم تحصيل الكاش':'لم يُحصّل'}</p><p>${esc(o.note)}</p>${o.lines.map(p=>`<div class="line">${p.name} • تقديري ${p.qty} ${p.unit} × ${money(p.price)} = ${money(round(p.qty*p.price))}<br>${p.unit==='كجم'&&p.net!=null?'إجمالي الوزن '+p.gross+' − العبوة '+p.tare+' = صافي '+p.net+' كجم • '+money(round(p.price*p.net)):p.unit==='كجم'?'بانتظار الوزن':'بالعدد'}</div>`).join('')}<p>مجموع الأصناف ${money(o.estimateGross!=null?(o.final==null?o.estimateGross:(o.actualGross??o.estimateGross))/100:o.final==null?round(subtotal(o.lines)):round(o.final-o.delivery-(o.tip||0)))}</p>${o.coupon?`<p>خصم ${esc(o.coupon.code)} (${o.coupon.percent}٪): ${money((o.final==null?o.estimateDiscount:(o.actualDiscount??o.estimateDiscount))/100)}</p>`:''}<p>رسوم التوصيل ${money(o.delivery)}</p><p>اشكر الطيّار ${money(o.tip||0)}</p><p>الإجمالي التقديري ${money(o.estimate)}</p><strong>الإجمالي بعد التجهيز: ${o.final==null?'بانتظار الوزن':money(o.final)}</strong><p>${o.paymentMethod&&o.paymentMethod!=='cod'?'التحصيل النقدي عند الاستلام: '+money(0):'المطلوب تحصيله عند الاستلام: '+(o.state==='ملغي'?money(0):['pending','buyer'].includes(o.referralReview)?'موقوف لحين اكتمال المراجعة':o.pending||o.final==null?"موقوف لحين اكتمال الوزن والموافقة":money(o.collected?0:o.final))}</p><p>${o.pending?'زيادة بانتظار موافقة العميل • التحصيل موقوف':o.approved?'موافقة مسجلة للعميل على '+money(o.approved.amount)+' • '+esc(o.approved.at):''}</p>`;
}
const approval=o=>`<button data-approve="${o.id}">تسجيل موافقة العميل على ${money(o.final)}</button>`;
function admin(){
  const cash=data.orders.filter(o=>o.collected===day());
  root.innerHTML=`<h1>كاشير طلبات التوصيل</h1><section class="panel"><h2>تقفيل يوم ${day()}</h2><p>كاش محصّل ${money(cash.reduce((a,o)=>a+o.final,0))} • ${cash.length} إيصالات</p>${['instapay','vodafone'].map(m=>`<p>${payNames[m]} مؤكد اليوم: ${money(data.orders.flatMap(o=>o.credits||[]).filter(c=>c.method===m&&c.day===day()).reduce((sum,c)=>sum+c.cents,0)/100)}</p>`).join('')}<p>مراجع بانتظار المراجعة: ${data.orders.filter(o=>manual(o)&&o.submittedRef&&o.state!=='ملغي').length}</p><p>منها شكر الطيّارين ${money(cash.reduce((a,o)=>a+(o.tip||0),0))}</p><p>طلبات مسلّمة بدون تحصيل: ${data.orders.filter(o=>o.delivered===day()&&!manual(o)&&!o.collected).length} • زيادات معلقة: ${data.orders.filter(o=>o.pending).length}</p>${(data.tickets||[]).filter(t=>!t.closed).map(t=>`<p>طلب مساعدة ${esc(t.id)} • ${esc(t.displayName||'عميل التجربة')} <button data-close-support="${esc(t.id)}">تمت المراجعة</button></p>`).join('')}<button data-phone>إدخال طلب هاتفي تجريبي</button></section><div class="filters"><button data-tab="orders">طابور الطلبات</button><button data-tab="products">تعديل الكتالوج والتوصيل</button></div>${adminTab==='products'?productsPanel()+zoneEditor():data.orders.slice().reverse().map(o=>`<article class="panel">${receipt(o)}${transferControls(o,true)}${o.referralReview==='pending'?`<div class="panel"><p>مراجعة دعوة • كود واحد ووحدة توصيل كاملة متطابقة خلال الفترة التجريبية.</p><button data-accept-ref="${o.id}">اعتماد الخصم</button> <button data-remove-ref="${o.id}">إزالة الخصم وطلب موافقة العميل</button></div>`:''}<details><summary>قائمة التجهيز والميزان</summary>${o.lines.filter(p=>p.unit==='كجم'&&states.indexOf(o.state)<3&&!['pending','buyer'].includes(o.referralReview)).map(p=>`<form class="line" data-weight="${o.id}" data-item="${p.id}"><strong>${p.name}</strong><label>الوزن بالعبوة (كجم)<input required type="number" step=".001" min=".001" name="gross" value="${p.gross??''}"></label><label>وزن العبوة (كجم)<input required type="number" step=".001" min="0" name="tare" value="${p.tare??0}"></label><button>حفظ الوزن</button></form>`).join('')}</details><div class="filters">${states.indexOf(o.state)<4?`<button data-advance="${o.id}" ${(['pending','buyer'].includes(o.referralReview)||states.indexOf(o.state)>=2&&(o.pending||o.reviewNeeded||o.final==null))?'disabled':''}>${o.state==='قيد التجهيز'?'سلّمت الطلب للطيّار • في الطريق للتوصيل':o.state==='في الطريق للتوصيل'?'العميل استلم • تم التسليم':states[states.indexOf(o.state)+1]}</button>`:''}${o.state==='تم التسليم'&&!manual(o)&&!o.collected&&!o.pending?`<button data-cash="${o.id}">تسجيل تحصيل ${money(o.final)}</button>`:''}${states.indexOf(o.state)<3&&!o.reviewNeeded?`<button data-request-review="${o.id}">اطلب تأكيد العنوان والميعاد</button>`:o.reviewNeeded?"بانتظار مراجعة العميل":""}<button data-print="${o.id}">طباعة إيصال تجريبي</button></div></article>`).join('')||'<p>طابور الطلبات فارغ.</p>'}`;
}
function zoneEditor(){
  const c=data.couponConfig;
  return `<form class="panel" id="ref-policy"><h2>سياسة الدعوات التجريبية</h2><label>فترة المراجعة بالساعات<input name="hours" type="number" min="1" max="168" required value="${data.referralPolicy.hours}"></label><label>أقصى خصم للدعوة أو المكافأة بالجنيه<input name="maximum" type="number" min=".01" max="9999" step=".01" required value="${data.referralPolicy.maximum}"></label><button>حفظ سياسة الدعوات</button></form>${data.inviteCaps.map(x=>`<form class="panel" data-cap="${esc(x.code)}"><label>حد الاستخدام التجريبي للكود <bdi>${esc(x.code)}</bdi><input type="number" name="cap" min="1" max="100" required value="${x.cap}"></label><button>حفظ حد الكود</button></form>`).join('')}<form class="panel" id="coupon-config"><h2>كود خصم تجريبي للموقع</h2><label>الكود<input name="code" value="${esc(c.code)}" required></label><label>النسبة المئوية<input name="percent" type="number" min="1" max="100" value="${c.percent}" required></label><label>من<input type="date" name="start" value="${c.start}" required></label><label>إلى<input type="date" name="end" value="${c.end}" required></label><label class="pantry"><input name="enabled" type="checkbox" ${c.enabled?'checked':''}>مفعّل</label><fieldset><legend>الأصناف المؤهلة</legend>${data.products.map(p=>`<label class="pantry"><input type="checkbox" name="items" value="${p.id}" ${c.items.includes(p.id)?'checked':''}>${p.name}</label>`).join('')}</fieldset><button>حفظ إعداد الكود</button></form><form class="panel" id="minimum"><label>الحد الأدنى لأصناف طلب الموقع بالجنيه<input name="minimum" type="number" min="0" max="99999" step=".01" required value="${data.websiteMinimum}"></label><button>حفظ الحد الأدنى</button></form><form class="panel" id="zones"><h2>رسوم ومواعيد تجريبية</h2>${Object.entries(data.zones).map(([z,f],i)=>`<label>${esc(z)}<input name="fee${i}" type="number" required min="0" max="9999" value="${f}"></label>`).join('')}<label>مواعيد التوصيل مفصولة بفاصلة عربية<input name="windows" required value="${esc(data.windows.join('،'))}"></label><button>حفظ التوصيل</button></form>`;
}
let inboxOpen=false;
let busy=false, receiptId='', chatStatus=null;
const identity=document.getElementById('identity');
function login(){
 pendingAttempt=null;attemptBox().innerHTML='';clearSavedOrder();
 data=null;customer='';chatStatus=null;inboxOpen=false;receiptId='';identity.innerHTML='';document.getElementById('paper').innerHTML='';
 root.innerHTML='<section class="panel"><h1>حسابك في جَزَر</h1><form id="signin"><label>اسم المستخدم<input name="username" autocomplete="username" required maxlength="64"></label><label>كلمة السر<input type="password" name="password" autocomplete="current-password" required maxlength="128"></label><button class="primary">دخول لحسابي</button></form><details><summary>إنشاء حساب جديد</summary><form id="register"><label>اسمك الظاهر<input name="name" autocomplete="name" required maxlength="64"></label><label>اسم المستخدم<input name="username" autocomplete="username" required maxlength="64"></label><small>٣ إلى ٣٢ حرف أو رقم أو شرطة سفلية. الأرقام العربية والإنجليزية بتتحسب زي بعض.</small><label>كلمة السر • ١٢ حرف على الأقل<input type="password" name="password" autocomplete="new-password" required minlength="12" maxlength="128"></label><button class="primary">إنشاء حسابي</button></form></details></section><details class="panel"><summary>الكاشير وجلسات التجربة</summary><form id="login"><label>الجلسة التجريبية<select name="role"><option value="a">العميل التجريبي أ</option><option value="b">العميل التجريبي ب</option><option value="c">العميل التجريبي ج</option><option value="cashier">كاشير المالك</option></select></label><label>رمز الجلسة الخاص<input autocomplete="off" type="password" name="code" required></label><button class="primary">فتح الجلسة</button></form></details>';
}
async function api(path,body){
 const r=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const result=await r.json();if(!r.ok){if(r.status===401)login();throw Object.assign(new Error(result.error||'تعذّر الاتصال'),{status:r.status});}return result;
}
function render(){
 if(savedRoute&&location.hash!=='#'+savedRoute)clearSavedOrder();
 if(!data){login();return;}
 const staff=data.role==='cashier';
 identity.innerHTML='<span>'+esc(data.customerName)+' • قاعدة بيانات التجربة</span> <button id="logout">خروج</button>';
 document.querySelector('a[href="#admin"]').hidden=!staff;
 count();const route=location.hash.slice(1);
 if(route==='invoice'&&receiptId&&staff){
  const o=data.orders.find(x=>x.id===receiptId);if(o){const html='<h1>جَزَر • إيصال تجريبي</h1>'+receipt(o);
  document.getElementById('paper').innerHTML=html;root.innerHTML='<h1>معاينة الإيصال</h1><article class="panel invoice" dir="rtl">'+html+'</article><button data-print-now>طباعة النسخة الورقية</button> <a href="#admin">رجوع للطلبات</a>';return;}
 }
 if(route.startsWith('item-'))productDetail(route.slice(5));else if(route==='cook'&&!staff)cook();else if(route==='ledger'&&staff)renderLedger();else if(route==='admin'&&staff){admin();root.insertAdjacentHTML('afterbegin','<a class="cart" href="#ledger">دفتر الحسابات والعهدة</a>');}else if(route==='checkout')checkout();else if(route==='track'&&!staff)track();
 else if(route==='chat'&&!staff){chat();if(inboxOpen)root.insertAdjacentHTML('beforeend',noticeTimeline((data.notifications||[]).filter(n=>n.outbox==='delivered')));if(data.tickets?.length)root.insertAdjacentHTML('beforeend','<p class="panel">'+data.tickets.map(t=>esc(t.id)+' • '+(t.closed?'تمت مراجعة طلب المساعدة':'طلب المساعدة عند الكاشير')).join('<br>')+'</p>');if(chatStatus)root.insertAdjacentHTML('beforeend','<section class="panel"><h2>رد محاكاة واتساب</h2>'+chatStatus.map(receipt).join('')+(chatStatus.length?'':'لسه مفيش طلبات')+'</section>');}
 else shop();
 if(route==='catalog')document.querySelector('#catalog').scrollIntoView();
}
async function refresh(force=false){
 const result=await api('/api/view');if(!force&&data&&result.revision<=data.revision)return;
 const entering=!data;data=result;customer=result.customerName;
 if(entering){pendingAttempt=null;attemptBox().innerHTML='';try{pendingAttempt=JSON.parse(sessionStorage.getItem('gazar-attempt-'+data.role));}catch{}if(pendingAttempt)await recoverAttempt();}
 if(location.hash==='#chat'&&chatStatus)chatStatus=(await api('/api/wa/status')).orders;
 render();
}
let soundEnabled=false,savedRoute='',feedbackGeneration=0;
try{soundEnabled=localStorage.getItem('gazar-feedback-sound')==='on';}catch{}
const presentedOrders=new Set();
function clearSavedOrder(){
 feedbackGeneration++;savedRoute='';document.getElementById('saved-order').innerHTML='';
}
function prepareChime(){
 if(!soundEnabled)return null;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;
  const context=new Audio();
  context.resume().catch(()=>{});
  return {context,scheduled:false};
 }catch{return null;}
}
function coinClink(audio,hz){
 if(!soundEnabled||!audio||audio.context.state!=='running')return;
 try{
  const context=audio.context,t=context.currentTime;
  for(const [frequency,level] of [[hz,.038],[hz*1.71,.016]]){
   const oscillator=context.createOscillator(),gain=context.createGain();
   oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,t);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(level,t+.004);gain.gain.exponentialRampToValueAtTime(.0001,t+.09);
   oscillator.connect(gain);gain.connect(context.destination);oscillator.start(t);oscillator.stop(t+.10);
  }
 }catch{/* A muted device still shows the saved confirmation. */}
}
function showSavedOrder(result,route,audio){
 if(presentedOrders.has(result.orderId))return;
 presentedOrders.add(result.orderId);clearSavedOrder();savedRoute=route;
 const banner=document.getElementById('saved-order'),amount=money(result.codAmount);
 banner.innerHTML=`<section class="saved-card"><h2>طلبك اتحفظ ✓</h2><p>رقم الطلب <bdi>${esc(result.orderId)}</bdi></p><p>${manual(result)?'إجمالي الطلب • التحويل بانتظار التحقق':'المبلغ عند الاستلام'} <strong id="saved-amount">${amount}</strong></p>${result.awaitingWeight?'<p>ده الإجمالي التقديري وقت التأكيد. أي زيادة بعد الوزن محتاجة موافقتك.</p>':''}</section>`;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??true;
 if(!reduced&&window.requestAnimationFrame){
  const tray=document.createElement('div');tray.className='coin-tray';tray.setAttribute('aria-hidden','true');
  const coins=[0,1,2].map(i=>{const coin=document.createElement('i');coin.className='saved-coin';coin.style.opacity='0';tray.append(coin);return coin;});
  banner.querySelector('section').prepend(tray);
  const version=feedbackGeneration,landed=new Set();let start;
  if(audio)audio.scheduled=true;
  const close=()=>{if(audio)setTimeout(()=>audio.context.close().catch(()=>{}),150);};
  function frame(now){
   if(version!==feedbackGeneration||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches){tray.remove();close();return;}
   start??=now;const elapsed=now-start;
   coins.forEach((coin,i)=>{
    const age=elapsed-i*120;if(age<0)return;
    const flight=Math.min(1,age/350),settle=Math.min(1,Math.max(0,age-350)/135);
    const y=-40*(1-flight*flight)-4*Math.sin(settle*Math.PI);
    coin.style.opacity='1';coin.style.transform='translateY('+y+'px) rotateY('+(1-flight)*250+'deg) rotate('+(-8+i*8)+'deg)';
    if(flight===1&&!landed.has(i)){landed.add(i);coinClink(audio,[1160,1400,1230][i]);}
   });
   if(elapsed<730)window.requestAnimationFrame(frame);else close();
  }
  window.requestAnimationFrame(frame);
 }
 banner.scrollIntoView?.({block:'nearest'});
}
let pendingAttempt=null;
const attemptBox=()=>document.getElementById('attempt-message');
function rememberAttempt(value){
 pendingAttempt=value;try{const k='gazar-attempt-'+data.role;if(value)sessionStorage.setItem(k,JSON.stringify(value));else sessionStorage.removeItem(k);}catch{}
}
function attemptMessage(text,button=''){
 attemptBox().innerHTML='<section class="panel" role="status">'+esc(text)+(button?' <button id="recover-attempt">'+esc(button)+'</button>':'')+'</section>';
}
async function recoverAttempt(){
 if(!pendingAttempt||!data||pendingAttempt.role!==data.role)return;
 const {id,wa}=pendingAttempt;
 try{
 const r=await api('/api/attempt?channel='+(wa?'wa':'web')+'&id='+encodeURIComponent(id));
 if(r.state==='saved'){rememberAttempt(null);attemptMessage('طلبك اتحفظ • '+r.orderId);await refresh(true);return;}
 if(r.state==='rejected'){rememberAttempt(null);attemptMessage('الطلب لم يتأكد • '+r.error+' • راجع السلة وأكد من جديد.');location.hash='checkout';return;}
 location.hash='checkout';attemptMessage('لسه مفيش تأكيد للحفظ. راجع السلة واضغط تأكيد لإعادة المحاولة بنفس المرجع.');
 }catch{attemptMessage('لسه بنتحقق من حالة الطلب.','تحقق من الطلب');}
}
attemptBox().addEventListener('click',e=>{if(e.target.id==='recover-attempt')recoverAttempt();});
async function act(op,params={},route='',wa=false){
 if(busy)return;busy=true;const body={op,version:data.version,eventId:crypto.randomUUID(),...params};
 if(op==='confirm'){
  if(pendingAttempt&&pendingAttempt.role===data.role&&pendingAttempt.version===data.version){
   if(pendingAttempt.wa!==wa){busy=false;attemptMessage('تحقق من محاولة التأكيد السابقة الأول.','تحقق من الطلب');return;}
   body.eventId=pendingAttempt.id;
  }
  rememberAttempt({id:body.eventId,wa,version:data.version,role:data.role});
 }
 const path=wa?'/api/wa/event':'/api/action';
 const audio=op==='confirm'?prepareChime():null;
 try{let result;try{result=await api(path,body);}catch(e){if(!(e instanceof TypeError))throw e;result=await api(path,body);}
 if(op==='confirm'){rememberAttempt(null);attemptBox().innerHTML='';if(result.duplicate)attemptMessage('طلبك اتحفظ بالفعل • '+result.orderId);}
 if(op==='confirm'&&result.duplicate===false&&result.orderId&&Number.isFinite(result.codAmount)){
  if(route)location.hash=route;
  showSavedOrder(result,route,audio);
 }
 if(route)location.hash=route;await refresh(true);if(op==='add'||op==='recipe'){const cart=document.querySelector('a.cart');if(cart?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)cart.animate([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:260});}
 }catch(e){
  if(op==='confirm'&&data){if(e.status>=400&&e.status<500&&e.status!==401){rememberAttempt(null);attemptMessage('الطلب لم يتأكد • '+e.message+' • راجع السلة وأكد من جديد.');}else attemptMessage('حالة الحفظ لسه غير مؤكدة. تحقق قبل ما تطلب تاني.','تحقق من الطلب');}
  else notify(e.message);
  if(data)await refresh(true).catch(()=>{});
 }finally{busy=false;if(audio&&!audio.scheduled)audio.context.close().catch(()=>{});}
}
root.addEventListener('change',e=>{if(e.target.name==='ledgerKind'){ledgerKind=e.target.value;renderLedger();return;}if('offers' in e.target.dataset){act('offers',{value:e.target.checked});return;}if('orderSound' in e.target.dataset){soundEnabled=e.target.checked;try{localStorage.setItem('gazar-feedback-sound',soundEnabled?'on':'off');}catch{}return;}if(e.target.dataset.field)act('field',{field:e.target.dataset.field,value:e.target.value});});
root.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value.trim();document.querySelector('.grid').innerHTML=cards();}});
identity.addEventListener('click',async e=>{if(e.target.id==='logout'){await api('/api/logout',{});chatStatus=null;receiptId='';location.hash='';login();}});
root.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled||!data)return;const a=b.dataset;
 if('printNow' in a){window.print();return;}
 if(a.category){category=a.category;shop();return;}if(a.tab){adminTab=a.tab;admin();return;}
 if('inbox' in a){inboxOpen=true;await act('readOutbox',{},'chat',true);return;}
 if(a.requestReview||a.reviewed){const id=a.requestReview||a.reviewed,o=data.orders.find(x=>x.id===id);if(o)await act(a.requestReview?'requestReview':'reviewed',{id,revision:o.revision});return;}
 if(a.acceptRef||a.removeRef||a.acceptReprice){const id=a.acceptRef||a.removeRef||a.acceptReprice,o=data.orders.find(x=>x.id===id);if(!o)return;
 if(a.acceptReprice)await act('acceptReprice',{id,revision:o.revision,amount:o.estimate});else await act('referralDecision',{id,revision:o.revision,decision:a.acceptRef?'accept':'remove'});return;}
 if('issueInvite' in a){await act('issueInvite');return;}
 if('copyInvite' in a){try{await navigator.clipboard.writeText(data.invite.code);notify('تم نسخ كود الدعوة');}catch{notify('حدّد الكود الظاهر وانسخه');}return;}
 if(a.cancelOrder){const o=data.orders.find(x=>x.id===a.cancelOrder);if(o&&confirm('تأكيد إلغاء الطلب؟'))await act('cancel',{id:o.id,revision:o.revision});return;}
 if('removeCoupon' in a){await act('coupon',{code:''});return;}if('tip' in a){await act('tip',{value:data.tip===5?0:5});return;}
 if('support' in a){await act('support',{},'chat',true);return;}
 if(a.closeSupport){await act('closeSupport',{id:a.closeSupport});return;}
 if(a.dish){selectedDish=a.dish;cook();return;}
 if('phone' in a){await act('phone',{},'catalog');return;}
 if('voice' in a){await act('transcript',{},'checkout',true);return;}
 if('repeat' in a){await act('repeat',{},'checkout',location.hash==='#chat');return;}
 if('waStatus' in a){try{chatStatus=(await api('/api/wa/status')).orders;await refresh(true);}catch(e){notify(e.message);}return;}
 if(a.add||a.minus){await act(a.add?'add':'minus',{item:a.add||a.minus,fromCatalog:location.hash!=='#checkout'});return;}
 if(a.resolve){await act('resolve',{item:a.resolve,alt:document.getElementById('sub-'+a.resolve).value});return;}
 if('confirm' in a||'webConfirm' in a){const wa=!('webConfirm' in a)&&data.channel==='واتساب'&&!data.recipe&&!data.coupon;await act('confirm',{quote:data.quote},data.role==='cashier'?'admin':'track',wa);return;}
 const id=a.approve||a.advance||a.cash||a.print;if(!id)return;const o=data.orders.find(x=>x.id===id);if(!o)return;
 if(a.print){receiptId=id;location.hash='invoice';render();return;}
 if(a.approve){if(confirm('تأكيد الموافقة على '+money(o.final)+'؟'))await act('approve',{id,amount:o.final,revision:o.revision});return;}
 if(a.advance){await act('advance',{id,revision:o.revision});return;}
 const proof=window.prompt('مرجع إثبات تحصيل الطيار (حروف إنجليزية وأرقام)');if(!proof)return;
 const received=window.prompt('أدخل المبلغ المتحقق منه بالجنيه');if(!received||!confirm('تسجيل المبلغ في عهدة الطيار بعد التحقق من الإثبات؟'))return;
 const courier=window.prompt('رمز الطيار التجريبي صاحب العهدة');if(!courier)return;await act('cash',{id,courier,revision:o.revision,proof,received:Math.round(Number(received)*100),verified:true});
});
root.addEventListener('submit',async e=>{
 if(['ledgerEntry','ledgerPeriod','ledgerTrace'].includes(e.target.id))return submitLedger(e);e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
 if(['login','register','signin'].includes(f.id)){try{await api('/api/'+f.id,v);location.hash=v.role==='cashier'?'admin':'shop';await refresh(true);}catch(e){notify(e.message);}return;}
 if(!data)return;
 if(['registerCourier','assignCourier'].includes(f.id)){await act(f.id,v);return;}
 if(f.id==='courierInbound'){
  try{const r=await api('/api/local/courier-inbound',{...v,eventId:crypto.randomUUID()});
  await refresh(true);notify(r.duplicate||r.alreadyRecorded?'البلاغ مسجل بالفعل. لا يوجد قيد مكرر.':r.result==='full'?'اتسجل التسليم والتحصيل في عهدة الطيار.':'البلاغ اتسجل للمراجعة؛ مفيش قيد أو تغيير في التسليم.');
  }catch(err){notify(err.message);}return;
 }
 if(f.id==='recipe'){const values=new FormData(f);await act('recipe',{dish:selectedDish,servings:Number(v.servings),pantry:values.getAll('pantry')},'checkout',true);return;}
 if(f.id==='chat'){await act('text',{message:v.message},'checkout',true);return;}
 if(f.dataset.weight){const o=data.orders.find(x=>x.id===f.dataset.weight);await act('weight',{id:o.id,revision:o.revision,item:f.dataset.item,gross:+v.gross,tare:+v.tare});}
 if(f.dataset.product){const p=data.products.find(x=>x.id===f.dataset.product);await act('product',{item:p.id,price:+v.price,cost:+v.cost,stock:+v.stock,previous:JSON.stringify([p.price,p.cost,p.stock])});}
 if(f.id==='ref-policy'){await act('referralPolicy',{previous:JSON.stringify(data.referralPolicy),hours:+v.hours,maximum:+v.maximum});return;}if(f.dataset.cap){const x=data.inviteCaps.find(x=>x.code===f.dataset.cap);await act('inviteCap',{code:x.code,previous:x.cap,value:+v.cap});return;}
 if(f.dataset.transferRef||f.dataset.verifyTransfer){const id=f.dataset.transferRef||f.dataset.verifyTransfer,o=data.orders.find(x=>x.id===id);if(o)await act(f.dataset.transferRef?'submitRef':'verifyTransfer',{id,revision:o.revision,reference:v.reference,amount:+v.amount,checked:v.checked==='on',method:o.paymentMethod});return;}
 if(f.id==='coupon'){await act('coupon',{code:v.code});return;}
 if(f.id==='coupon-config'){const form=new FormData(f);await act('couponConfig',{previous:JSON.stringify(data.couponConfig),config:{code:v.code.trim().toUpperCase(),percent:+v.percent,start:v.start,end:v.end,enabled:!!v.enabled,items:form.getAll('items')}});return;}
 if(f.id==='minimum'){await act('minimum',{value:+v.minimum,previous:data.websiteMinimum});return;}if(f.id==='zones'){await act('zones',{fees:Object.fromEntries(Object.keys(data.zones).map((z,i)=>[z,+v['fee'+i]])),windows:v.windows.split('،').map(x=>x.trim()).filter(Boolean),previous:JSON.stringify([data.zones,data.windows])});}
});
window.addEventListener('hashchange',()=>{if(data){render();refresh().catch(e=>notify(e.message));}});
setInterval(()=>{if(data&&!busy&&!document.hidden&&!document.activeElement?.matches('input,textarea,select'))refresh().catch(e=>notify(e.message));},2500);
refresh(true).catch(e=>{login();if(e.message!=='افتح جلسة التجربة')notify(e.message);});

const ledgerNames={goods:'مبيعات الأصناف',delivery:'إيراد التوصيل',discount:'خصم الفاتورة',cogs:'تكلفة المحصول المباع',pack:'تغليف',rider:'أجرة الطيار',returns:'مرتجعات',waste:'هالك',overhead:'مصروف عام',till:'الصندوق',courierCash:'عهدة الطيار',due:'ذمم العملاء',bank:'تحويل مؤكد',riderDue:'أجرة مستحقة',stock:'رصيد المخزون بالتكلفة',supplierDue:'دائنون',tipsDue:'شكر الطيار المستحق'};
const ledgerKinds={payRider:'سداد أجرة طيار',settleSupplier:'تسوية فاتورة مورد',purchase:'استلام دفعة شراء',cost:'تحميل تكلفة الطلب بعد التسليم',remit:'توريد عهدة',waste:'هالك من دفعة',overhead:'مصروف عام مستحق',return:'إشعار مرتجع',refund:'تسجيل رد مبلغ تم فعليًا',reverse:'قيد تصحيح عكسي'};
let ledgerKind='purchase',ledgerFrom='',ledgerTo='',ledgerOrder='';
function renderLedger(){
 const {journal,lots}=data.finance, sums=rows=>{const b={};for(const e of rows)for(const [k,v] of e.lines)b[k]=(b[k]||0)+v;return b;};
 const period=journal.filter(e=>(!ledgerFrom||e.at.slice(0,10)>=ledgerFrom)&&(!ledgerTo||e.at.slice(0,10)<=ledgerTo)),pb=sums(period),all=sums(journal);
 const contribution=b=>-['goods','delivery','discount','cogs','pack','rider','returns'].reduce((s,k)=>s+(b[k]||0),0);
 const amt=n=>money((n||0)/100),field=(k,label,type='text')=>'<label>'+label+'<input name="'+k+'" type="'+type+'" required '+(type==='number'?'min="0" step=".01"':'maxlength="64"')+'></label>';
 const options=(k,label,rows)=>'<label>'+label+'<select required name="'+k+'">'+rows.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select></label>';
 const qty=field('quantity','كمية بالكيلو أو بالوحدة','number').replace('step=".01"','step=".001"');
 const supplier=field('supplier','رمز المورد التجريبي'),courier=field('courier','رمز الطيار التجريبي');
 const forms={payRider:()=>courier+options('account','مصدر السداد',[['till','الصندوق'],['bank','البنك']])+field('amount','الأجرة المسددة بالجنيه','number'),settleSupplier:()=>supplier+field('original','مرجع فاتورة المورد بدون doc:')+options('account','مصدر السداد',[['till','الصندوق'],['bank','البنك']])+field('amount','المبلغ المسدد بالجنيه','number'),purchase:()=>supplier+options('item','الصنف',data.products.map(p=>[p.id,p.name]))+qty+field('amount','تكلفة الدفعة بالجنيه','number'),cost:()=>courier+supplier+field('pack','تكلفة التغليف بالجنيه','number')+field('rider','أجرة الطيار بالجنيه','number'),waste:()=>options('lot','دفعة الشراء',lots.map(l=>[l.ref,l.ref+' • '+l.item]))+qty,remit:()=>courier+field('amount','الصافي الداخل للصندوق','number')+field('retained','أجرة احتفظ بها الطيار','number'),overhead:()=>supplier+field('amount','المصروف بالجنيه','number'),return:()=>field('amount','قيمة إشعار المرتجع','number'),refund:()=>options('account','مصدر الرد',[['till','الصندوق'],['bank','البنك']])+field('amount','المبلغ المردود','number'),reverse:()=>field('original','مرجع المستند الأصلي بدون doc:')};
 root.innerHTML='<a href="#admin">العودة للكاشير</a><h1>دفتر الحسابات والعهدة</h1><p>تجربة محلية • كل المبالغ بالجنيه • تواريخ UTC</p><section class="panel"><h2>أرصدة حتى الآن</h2>'+['courierCash','till','bank','due','stock','tipsDue'].map(k=>ledgerNames[k]+' '+amt((all[k]||0)*(k==='tipsDue'?-1:1))).join(' • ')+'</section><section class="panel"><h2>نتيجة الفترة</h2><form id="ledgerPeriod"><label>من<input type="date" name="from" value="'+esc(ledgerFrom)+'"></label><label>حتى<input type="date" name="to" value="'+esc(ledgerTo)+'"></label><button>تطبيق الفترة</button></form><p>مساهمة '+amt(contribution(pb))+' • هالك '+amt(pb.waste||0)+' • مصروف عام '+amt(pb.overhead||0)+' • نتيجة '+amt(contribution(pb)-(pb.waste||0)-(pb.overhead||0))+'</p><p>النتيجة مؤقتة لحد تحميل تكاليف كل الطلبات المسلّمة.</p>'+data.orders.filter(o=>o.state==='تم التسليم').map(o=>{const rows=journal.filter(e=>e.order===o.id);return '<p>'+esc(o.id)+' • '+(rows.some(e=>e.kind==='cost'&&!rows.some(r=>r.details.reverses===e.ref))?'مساهمة الطلب '+amt(contribution(sums(rows))):'تكلفة غير مكتملة')+'</p>';}).join('')+'</section><section class="panel"><h2>مستند جديد</h2>'+options('ledgerKind','الحركة',Object.entries(ledgerKinds))+'<form id="ledgerEntry">'+field('ref','مرجع المستند الفريد')+(['cost','remit','payRider','return','refund'].includes(ledgerKind)?options('id','الطلب',data.orders.map(o=>[o.id,o.id])):'')+forms[ledgerKind]()+'<button>تسجيل المستند التجريبي</button></form></section><section class="panel"><h2>سجل القيود</h2>'+period.slice().reverse().map(e=>'<details id="posting-'+esc(e.ref)+'"><summary>'+esc(e.ref)+' • '+esc(e.order||'عام')+'</summary><p>'+esc(e.at)+' • '+esc(e.actor)+'</p>'+e.lines.map(([k,n])=>'<p>'+esc(ledgerNames[k]||k)+' • '+(n>0?'مدين ':'دائن ')+amt(Math.abs(n))+'</p>').join('')+'<p>'+esc(JSON.stringify(e.details))+'</p></details>').join('')+'</section>';
 const riderRows=new Map(),invoiceRows=new Map();
 for(const e of journal){const rider=e.details.courier||'عهدة قديمة غير معيّنة';
 const change=e.lines.reduce((n,[k,v])=>n+(k==='courierCash'?v:0),0);if(change)riderRows.set(rider,(riderRows.get(rider)||0)+change);
 const payable=-e.lines.reduce((n,[k,v])=>n+(k==='supplierDue'?v:0),0);if(payable){const ref=e.details.invoice||e.details.reverses||e.ref;const prev=invoiceRows.get(ref)||{name:e.details.supplier||'مورد قديم غير معيّن',due:0};prev.due+=payable;invoiceRows.set(ref,prev);}}
 const detail='<details class="panel"><summary>عهد الطيارين وأرصدة فواتير الموردين</summary>'+Array.from(riderRows,([r,n])=>'<p>'+esc(r)+' · عهدة '+amt(n)+'</p>').join('')+Array.from(invoiceRows,([r,v])=>'<p>'+esc(v.name)+' · '+esc(r)+' · متبقٍ '+amt(v.due)+'</p>').join('')+'</details>';
 root.querySelector('#ledgerPeriod').closest('section').insertAdjacentHTML('afterend',detail);
 const ops=data.courierOps??{riders:[],assignments:[],reports:[]}, eligible=data.orders.filter(o=>(o.paymentMethod||'cod')==='cod'&&!['تم التسليم','ملغي'].includes(o.state)&&!ops.assignments.some(a=>a.order===o.id));
 const riders=ops.riders.map(r=>[r.code,r.code]), reportLabels={full:'تحصيل كامل بعهدة الطيار',different_amount:'مبلغ مختلف · يراجع الكاشير',failed:'التسليم تعذّر · يراجع الكاشير'};
 const courierBlock='<section class="panel"><h2>تحصيل الطيار برسالة واتساب</h2><p>اختبار محلي فقط. اكتب بيانات وهمية. المطابق يدخل العهدة، والخزنة لا تتغير إلا بتوريد الكاشير.</p><form id="registerCourier">'+courier+field('number','رقم واتساب دولي وهمي')+'<button>تسجيل طيار</button></form><form id="assignCourier">'+options('id','الطلب المؤهل',eligible.map(o=>[o.id,o.id]))+options('courier','الطيار المسجل',riders)+field('code','رقم طلب قصير (٤ إلى ٨ أرقام)')+'<button '+(!eligible.length||!riders.length?'disabled':'')+'>تعيين الطلب</button></form><form id="courierInbound">'+options('from','من رقم الطيار التجريبي',ops.riders.map(r=>[r.number,r.code]))+'<label>نص الرسالة<textarea name="message" required maxlength="240" placeholder="تم توصيل طلب ١٢٣٤، تم تحصيل ٣٠٠ جنيه"></textarea></label><button '+(!riders.length?'disabled':'')+'>حاكِ رسالة واردة</button></form><h3>التعيينات والبلاغات</h3>'+ops.assignments.map(a=>'<p><bdi>'+esc(a.code)+' · '+esc(a.order)+'</bdi> · '+esc(a.courier)+'</p>').join('')+ops.reports.slice().reverse().map(r=>'<p><bdi>'+esc(r.code)+'</bdi> · '+esc(r.courier)+' · '+reportLabels[r.kind]+(r.amount==null?'':' · أبلغ '+amt(r.amount)+' / المطلوب '+amt(r.expected))+'</p>').join('')+'</section>';
 const trace='<section class="panel"><h2>تتبّع حركة الفلوس</h2><form id="ledgerTrace">'+options('traceOrder','رقم الطلب',[['','كل الطلبات'],...data.orders.map(o=>[o.id,o.id])])+'<button>افتح حركات الطلب</button></form>'+(ledgerOrder?journal.filter(e=>e.order===ledgerOrder).map(e=>'<details><summary>'+esc(e.ref)+' · '+esc(e.at.slice(0,10))+'</summary>'+e.lines.map(([k,n])=>'<p>'+esc(ledgerNames[k]||k)+' · '+amt(Math.abs(n))+'</p>').join('')+(e.details.allocations||[]).map(part=>{const lot=lots.find(l=>l.ref===part.lot),inv=invoiceRows.get('doc:'+part.lot);return '<p>دفعة '+esc(part.lot)+' · '+esc(lot?.supplier||'')+' · تكلفة '+amt(part.cost)+' · مدفوع '+amt((lot?.cost||0)-(inv?.due??lot?.cost??0))+' · متبقٍ '+amt(inv?.due??lot?.cost)+'</p>';}).join('')+'</details>').join(''):'')+'</section>';
 root.insertAdjacentHTML('beforeend',courierBlock+trace);
 root.querySelector('[name=traceOrder]').value=ledgerOrder;
 root.querySelector('[name=ledgerKind]').value=ledgerKind;
}

async function submitLedger(e){const form=e.target;if(!['ledgerEntry','ledgerPeriod','ledgerTrace'].includes(form.id))return;e.preventDefault();const fields=Object.fromEntries(new FormData(form));if(form.id==='ledgerPeriod'){ledgerFrom=fields.from;ledgerTo=fields.to;renderLedger();return;}
 if(form.id==='ledgerTrace'){ledgerOrder=fields.traceOrder;renderLedger();return;}
 for(const k of ['amount','pack','rider','retained','quantity'])if(k in fields)fields[k]=Math.round(Number(fields[k])*(k==='quantity'?1000:100));
 try{await act('ledger',{...fields,kind:ledgerKind});}catch(err){notify(err.message);}
}
