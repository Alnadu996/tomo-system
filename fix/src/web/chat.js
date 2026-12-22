// Local Egyptian shopping vocabulary. Only confirmed quantities reach the existing checkout.
const talk=(()=>{
const dict={'طماطم':'tomato-firm','طماطم تسبيك':'tomato-soft','طماطم للتسبيك':'tomato-soft','طماطم للسلطه':'tomato-firm','بطاطس':'potato','بطاطا بيضا':'potato','خيار':'cucumber','بصل':'onion','برتقال':'orange','موز':'banana','جزر':'carrot','كوسه':'zucchini'}
const itemRx=()=>new RegExp('(?:^|[ ،,])و?(?:ال)?('+Object.keys(dict).sort((a,b)=>b.length-a.length).join('|')+')(?=$|[ ،,])','g')
const words={'واحد':'1','اتنين':'2','اثنين':'2','تلاته':'3','تلات':'3','ثلاثه':'3','ثلاث':'3','اربعه':'4','اربع':'4','خمسه':'5','خمس':'5','سته':'6','ست':'6','سبعه':'7','سبع':'7','تمانيه':'8','تسعه':'9','عشره':'10','ميتين':'200','تلتميه':'300','تلاتميه':'300','ميه':'100','كيلوين':'2 كيلو','كيلوجرام':'كيلو','ونص':'ونص'}
function norm(s){
 return s.toLowerCase().replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْـ]/g,'').replace(/[؟?!]+/g,' ').replace(/٫/g,'.').replace(/([لب])(?=\d)/g,'$1 ').replace(/(\d)([ا-ي])/g,'$1 $2').replace(/(^| )(ل|ب|و)?([ا-ي]+)/g,(m,b,p,w)=>Object.hasOwn(words,w)?b+(p?p+' ':'')+words[w]:Object.hasOwn(words,m.trim())?b+words[m.trim()]:m).replace(/\s+/g,' ').trim()
}
const fresh=()=>({count:0,limit:0,kind:"",avoid:[],skip:[],lines:[],draft:null,dish:null,ask:'',base:'',extra:[],requested:null})
let c=fresh()
const quoteFor=items=>{const prev=bag;try{bag=items;return price()}finally{bag=prev}}
const short=items=>Object.keys(items).find(k=>items[k]>by(k).available)
const inPlan=(k)=>!(k.startsWith('tomato')&&c.avoid.includes('tomato-firm'))&&!c.avoid.includes(k)&&!c.skip.includes(k)&&!(k.startsWith('tomato')&&c.skip.includes('tomato-firm'))
function meal(i){
 const out={...bag}
 for(const [name,v] of Object.entries(kitchen[i].items)){
  const k=name==='tomato'?(i===2?'tomato-firm':'tomato-soft'):name
  if(inPlan(k))out[k]=Math.max(out[k]||0,Math.round(c.count*v*1000))
 }
 return out
}
function suggest(rotate=false){
 if(!c.count){c.draft=null;c.ask='people';return say('هتاكلوا كام واحد؟ من ١ لـ ١٢.')}
 if(!c.limit){c.draft=null;c.ask='budget';return say('معاك كام جنيه للشروة كلها بالتوصيل؟')}
 c.ask=''
 const options=kitchen.map((r,i)=>({r,i,it:meal(i)})).filter(({r,i})=>!c.avoid.some(k=>Object.hasOwn(r.items,k)||(k.startsWith('tomato')&&r.items.tomato)))
 const possible=options.filter(x=>!short(x.it))
 const kind=x=>x.r.kind||(x.i===2?'light':'hot')
 const score=x=>(x.i===c.requested?1000:0)+(c.kind&&c.kind===kind(x)?100:0)+(c.limit<22000?-value(x.it)/10000:0)
 possible.sort((a,b)=>score(b)-score(a))
 const fit=possible.filter(x=>!value(x.it)||quoteFor(x.it).total<=c.limit)
 if(!fit.length){c.draft=null;return say(possible.length?'ميزانيتك أقل من تكلفة الاختيارات المتاحة مع السلة والتوصيل. جرّب عدد أو ميزانية تانية.':'في مكوّن مش متوفر بالكمية دي. جرّب أكلة تانية.')}
 const pos=fit.findIndex(x=>x.i===c.dish)
 const picked=rotate?fit[(pos+1)%fit.length]:fit[0]
 const alt=c.requested!==null&&picked.i!==c.requested
 c.choices=fit.filter(x=>x.i!==picked.i).slice(0,3).map(x=>x.i)
 c.dish=picked.i
 const r=kitchen[picked.i]
 preview(picked.it,(alt?'الاختيار الأول مش مناسب للمتاح أو الميزانية. ':'')+'أرشّح لك '+r.name+' لـ '+c.count+' أفراد. حسبت اللي في السلة واللي عندك في البيت. من عندك كمان '+r.pantry.join('، ')+'.')
}
function topup(){
 const out={...c.draft},opts=['banana','orange','carrot','cucumber','potato','tomato-firm'].filter(k=>inPlan(k)&&!out[k])
 for(let round=0;round<3;round++)for(const k of opts){
  if(value(out)>=20000)return null
  for(const g of [1000,750,500,250]){
   const next={...out,[k]:(out[k]||0)+g}
   if(!short(next)&&(!c.limit||quoteFor(next).total<=c.limit)){
    Object.assign(out,next);if(value(out)>=20000)return out
    break
   }
  }
 }
 return null
}
function preview(items,text){
 const k=short(items)
 if(k){c.draft=null;return say('المتاح من '+by(k).name+' '+wt(by(k).available)+' بس. قلّل الكمية أو اختار صنف تاني. السلة زي ما هي.')}
 c.draft=items;c.base=JSON.stringify(bag);c.price=quoteFor(items);c.extra=value(items)>0&&value(items)<20000?topup():null
 say(text)
}
function say(text){c.lines.push({text});c.lines=c.lines.slice(-16);paint();tomoActor.pose('nod')}
function apply(){
 if(!c.draft)return say('قولّي الأول عايز إيه.')
 if(c.base!==JSON.stringify(bag)){c.draft=null;return say('السلة اتغيّرت. قولّي طلبك تاني عشان أحسبه صح.')}
 if(short(c.draft)){c.draft=null;return say('المخزون اتغيّر. راجع الكمية معايا تاني.')}
 if(JSON.stringify(c.price)!==JSON.stringify(quoteFor(c.draft)))return preview(c.draft,'العرض اتغيّر. راجع الإجمالي الجديد الأول.')
 if(c.limit&&value(c.draft)&&c.price.total>c.limit)return say('ده فوق ميزانيتك. قلّل الكمية أو غيّر الميزانية.')
 bag={...c.draft};state.chatBasket=JSON.stringify(bag);c.draft=null;c.dish=null;c.requested=null;draw()
 say(sum()?'ظبّطت السلة. '+(sum()<20000?'فاضل '+fmt(20000-sum())+' للحد الأدنى.':'راجعها واختار طريقة الدفع قبل التأكيد.'):'شلت الأصناف من السلة.')
}
function qty(s){
 if(/تلات ارباع|3 ارباع/.test(s))return 750
 if(/ربع/.test(s))return 250
 if(/كيلو و?نص/.test(s))return 1500
 if(/نص|نصف/.test(s))return 500
 const m=s.match(/(\d+(?:\.\d+)?)\s*(جرام|جم|كيلو|كجم|ك)?/)
 return m?Math.round(+m[1]*(['جم','جرام'].includes(m[2])?1:1000)):/كيلو/.test(s)?1000:0
}
function send(raw,parsed=raw){
 if(!raw.trim())return
 c.lines.push({text:raw,user:true})
 const s=norm(parsed).replace(/مائتين|مئتين|ميتين/g,'200').replace(/تلتميه|ثلاثميه/g,'300').replace(/(200|300|400) و?خمسين/g,(_,v)=>String(+v+50)).replace(/[،,]/g,' '),matches=[...s.matchAll(itemRx())],keys=matches.map(m=>dict[m[1]])
 const intent=classifyEgyptian(s.replace(itemRx(),' ').replace(/\d+/g,' ').trim())
 if(intent==='greet'&&!keys.length&&!/\d/.test(s))return say('يا أهلاً بيك! نختار أكلة على قد الميزانية ولا أظبّط لك الشروة؟')
 const money=s.match(/(\d+(?:\.\d+)?)\s*(?:جنيه|ج(?: |$))/)||s.match(/(?:معايا|ميزانيتي|ميزانيه|بحدود|حدود|بكتير|اخري|سقف|معانا|ب)\s*(\d+)/)
 const n=s.match(/(\d+)\s*(?:افراد|اشخاص|فرد|واحد|ناس|نفر|بني ادمين|اشخاص|شخص|كبار)/)||s.match(/(?:احنا|(?:^| )ل|عددنا|يكفي|يكفو|هنبقي|يكفينا|لينا)\s*(\d+)(?![\d.])/)
 const count=n?+n[1]:/شخصين|انا ومراتي|انا وجوزي|احنا الاتنين|فردين/.test(s)?2:/لوحدي|لنفسي/.test(s)?1:c.ask==='people'&&/^\d+$/.test(s)?+s:null
 const limit=money?+money[1]:c.ask==='budget'&&/^\d+$/.test(s)?+s:null
 if(count!==null){if(count<1||count>12)return say('اختار من ١ لحد ١٢ فرد.');c.count=count}
 if(limit!==null){if(!limit||limit>100000)return say('اكتب ميزانية بالجنيه من ١ لحد ١٠٠٠٠٠.');c.limit=Math.round(limit*100)}
 if(intent==='track'||/طلبي فين|فين طلبي|تتبع|حاله الطلب/.test(s)){
  const o=state.orders[0];return say(o?'آخر طلب في المعاينة #'+o.id+' • '+statusNames[o.status]+' • '+fmt(o.price.total)+(o.paid?' مدفوع':' لسه مش مدفوع'):'لسه مفيش طلبات.')
 }
 if((intent==='price'||/بكام|سعر|متاح|عندكم|موجود/.test(s))&&keys.length&& !/عندي|عندنا/.test(s))return say(keys.map(k=>by(k).name+' الكيلو بـ '+fmt(by(k).sell)+'، المتاح '+wt(by(k).available)).join(' • '))
 if(/^(ايوه|اه|تمام|ضيفها|ضيفهم|ضيف للسله|موافق|حطهم في السله)$/.test(s))return apply()
 if(/^(الغاء|لا|بلاش|الغي الاقتراح)$/.test(s)){c.draft=null;c.dish=null;return say('تمام، السلة زي ما هي.')}
 if(/(?:تفاح|عنب|فراوله|مانجا|مانجو|ليمون|خس|فلفل|باذنجان|بطيخ|فراخ|لحمه)/.test(s)&&!/(عندي|من غير|غدا|وجبه)/.test(s))return say('في صنف مش موجود عندي. المتاح دلوقتي بطاطس وطماطم وبصل وخيار وجزر وكوسة وموز وبرتقال. راجع طلبك تاني.')
 const pantry=s.match(/(?:عندي|عندنا|في التلاجه) (.+)/)||((intent==='pantry'||/عندي|عندنا/.test(s))&&keys.length?[s,s]:null)
 const excluding=s.match(/(?:من غير|بدون|بلاش|مش بحب|مش عايز|مش عاوز) (.+)/)
 if(excluding)for(const m of excluding[1].matchAll(itemRx()))c.avoid.push(dict[m[1]])
 const kind=/شورب|تدف|البرد|بردان/.test(s)?'soup':/تحليه|نحلي|مسكره|فواكه/.test(s)?'fruit':/خفيف|سريع|من غير طبخ|من غير نار/.test(s)?'light':['soup','light','fruit'].includes(intent)&&!keys.length?intent:''
 if(kind){c.kind=kind;c.requested=null;c.dish=null}
 if(pantry)for(const m of pantry[1].matchAll(itemRx()))c.skip.push(dict[m[1]])
 const specific=kitchen.findIndex(r=>s.includes(norm(r.name)))
 if(specific>=0)c.requested=specific
 else if(/صينيه بطاطس/.test(s))c.requested=0
 const rotate=intent==='other'||/غيرها|تانيه|بديل/.test(s)
 if(rotate)c.requested=null
 if(kind||rotate||(!keys.length&&intent==='meal'&&limit===null)||excluding&&c.dish!==null&&count===null)return suggest(rotate)
 if(specific>=0||count!==null||/غدا|غداء|غدي|نتغدي|ناكل|وجبه|اكله|اقترح|وصفه|تانيه|غيرها|اطبخ/.test(s)||limit!==null&&!c.draft||pantry&&c.dish!==null)return suggest(/غيرها|تانيه|بديل/.test(s))
 if(limit!==null&&c.draft)return preview(c.draft,'حسبتها بالميزانية الجديدة.')
 if(/السله|سلتي/.test(s)&&!keys.length){if(sum())return cart();return say('السلة فاضية. قولّي الأصناف والكميات.')}
 if(c.awaiting&&qty(s)&&!keys.length){
   const key=c.awaiting;c.awaiting=null
   const out={...(c.draft||bag)}
   out[key]=(out[key]||0)+qty(s)
   return preview(out,'راجع الكمية قبل الإضافة.')
 }
 c.awaiting=null
 if(!keys.length)return say('جرّب تقول «عايز كيلو موز ونص كيلو خيار» أو «غدا لـ ٤ أفراد بـ ٣٠٠ جنيه».')
 const removing=intent==='remove'||/شيل|احذف|امسح|بلاش|من غير/.test(s),set=/خلي|عدل/.test(s)
 const out={...(c.draft||bag)}
 if(/و(?:شيل|زود|ضيف|احذف)/.test(s)&&removing&&/زود|ضيف/.test(s))return say('خلّينا نعدّل حاجة واحدة كل مرة. قولّي الأول أشيل إيه.')
 for(let i=0;i<matches.length;i++){
  const m=matches[i],k=keys[i],last=matches[i-1]
  const prefix=s.slice(last?last.index+last[0].length:0,m.index)
  const g=qty(prefix)||(!matches[i+1]?qty(s.slice(m.index+m[0].length)):0)
  if(!g&&!removing){if(keys.length===1)c.awaiting=k;return say(keys.length===1?'محتاج كام من '+by(k).name+'؟':'حدّد كمية كل صنف في نفس الرسالة، زي كيلو موز ونص كيلو خيار.')}
  if(removing){out[k]=Math.max(0,(out[k]||0)-(g||out[k]||0));if(!out[k])delete out[k]}
  else out[k]=(set?0:out[k]||0)+g
 }
 preview(out,'دي السلة بعد التعديل. راجع الكميات قبل ما تضيفها.')
}
function planCard(){
 if(!c.draft)return ''
 const p=c.price,over=c.limit&&p.total>c.limit&&p.sub
 return '<section class="basketTalk">'+(c.dish>2?'<div class="mealTalk">'+Object.keys(kitchen[c.dish].items).map(k=>pic(by(k==='tomato'?'tomato-soft':k))).join('')+'<b>'+kitchen[c.dish].name+'</b></div>':c.dish!==null?'<div class="foodTalk" style="background-position:'+ [0,100,50][c.dish]+'% center"><b>'+kitchen[c.dish].name+'</b></div>':'')+
 '<div class=summaryTalk><b>السلة المقترحة</b>'+Object.entries(c.draft).map(([k,g])=>'<div class=partTalk>'+pic(by(k))+'<span>'+by(k).name+'<small>'+wt(g)+'</small></span><b>'+fmt(Math.round(g*by(k).sell/1000))+'</b></div>').join('')+
 (p.sub?row('الأصناف',p.sub)+(p.off?row('خصم '+esc(p.offer),-p.off):'')+row('خدمة ١٫٥٪ وتوصيل',p.fee+p.delivery)+row('الإجمالي قبل شكر الطيّار',p.total):'<p>السلة هتبقى فاضية.</p>')+
 (over?'<p>أعلى من ميزانيتك بـ '+fmt(p.total-c.limit)+'</p>':'')+
 (p.sub<20000?'<p>فاضل '+fmt(20000-p.sub)+' أصناف للحد الأدنى قبل الخصم.</p>'+(c.extra?'<button class=optTalk onclick="talk.more()">شوف اقتراح لتكملة الشروة بـ '+fmt(quoteFor(c.extra).total)+' شامل التوصيل</button>':c.limit?'مفيش تكملة متاحة في حدود الميزانية دي.':''):'')+
 (!over?action('اعتمد التعديل في السلة','talk.apply()'):'')+
 (c.dish!==null?'<details><summary>طريقة التحضير</summary>'+kitchen[c.dish].steps.map(v=>'<p>'+v+'</p>').join('')+'</details><div class=promptsTalk>'+c.choices.map(i=>'<button onclick="talk.send(this.textContent)">'+kitchen[i].name+'</button>').join('')+'</div>':'')+'</div></section>'
}
function body(){
 const quick=c.ask==='people'?['٢ أفراد','٤ أفراد','٦ أفراد']:c.ask==='budget'?['٢٥٠ جنيه','٣٠٠ جنيه','٤٠٠ جنيه']:c.draft?['زود كيلو موز','شيل البصل','أكلة تانية','إلغاء']:['حاجة تدفينا في البرد لـ ٤ بـ ٣٠٠ جنيه','تحلية خفيفة لشخصين بـ ٢٥٠ جنيه','غدا لـ ٤ أفراد بـ ٣٠٠ جنيه','كيلو موز ونص كيلو خيار','الطماطم بكام؟','طلبي فين؟']
 return '<div class=botTalk>أهلاً، أنا تومو! هنطبخ إيه النهارده؟ قولّي معاك كام وهتاكلوا كام واحد، أو اكتب شروتك على طول.</div>'+
 c.lines.map(l=>'<div class="'+(l.user?'userTalk':'botTalk')+'">'+esc(l.text)+'</div>').join('')+planCard()+
 (!c.draft&&sum()?action('راجع السلة · '+fmt(price().total),'cart()'):'')+
 '<div class=promptsTalk>'+quick.map(q=>'<button onclick="talk.send(this.textContent)">'+q+'</button>').join('')+'</div>'
}
function scroll(){
 const box=$('logTalk');if(!box)return
 const last=[...box.querySelectorAll('.botTalk')].pop()
 box.scrollTop=c.draft&&last?last.offsetTop-6:box.scrollHeight
}
function paint(){if($('logTalk')){$('logTalk').innerHTML=body();$('metaTalk').textContent=meta();scroll()}}
function meta(){return [c.count?c.count+' أفراد':'',c.limit?fmt(c.limit):''].filter(Boolean).join(' · ')||(usingCloud?'١٥ وصفة · OpenAI':'١٥ وصفة · فهم محلي للمصري')}
let cloudAvailable=false,usingCloud=false,running=false
async function ask(raw){
 if(!usingCloud||!cloudAvailable)return send(raw)
 if(running||!raw.trim())return
 const session=c
 running=true
 const f=document.querySelector('.sendTalk')
 if(f){f.inert=true;f.querySelector('button').textContent='بفهمك…'}
 try{
  const r=await fetch('/api/language',{method:'POST',headers:{'X-Tomo':'language','Content-Type':'application/json'},body:JSON.stringify({text:raw})})
  const v=await r.json()
  if(c!==session)return
  if(v.mode==='clarify'){c.lines.push({text:raw,user:true});return say(v.text)}
  if(v.mode!=='request')throw Error()
  if(/^(ايوه|اه|تمام|ضيفها|ضيفهم|ضيف للسله|موافق|حطهم في السله)$/.test(norm(v.text)))return say('دوس على زر اعتماد التعديل بنفسك عشان تتأكد من الكميات.')
  send(raw,v.text)
 }catch{if(c===session){c.lines.push({text:'الفهم الخارجي مش متاح دلوقتي، هجرّب محليًا.'});send(raw)}}
 finally{running=false;if(f){f.inert=false;f.querySelector('button').textContent='ابعت'}}
}
function available(){
 const el=$('cloudCheck')
 if(el)el.hidden=!cloudAvailable
}
function page(){
 fetch('/api/language').then(r=>r.json()).then(v=>{cloudAvailable=v.active===true;available()}).catch(()=>{})
 requestAnimationFrame(scroll)
 return '<div class=chatTalk><header class=headTalk><div class=actor>'+tomoActor.face+'</div><div><b>دردش مع تومو</b><small id=metaTalk>'+meta()+'</small></div><button onclick="talk.reset()">من الأول</button></header><label id=cloudCheck hidden><input type=checkbox '+(usingCloud?'checked':'')+' onchange="talk.cloud(this.checked)"> إرسال نص الرسالة لـ OpenAI لتحسين الفهم</label><div id=logTalk role=log>'+body()+'</div><form class=sendTalk onsubmit="event.preventDefault();talk.ask(this.elements.message.value);this.reset()"><input name=message maxlength=220 autocomplete=off aria-label="رسالتك لتومو" placeholder="اكتب هنا يا شيف…" required><button>ابعت</button></form></div>'
}
return {page,send,ask,cloud(on){usingCloud=on;paint()},apply,more(){if(c.extra)preview(c.extra,'دي تكملة اختيارية للبيت، مش كلها مطلوبة للوصفة.')},reset(){c=fresh();paint()}}
})()
