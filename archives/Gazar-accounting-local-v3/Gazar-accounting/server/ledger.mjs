const centsOf = value => Math.round(Number(value)*100);
const finance = db => db.finance ??= {journal:[],lots:[]};
const legacyRider='عهدة قديمة غير معيّنة',legacySupplier='مورد قديم غير معيّن';
function party(value){const key=String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ');check(key.length>=2&&key.length<=60,'اكتب رمز الطرف التجريبي');return key;}
function orderRider(entries,requested){
 const active=entries.filter(e=>!e.details.reverses&&!entries.some(r=>r.details.reverses===e.ref));
 // A custody entry, including legacy unassigned cash, is authoritative. An
 // unassigned cost estimate before collection must not lock a new payment
 // into a legacy bucket; a named cost or fee payment still pins identity.
 const cash=active.find(e=>e.kind==='cash');
 const named=active.find(e=>['cost','remit','payRider'].includes(e.kind)&&e.details.courier&&e.details.courier!==legacyRider);
 const existing=cash?(cash.details.courier||legacyRider):(named?.details.courier||null);
 const code=requested?party(requested):existing||legacyRider;
 check(!existing||existing===code,'الطلب مسجل بعهدة طيار آخر',409);return code;
}
function ledgerCourier(db,id,entries,requested){
 const assigned=db.courierOps?.assignments.find(x=>x.order===id)?.courier;
 if(assigned&&requested)check(assigned===party(requested),'الطلب مخصص لطيار آخر',409);
 return orderRider(entries,assigned||requested);
}
function positive(value,allowZero=false){
 check(Number.isSafeInteger(value)&&value>=(allowZero?0:1)&&value<=1e9,'أدخل قيمة صحيحة ضمن النطاق');
 return value;
}
function journal(db,kind,order,ref,actor,lines,details={}){
 const book=finance(db);
 check(!book.journal.some(e=>e.ref===ref),'مستند مسجل بالفعل',409);
 check(lines.every(([,n])=>Number.isSafeInteger(n))&&lines.reduce((s,[,n])=>s+n,0)===0,'قيد غير متوازن');
 const e={kind,order,ref,actor,at:new Date().toISOString(),lines:lines.filter(([,n])=>n),details};
 book.journal.push(e);return e;
}
function automaticPost(db,a,who){
 const o=db.orders.find(o=>o.id===a.id);if(!o)return;
 if(a.op==='advance'&&o.state==='تم التسليم'){
  const due=centsOf(o.final),fee=centsOf(o.delivery),tip=centsOf(o.tip||0),discount=o.actualDiscount??o.estimateDiscount??0;
  journal(db,'invoice',o.id,'invoice:'+o.id,who,[['due',due],['discount',discount],['goods',-(due+discount-fee-tip)],['delivery',-fee],['tipsDue',-tip]],{event:a.eventId});
 }
 if(a.op==='cash'&&o.collected){
  const proof=String(a.proof||'').trim().toUpperCase();
  check(a.verified===true&&a.received===centsOf(o.final)&&/^[A-Z0-9-]{4,83}$/.test(proof),'راجع مبلغ التحصيل ومرجع إثبات الطيار',409);
  check(!finance(db).journal.some(e=>e.details.proof===proof),'إثبات التحصيل مستخدم',409);
  journal(db,'cash',o.id,'cash:'+o.id,who,[['courierCash',centsOf(o.final)],['due',-centsOf(o.final)]],{event:a.eventId,proof,received:a.received,courier:ledgerCourier(db,o.id,finance(db).journal.filter(e=>e.order===o.id),a.courier)});
 }
 if(a.op==='verifyTransfer'){
  const credit=o.credits.at(-1);journal(db,'transfer',o.id,'transfer:'+credit.method+':'+credit.reference,who,[['bank',credit.cents],['due',-credit.cents]],{event:a.eventId});
 }
}
function ledgerBalance(entries,account){return entries.flatMap(e=>e.lines).reduce((s,[k,n])=>s+(k===account?n:0),0);}
const resultAccounts=['goods','delivery','discount','cogs','pack','rider','returns','waste','overhead'];
function ledgerAction(db,who,a){
 check(who==='cashier','صلاحية الكاشير مطلوبة',403);
 const book=finance(db),kind=a.kind,ref=String(a.ref||'').trim();
 check(/^[\p{L}\p{N}_.-]{2,64}$/u.test(ref),'أدخل مرجع مستند فريد');
 const id=String(a.id||''),o=db.orders.find(x=>x.id===id),entries=book.journal.filter(e=>e.order===id);
 const post=(lines,details={})=>journal(db,kind,id,'doc:'+ref,who,lines,{...details,event:a.eventId});
 const globalKind=['purchase','waste','overhead','reverse','settleSupplier'].includes(kind);
 check(globalKind?!id:!!o,'اختار الطلب الصحيح');
 if(kind==='purchase'){
  const q=positive(a.quantity),cost=positive(a.amount);check(db.products.some(p=>p.id===a.item),'صنف غير معروف');
  book.lots.push({ref,item:a.item,quantity:q,remaining:q,cost,value:cost,supplier:a.supplier?party(a.supplier):legacySupplier});post([['stock',cost],['supplierDue',-cost]],{item:a.item,quantity:q,supplier:a.supplier?party(a.supplier):legacySupplier});return;
 }
 function allocate(lots,quantity){
  const allocations=[];let left=quantity;
  for(const lot of lots){if(!left)break;if(!lot.remaining)continue;
   const used=Math.min(left,lot.remaining),cost=used===lot.remaining?lot.value:Number((2n*BigInt(used)*BigInt(lot.value)+BigInt(lot.remaining))/(2n*BigInt(lot.remaining)));
   lot.remaining-=used;lot.value-=cost;left-=used;allocations.push({lot:lot.ref,used,cost});
  }
  check(left===0,'رصيد دفعات الشراء غير كافٍ',409);return allocations;
 }
 if(kind==='waste'){
  const parts=allocate(book.lots.filter(l=>l.ref===a.lot),positive(a.quantity)),cost=parts.reduce((s,l)=>s+l.cost,0);
  post([['waste',cost],['stock',-cost]],{allocations:parts});return;
 }
 if(kind==='cost'){
  check(entries.some(e=>e.kind==='invoice')&&!entries.some(e=>e.kind==='cost'&&!entries.some(r=>r.details.reverses===e.ref)),'يتطلب فاتورة تسليم لم تُكلّف سابقًا',409);
  const pack=positive(a.pack,true),rider=positive(a.rider,true);
  const parts=o.lines.flatMap(l=>allocate(book.lots.filter(x=>x.item===l.id),positive(Math.round((l.net??l.qty)*1000))));
  const cost=parts.reduce((s,l)=>s+l.cost,0);
  post([['cogs',cost],['stock',-cost],['pack',pack],['supplierDue',-pack],['rider',rider],['riderDue',-rider]],{allocations:parts,courier:ledgerCourier(db,id,entries,a.courier),supplier:a.supplier?party(a.supplier):legacySupplier});return;
 }
 if(kind==='remit'){
  const net=positive(a.amount,true),fee=positive(a.retained,true);
  check(net+fee>0&&net+fee<=ledgerBalance(entries,'courierCash')&&fee<=-ledgerBalance(entries,'riderDue'),'راجع العهدة وأجرة الطيار المتبقية',409);
  post([['till',net],['riderDue',fee],['courierCash',-net-fee]],{gross:net+fee,retained:fee,net,courier:ledgerCourier(db,id,entries,a.courier)});return;
 }
 if(kind==='payRider'){
  const courier=ledgerCourier(db,id,entries,a.courier),n=positive(a.amount);
  check(n<=-ledgerBalance(entries,'riderDue')&&['bank','till'].includes(a.account)&&ledgerBalance(book.journal,a.account)>=n,'راجع أجرة الطيار ورصيد مصدر السداد',409);
  post([['riderDue',n],[a.account,-n]],{courier});return;
 }
 if(kind==='return'){
  const n=positive(a.amount);check(entries.some(e=>e.kind==='invoice')&&n<=centsOf(o.final)-centsOf(o.tip||0)-ledgerBalance(entries,'returns'),'قيمة المرتجع تتجاوز الفاتورة',409);
  post([['returns',n],['due',-n]],{condition:'لا يعاد للمخزون تلقائياً'});return;
 }
 if(kind==='refund'){
  const n=positive(a.amount);check(entries.some(e=>e.kind==='return')&&n<=-ledgerBalance(entries,'due'),'لا يوجد رصيد دائن كافٍ للعميل',409);
  check(['bank','till'].includes(a.account)&&ledgerBalance(book.journal,a.account)>=n,'رصيد الصندوق أو البنك غير كافٍ',409);
  post([['due',n],[a.account,-n]]);return;
 }
 if(kind==='overhead'){const n=positive(a.amount);post([['overhead',n],['supplierDue',-n]],{supplier:a.supplier?party(a.supplier):legacySupplier});return;}
 if(kind==='settleSupplier'){
  const invoice=book.journal.find(e=>e.ref==='doc:'+a.original),supplier=party(a.supplier);
  check(invoice&&['purchase','cost','overhead'].includes(invoice.kind)&&(invoice.details.supplier||legacySupplier)===supplier,'مستند المورد غير مطابق',409);
  const linked=book.journal.filter(e=>e===invoice||e.details.invoice===invoice.ref||e.details.reverses===invoice.ref);
  const amount=positive(a.amount);
  check(amount<=-ledgerBalance(linked,'supplierDue')&&['bank','till'].includes(a.account)&&amount<=ledgerBalance(book.journal,a.account),'راجع رصيد الفاتورة ومصدر الدفع',409);
  post([['supplierDue',amount],[a.account,-amount]],{invoice:invoice.ref,supplier});return;
 }
 if(kind==='reverse'){
  const orig=book.journal.find(e=>e.ref==='doc:'+a.original);
  check(orig&&['overhead','return','refund','remit','cost','settleSupplier','payRider'].includes(orig.kind)&&!book.journal.some(e=>e.details.reverses===orig.ref),'لا يمكن عكس المستند',409);
  check(!book.journal.slice(book.journal.indexOf(orig)+1).some(e=>!e.details.reverses&&!book.journal.some(r=>r.details.reverses===e.ref)&&((orig.kind!=='cost'&&e.order===orig.order)||e.lines.some(([k])=>['till','bank'].includes(k)&&orig.lines.some(([j])=>j===k)))),'اعكس المستندات التابعة أولاً',409);
  check(!book.journal.some(e=>e.details.invoice===orig.ref&&!book.journal.some(r=>r.details.reverses===e.ref)),'اعكس تسوية المورد أولاً',409);
  if(orig.kind==='cost'){
   check(!book.journal.some(e=>e.order===orig.order&&['remit','payRider'].includes(e.kind)&&!book.journal.some(r=>r.details.reverses===e.ref)),'اعكس التوريدات المرتبطة أولاً',409);
   for(const part of orig.details.allocations){const lot=book.lots.find(l=>l.ref===part.lot);check(lot&&lot.remaining+part.used<=lot.quantity,'تعذر استرجاع دفعة المخزون',409);lot.remaining+=part.used;lot.value+=part.cost;}
  }
  journal(db,kind,orig.order,'doc:'+ref,who,orig.lines.map(([k,n])=>[k,-n]),{...orig.details,reverses:orig.ref,event:a.eventId});return;
 }
 check(false,'نوع غير معروف');
}
