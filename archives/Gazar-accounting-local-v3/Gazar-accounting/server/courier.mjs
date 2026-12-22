// Local inbound rehearsal only. The worker never exposes this route in hosted mode.
const courierBook=db=>db.courierOps??={riders:[],assignments:[],reports:[]};
const digits=s=>s.normalize('NFKC').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)<1776?1632:1776)));
const courierNumber=s=>{
 const n=digits(String(s??'')).trim().replace(/^\+/,'');
 check(/^[1-9][0-9]{7,14}$/.test(n),'اكتب رقم واتساب دولي صحيح');return n;
};
function courierManage(db,who,a){
 check(who==='cashier','صلاحية الكاشير مطلوبة',403);
 const book=courierBook(db);
 if(a.op==='registerCourier'){
  const code=party(a.courier),number=courierNumber(a.number);
  check(!book.riders.some(r=>r.code===code||r.number===number),'رقم أو رمز الطيار مسجل',409);
  book.riders.push({code,number,actor:who,at:new Date().toISOString()});return {ok:true};
 }
 const o=orderFor(db,who,a.id),rider=book.riders.find(r=>r.code===a.courier);
 check(rider,'الطيار غير مسجل',409);
 const code=digits(String(a.code??'')).trim();
 check(/^[0-9]{4,8}$/.test(code),'اكتب رقم طلب قصيرًا من ٤ إلى ٨ أرقام');
 check(states.slice(0,4).includes(o.state)&&(o.paymentMethod||'cod')==='cod','التعيين متاح لطلب نقدي غير مسلّم',409);
 check(!book.assignments.some(x=>x.code===code||x.order===o.id),'الطلب أو الرقم القصير مرتبط بالفعل',409);
 orderRider(finance(db).journal.filter(e=>e.order===o.id),rider.code);
 book.assignments.push({order:o.id,code,courier:rider.code,actor:who,at:new Date().toISOString()});return {orderId:o.id,code};
}
function courierIncoming(db,a){
 const book=courierBook(db),sender=courierNumber(a.from),rider=book.riders.find(r=>r.number===sender);
 check(rider,'رقم طيار غير مسجل',403);
 check(typeof a.message==='string'&&a.message.length<=240,'الرسالة غير واضحة');
 const input=digits(a.message).trim().replace(/[ \t]+/g,' ').replace(/\s*[،,؛;]\s*/g,'، ').replace(/[.。]$/,'');
 const delivery=/^(?:تم (?:توصيل|تسليم)|سلّ?مت) طلب (?:رقم )?(\d{4,8})(?:،)? (?:و ?)?تم تحصيل (\d{1,7}(?:[.٫]\d{1,2})?) جنيه(?:ًا|ا)?$/u.exec(input);
 const failure=/^(?:لم يتم (?:توصيل|تسليم)|تعذر (?:توصيل|تسليم)|الطلب لم يتسلم) طلب (?:رقم )?(\d{4,8})$/u.exec(input);
 check(delivery||failure,'الرسالة غير واضحة. اذكر رقم طلب واحد ومبلغ التحصيل، أو اذكر أن التسليم تعذّر.',422);
 const code=(delivery||failure)[1],assignment=book.assignments.find(x=>x.code===code);
 check(assignment?.courier===rider.code,'الطلب غير مخصص لهذا الطيار',403);
 const o=db.orders.find(x=>x.id===assignment.order);
 check(o&&(o.paymentMethod||'cod')==='cod'&&!o.pending&&!o.reviewNeeded&&o.final!=null&&!['pending','buyer'].includes(o.referralReview),'الطلب غير جاهز للتحصيل',409);
 const amount=delivery?centsOf(delivery[2].replace('٫','.')):null,expected=centsOf(o.final),kind=failure?'failed':amount===expected?'full':'different_amount';
 const prior=book.reports.find(x=>x.order===o.id&&x.kind===kind&&x.amount===amount);
 if(prior)return {orderId:o.id,result:kind,alreadyRecorded:true};
 check(o.state===states[3]&&!o.collected,'الطلب ليس في الطريق أو التحصيل مسجل بالفعل',409);
 const actor='courier:'+rider.code, audit={order:o.id,code,courier:rider.code,kind,amount,expected,event:a.eventId,at:new Date().toISOString()};
 if(kind==='full'){
  const proof='WA-'+a.eventId.toUpperCase();
  // Reuse the normal invoice/collection rules without treating cash as till funds.
  const advance={op:'advance',id:o.id,revision:o.revision,eventId:a.eventId};
  mutate(db,'cashier','web',advance);automaticPost(db,advance,actor);
  const cash={op:'cash',id:o.id,revision:o.revision,eventId:a.eventId,verified:true,received:amount,proof,courier:rider.code};
  mutate(db,'cashier','web',cash);automaticPost(db,cash,actor);
 }
 book.reports.push(audit);
 return {orderId:o.id,result:kind,alreadyRecorded:false};
}
