function processRider(s,who,e,cmd,mutate){
 const [role,name]=actors[who]
 ensure(role==='rider'&&typeof e.messageId==='string'&&/^[a-zA-Z0-9._:-]{1,160}$/.test(e.messageId)&&typeof e.text==='string'&&e.text.trim()&&e.text.length<=280,'رسالة غير صالحة',403)
 const history=s.riderInbox??=[]
 const prior=history.find(r=>r.messageId===e.messageId)
 if(prior){
  ensure(prior.who===who&&prior.text===e.text,'تعارض في الرسالة')
  return {...prior.result,replayed:true}
 }
 const open=s.orders.filter(o=>o.ops.rider===name&&!o.closed&&!o.ops.refused&&(!o.paid||o.method==='cod'&&!o.ops.deposit))
 const balance=()=>money(open.filter(o=>o.method==='cod'&&o.paid&&!o.ops.deposit).reduce((a,o)=>a+o.price.total,0))
 const pending=()=>money(open.filter(o=>o.ops.claim&&!o.paid).reduce((a,o)=>a+o.price.total,0))
 const now=new Date().toISOString()
 const {action:a,id,amount}=cmd
 let reply='',code='ok',order=null
 const numbers=open.map(o=>'#'+o.id).join('، ')
 if(a==='orders')reply=numbers?'طلباتك '+numbers:'مفيش طلبات مفتوحة'
 else if(a==='balance')reply='عهدتك المعتمدة '+balance()+' ج، وتحت المراجعة '+pending()+' ج'
 else if(a==='close')reply=open.length?'راجع الطلبات المفتوحة قبل إقفال الوردية '+numbers:'مفيش طلبات مفتوحة. العهدة صفر.'
 else if(a==='unknown'){code='clarify';reply='للاستلام اكتب استلمت #رقم الطلب. للتحصيل اكتب حصلت والمبلغ بالجنيه ورقم الطلب.'}
 else if(!id&&open.length>1){code='choose';reply='أنهي طلب؟ ابعت نفس الرسالة ومعاها رقم الطلب '+numbers}
 else {
  const o=id?open.find(t=>t.id===id):open[0]
  if(!o){code='unavailable';reply='مفيش طلب متاح ليك بالبيانات دي.'}
  else{
   order=o.id
   const x=o.ops,p=o.price,m={action:a,id:order}
   if(a==='claim'){m.ref='WA-'+order;m.amount=amount}
   if(a==='refuse')m.reason='رفض العميل عند الباب'
   if(a==='claim'&&o.method!=='cod'){code='bank';reply='التحويل يراجعه الكاشير بس.'}
   else if(a==='claim'&&amount!==p.total){code='mismatch';reply='المبلغ مختلف. راجع الكاشير، مفيش تحصيل اتسجل.';x.alert='فرق تحصيل'}
   else{
    mutate(m,'rider-wa')
    reply={pickup:'استلمت الشنطة. الطلب دلوقتي في الطريق.',arrive:'سجّلنا وصولك.',deliver:o.method==='cod'?'تم التسليم. مطلوب '+money(p.total)+' جنيه. ابعت «حصلت '+money(p.total)+' جنيه #'+order+'».':'تم التسليم. التحويل في انتظار مراجعة الكاشير.',claim:'إقرارك بـ'+money(p.total)+' جنيه وصل للكاشير للمراجعة.',handover:'طلب التوريد وصل للكاشير. العهدة لسه '+balance()+' جنيه لحد الاعتماد.',refuse:'رجّع الشنطة للمخزن للفحص.',issue:'سجلنا مشكلة للمراجعة.',unreachable:'سجلنا محاولة التواصل.',unpaid:'المبلغ لسه مستحق، راجع الكاشير.'}[a]
   }
   reply='#'+order+' • '+reply
  }
 }
 const result={order,action:a,code,reply}
 history.push({messageId:e.messageId,who,text:e.text,result,at:now})
 s.outbox.push({to:who,text:reply,state:'local_only',at:Date.now()})
 return result
}
