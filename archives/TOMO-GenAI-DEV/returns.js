// Called inside transact. All amounts in piastres, all weights in grams.
function reverseOrder(s,m,o){
 check(o&&!o.closed,'طلب غير متاح')
 const x=o.ops,a=m.action,p=o.price,book=finance(s),r=o.returned
 const reason=()=>{check(typeof m.reason==='string'&&m.reason.trim()&&m.reason.length<=120,'اكتب السبب');return m.reason.trim()}
 function release(){
  for(const [sku,g] of Object.entries(o.items))s.stock[sku]+=Math.max(g,x.pending?.items[sku]||0)
  if(p.oid)s.offers.find(f=>f.id===p.oid).used--
  delete x.pending
 }
 if(a==='cancel'){
  check(o.status<2,'الطلب خرج للتوصيل')
  o.closed='ملغي';o.reason=reason();release();return
 }
 if(a==='refuse'){
  check(o.status===2&&!x.refused,'راجع حالة التوصيل')
  x.refused=reason();return
 }
 if(a==='receive'){
  check(o.status===2&&x.refused&&typeof m.fit==='boolean','راجع استلام المرتجع')
  release()
  if(!m.fit)for(const [sku,qty] of Object.entries(o.items))if(qty)operate(s,{action:'waste',sku,qty,ref:'LOSS-'+o.id+'-'+sku})
  journal(s,'failedDelivery',o.id,'failed:'+o.id,'المخزن',[['pack',x.pack],['rider',x.freight],['overhead',x.overhead],['payable',-x.pack-x.freight-x.overhead]],{fit:m.fit})
  o.closed='مرفوض عند الباب';return
 }
 check(o.paid&&o.status===3,'راجع التسليم والتحصيل أولا')
 if(a==='return'){
  check(!r&&m.items&&Object.keys(m.items).length&&Object.entries(m.items).every(([k,g])=>Object.hasOwn(o.items,k)&&Number.isInteger(g)&&g>0&&g<=o.items[k]),'راجع الكميات أو الطلب السابق')
  const base=value(m.items)
  const amount=Math.round((p.sub-p.off+p.fee)*base/p.sub)
  check(amount>0&&amount<=p.total-p.delivery-(p.gratuity||0),'قيمة غير صحيحة')
  o.returned={items:m.items,amount,reason:reason(),stage:'requested'};return
 }
 if(a==='deny'){
  check(r?.stage==='requested','لا يوجد طلب مفتوح')
  r.stage='denied';r.note=reason();return
 }
 if(a==='inspect'){
  check(r?.stage==='requested'&&typeof m.fit==='boolean','راجع حالة الفحص')
  let cost=0
  const parts=book.journal.find(e=>e.order===o.id&&e.kind==='invoice').details.parts
  if(m.fit)for(const [sku,qty] of Object.entries(r.items)){
   const original=parts.filter(t=>book.lots.find(l=>l.ref===t.lot).sku===sku).reduce((n,t)=>n+t.cost,0)
   const credit=Math.round(original*qty/o.items[sku])
   cost+=credit;s.stock[sku]+=qty
   book.lots.push({ref:'restock:'+o.id+':'+sku,sku,remaining:qty,value:credit})
  }
  // Unsaleable goods stay expensed in COGS, never deducted twice.
  journal(s,'return',o.id,'return:'+o.id,'المخزن',[['sales',r.amount],['refundDue',-r.amount],['stock',cost],['cogs',-cost]],{fit:m.fit,items:r.items})
  x.net+=cost-r.amount
  Object.assign(r,{stage:'due',fit:m.fit});return
 }
 check(a==='refund'&&r?.stage==='due'&&m.amount===r.amount,'راجع قيمة الرد المستحق')
 const cash=o.method==='cod',proof=String(m.ref||'').trim().toUpperCase()
 check(!cash||x.deposit,'ورّد العهدة كاملة قبل رد الكاش')
 check(/^[A-Z0-9_-]{3,35}$/.test(proof)&&!s.orders.some(t=>t.ops.claim===proof)&&!book.journal.some(e=>e.details.proof===proof),'مرجع مكرر أو غير صالح')
 journal(s,'refund',o.id,'refund:'+o.id,'الكاشير',[['refundDue',r.amount],[cash?'drawer':'bank',-r.amount]],{proof})
 r.stage='refunded'
}
