<section data-n="القياس"><h2>لوحة المتابعة</h2><div id=tot></div>
<p>سجّل يوم واحد لكل منصة من إحصاءات اليوم، من غير تراكم. الخانة الفاضية مجهولة. استبعد الفريق من المقاييس القابلة للفصل. المشاهدات المجهولة تظل إجمالية. استخدم نفس الجهاز وصدّر نسخة احتياطية.</p>
<form id=form><div class=grid><label>تاريخ القاهرة<input type=date name=date required></label><label>المنصة<select name=net><option>فيسبوك</option><option>إنستجرام</option><option>تيك توك</option></select></label></div>
<div id=fields class=grid></div>
<label>تجربة اليوم ودليلها ونتيجة ٢٤ أو ٧٢ ساعة<textarea name=memo></textarea></label>
<label>طلبات بعد الجاهزية فقط • لكل طلب كود مجهول ومصدر الاكتشاف وقناة الطلب وصافي المساهمة بعد التكاليف وأول مرة أو تكرار<textarea name=orders></textarea></label>
<button>حفظ اليوم</button> <button type=button id=resetBtn>سجل جديد</button></form>
<div id=msg role=status></div>
<h3>سجل الأيام</h3><div id=historyRows></div><button id=backup>تصدير JSON</button><label>استرجاع نسخة من نفس اللوحة<input type=file accept=".json" id=restore></label>
<small>هدف ثانوي تجريبي خلال الشهر • ٢٠٠ مشاركة، ١٠٠ استفسار مستقل، ٢٠ ترشيح مثبت، و١٠ أسر مدفوعة بعد فتح بدر فقط. سجّل الأسرة مرة واحدة عبر كل القنوات واختر المصدر الأول. النسبة المحلية المستهدفة ٧٠٪ من العينة المعلومة فقط، وسجّل حجمها. لا تستنتج مكان الإقامة من الاسم. الإنفاق الإعلاني صفر.</small>
</section></main>
<footer>تومو • مسودات خاصة | لا اتصال مباشر بالحسابات أو نشر تلقائي</footer>
<script>
const $=x=>document.getElementById(x),sections=[...document.querySelectorAll('section')],key='tomo1000_v1',formEl=$('form')
function go(i){sections.forEach((s,j)=>{s.hidden=i!==j;document.querySelectorAll('nav button')[j].className=i===j?'on':''});scrollTo(0,0)}
sections.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s.dataset.n;b.onclick=()=>go(i);document.querySelector('nav').append(b)})
go(0)
const names='متابعات جديدة شاملة الفريق|إلغاء متابعة شامل الفريق|صافي الفريق المعلوم ±|مشاهدات|وصول عضوي|زيارات الحساب|حفظ|مشاركات|تعليقات مستقلة|رسائل جديدة مستقلة|استفسارات فريدة|ترشيحات موثقة|طلبات مدفوعة مسلّمة|أسر جديدة دفعت|طلبات تكرار|تفاعل الفريق|عينة متابعين معلومة المدينة|منهم بدر|منهم العاصمة|تكلفة هدايا وخصومات بالجنيه'.split('|')
$('fields').innerHTML=names.map((n,i)=>'<label>'+n+'<input type=number name=x'+i+' '+(i===2?'':'min=0 ')+(i<3?'required ':'')+(i===19?'step=.01':'')+'></label>').join('')
let rows=[]
try{rows=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
const a=(r,i)=>Number(r['x'+i]||0),sum=(i,rs=rows)=>rs.reduce((t,r)=>t+a(r,i),0),net=rs=>sum(0,rs)-sum(1,rs)-sum(2,rs),fmt=x=>Math.ceil(x).toLocaleString('en-US'),label=r=>r.date+' • '+r.net
function forecast(){
let rate=+$('v').value*+$('f').value/10000,remain=Math.max(0,1000-net(rows))+(+$('l').value)
$('forecast').textContent=rate>0&&['v','f','l'].every(k=>$(k).checkValidity()&&$(k).value)?fmt(remain/rate)+' مشاهدة تقريبًا ← '+fmt(remain*100/+$('f').value)+' زيارة ← '+remain+' متابعة إضافية قبل الإلغاءات المتوقعة.':'راجع النسب'
}
for(let k of ['v','f','l'])$(k).oninput=forecast
function draw(){
forecast()
let days=[...new Set(rows.map(r=>r.date))].sort(),h=$('historyRows'),t=$('tot')
t.innerHTML='<div class=stats><article>الصافي بعد الفريق المعلوم<b>'+net(rows)+'</b></article><article>المتبقي للألف<b>'+Math.max(0,1000-net(rows))+'</b></article></div>'
function line(s){let p=document.createElement('p');p.textContent=s;t.append(p)}
if(!rows.length)line('لسه مفيش أيام مسجلة. المطلوب في البداية ٣٤ متابعة صافية تقريبًا يوميًا.')
else{
let elapsed=1+(Date.parse(days.at(-1))-Date.parse(days[0]))/86400000
line('يوم '+elapsed+' من أول سجل • '+(elapsed<30?'المطلوب يوميًا '+fmt(Math.max(0,1000-net(rows))/(30-elapsed)):'انتهت فترة القياس الأولى'))
for(let n of formEl.elements.net.options){let rr=rows.filter(r=>r.net===n.value);line(n.value+' • '+(rr.length?net(rr)+' صافي خلال '+rr.length+' يوم مسجل':'بلا بيانات'))}
let week=rows.filter(r=>Date.parse(days.at(-1))-Date.parse(r.date)<7*86400000)
line(week.length===21?'متوسط آخر أسبوع '+(net(week)/7).toFixed(1)+' يوميًا. المتوقع عند يوم ٣٠ بنفس المعدل '+Math.round(net(rows)+Math.max(0,30-elapsed)*net(week)/7):'التوقع الأسبوعي يحتاج ٧ أيام متصلة لكل منصة بما فيها الأيام الصفرية.')
line('إجمالي الخانات المسجلة فقط. الوصول اليومي قد يكرر الشخص.')
for(let i=3;i<names.length;i++)if(rows.some(r=>r['x'+i]!==''))line(names[i]+' • '+sum(i))
if(sum(16))line('محلي من العينة '+((sum(17)+sum(18))*100/sum(16)).toFixed(1)+'٪')
}
h.replaceChildren()
rows.forEach(r=>{let p=document.createElement('p'),b=document.createElement('button');b.textContent=label(r)+' • مراجعة';b.onclick=()=>{for(let e of formEl.elements)if(e.name)e.value=r[e.name]||'';formEl.scrollIntoView()};p.append(b);h.append(p)})
}
function save(){draw();try{localStorage.setItem(key,JSON.stringify(rows));$('msg').textContent='اتحفظ محليًا'}catch{$('msg').textContent='صدّر نسخة قبل الإغلاق، الحفظ المؤقت فقط متاح'}setTimeout(()=>$('msg').textContent='',4000)}
formEl.onsubmit=e=>{e.preventDefault();let r=Object.fromEntries(new FormData(formEl));if(a(r,17)+a(r,18)>a(r,16)||a(r,13)+a(r,14)>a(r,12)||a(r,2)>a(r,0)||a(r,2)<-a(r,1))return alert('راجع العينة والطلبات وصافي الفريق');let i=rows.findIndex(x=>label(x)===label(r));if(i>=0){if(!confirm('تحديث سجل نفس اليوم والمنصة؟'))return;rows[i]=r}else rows.push(r);save();formEl.reset()}
$('resetBtn').onclick=()=>formEl.reset()
$('backup').onclick=()=>{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(rows)],{type:'application/json'}));link.download='Tomo-days.json';link.click()}
$('restore').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text());if(!Array.isArray(v)||!v.every(r=>/^\d{4}-\d\d-\d\d$/.test(r.date)&&['فيسبوك','إنستجرام','تيك توك'].includes(r.net)&&names.every((_,i)=>Number.isFinite(+r['x'+i])))||new Set(v.map(label)).size!==v.length)throw Error();if(confirm('استبدال السجل الحالي بالنسخة؟')){rows=v;save()}}catch{alert('ملف غير صالح')}}
draw()
</script></html>
