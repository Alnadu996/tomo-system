import {transact} from './engine.mjs'
const cost=items=>transact({},{action:'cost',items})
import {kitchen,classifyEgyptian} from './model.mjs'
import parse from './parser.cjs'
import {randomUUID} from 'node:crypto'
const normalize=s=>s.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,'.').replace(/\s+/g,' ')
export const understand=text=>classifyEgyptian(normalize(text))||'unknown'
export function converse({s,id,text,push,mutate,lines,summary,ensure,intent}){
 const raw=normalize(text)
 const chat=(s.chats??={})[id]??={items:{}}
 const say=t=>push(id,t)
 const active=s.drafts.find(d=>d.number===chat.code&&d.owner===id&&!d.used&&!d.void)
 function invalidate(){if(active)active.void=true;delete chat.code}
 if(/^موافق\s+L-|^اربط |^متابعة |^الغاء |^مرتجع |^الدفع L-|^اشكر الطيار L-/.test(raw))return false
 if(raw==='ابدأ من جديد'){invalidate();s.chats[id]={items:{}};say('نبدأ من الأول، تحب أجهزلك إيه؟');return true}
 if(raw==='موظف'){invalidate();chat.hold=true;say('وقّفت الطلب للمراجعة. اكتب «ابدأ من جديد» لو حبيت ترجع للبوت.');return true}
 if(chat.hold){say('الطلب متوقف للمراجعة.');return true}
 if(/^(موافق|تمام|اكد|أكد|ماشي|أيوه|ايوه)$/.test(raw)){
  ensure(false,active?'راجع المبلغ واستخدم صيغة الموافقة كاملة. '+summary(active):'لازم تراجع آخر فاتورة وتكتب الموافقة برقمها ومبلغها.');return true
 }
 let q=raw
 if(chat.tomato&&/^(ل?لسلطة|سلطة|جامدة|ل?لتسبيكة|تسبيكة|طرية)$/.test(raw)){
  q=chat.tomato.replace(/طماطم(?=\s*(?:[،,]|$|و\d))/g,/سلط|جامد/.test(raw)?'طماطم جامدة':'طماطم طرية')
 }
 if(/طماطم(?=\s*(?:[،,]|$|و\d))/.test(q)){
  invalidate();chat.tomato=q;say('الطماطم تحبها جامدة للسلطة ولا طرية للتسبيكة؟');return true
 }
 const addr=q.match(/^(?:العنوان|عنواني|انا في|أنا في)\s*[:：]?\s*(.+)$/)
 const pay={'كاش':'cod','انستاباي':'instapay','إنستاباي':'instapay','فودافون كاش':'vodafone'}[q]
 const tip=q.match(/^(?:شكر|اشكر الطيار) (0|5|10)$/)
 const parsed=parse({type:'customer',text:q.replace(/^(?:زود|ضيف|شيل) /,'')})
 const add=q.startsWith('زود ')||q.startsWith('ضيف '),remove=q.startsWith('شيل ')
 if(addr){
  if(!covered(addr[1])){
   invalidate();delete chat.addr;say(areaHint);return true
  }
  invalidate();chat.addr={name:'عميل واتساب',text:addr[1]}
 }else if(typeof pay==='string'){
  invalidate();chat.method=pay
 }else if(tip){
  invalidate();chat.gratuity=+tip[1]*100
 }else if(parsed.kind==='quote'||q==='ضيف المقادير'&&chat.recipe){
  const entries=parsed.kind==='quote'?parsed.items.map(i=>[i.sku,i.qty]):Object.entries(chat.recipe)
  const bag=add||remove||q==='ضيف المقادير'?{...chat.items}:{}
  for(const [k,g] of entries){
   const n=(bag[k]||0)+(remove?-g:g)
   ensure(n>=0&&n<=s.stock[k],'راجع الكمية، المتاح للصنف '+s.stock[k]+' جم')
   if(n)bag[k]=n;else delete bag[k]
  }
  invalidate();chat.items=bag;delete chat.tomato;delete chat.recipe
 }else if(['meal','light','fruit','soup'].includes(intent)||/هناكل|اطبخ|وجبة|شوربة/.test(q)){
  const count=Number(q.match(/(?:احنا |إحنا |لـ?\s*|^)(\d{1,2})(?!\d)/)?.[1]||(/اربعة|أربعة|أربع|اربع/.test(q)?4:0))
  const budget=Number(q.match(/(\d+)\s*(?:جنيه|ج$)/)?.[1]||0)
  if(!count||count>12){say('قولّي عددكم والميزانية، زي «شوربة ل٤ بـ٢٥٠ جنيه».');return true}
  const kind=/شوربة/.test(q)?'soup':intent
  for(const r of kitchen.filter(r=>kind==='meal'||kind==='unknown'||r.kind===kind)){
   const bag=Object.fromEntries(Object.entries(r.items).map(([k,v])=>[k==='tomato'?'tomato-soft':k,Math.round(count*v*1000)]))
   if(Object.keys(bag).some(k=>!s.stock[k]||s.stock[k]<bag[k]))continue
   const price=cost(bag)
   if(budget&&price>budget*100)continue
   chat.recipe=bag
   say('أرشّحلك '+r.name+' لـ'+count+' أفراد. '+lines(bag)+' • خضار الطبخة بس '+(price/100).toFixed(2)+' جنيه قبل التوصيل والخدمة. الحد الأدنى ٢٠٠ أصناف. من البيت '+r.pantry.join('، ')+' • '+r.steps.join(' ')+' اكتب «ضيف المقادير» لو حابب.');return true
  }
  say('مش لاقي وصفة متاحة بالمواصفات دي، تحب نغيّر الميزانية؟');return true
 }else if(q!=='السلة'){
  say(intent==='greet'?'أهلاً يا جارنا! ابعتلي الأصناف بالكميات، أو قولّي هناكل إيه النهارده؟':'اكتب الكمية والصنف زي «كيلو خيار»، وللتعديل اكتب زود أو شيل قبل الكمية.');return true
 }
 const sub=cost(chat.items)
 if(sub<pilotPricing.minimum){say((lines(chat.items)||'السلة فاضية')+' • فاضل '+((pilotPricing.minimum-sub)/100).toFixed(2)+' جنيه أصناف على الحد الأدنى. اكتب زود والكمية والصنف.');return true}
 if(!chat.addr){say(lines(chat.items)+' • اكتب «العنوان» وبعده مدينة بدر الحي الأول عمارة 12.');return true}
 if(!chat.method){say('تحب تدفع كاش، إنستاباي ولا فودافون كاش؟ التحويل بيراجعه الكاشير.');return true}
 if(q==='السلة'&&active&&active.exp>Date.now()){say(summary(active));return true}
 invalidate()
 mutate({action:'draft',key:randomUUID(),addr:chat.addr,items:chat.items,method:chat.method,gratuity:chat.gratuity||0},'wa')
 const d=s.drafts.at(-1);d.linked=true;chat.code=d.number
 say('توصيل '+chat.addr.text+' • '+summary(d)+' • الشكر اختياري، اكتب شكر 5 أو شكر 10 لتعديل الفاتورة.')
 return true
}
