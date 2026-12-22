const finance = db => db.finance ??= {journal:[],lots:[]};
function journal(db,kind,order,ref,actor,lines,details={}){
 const book=finance(db);
 check(!book.journal.some(e=>e.ref===ref),'مستند مسجل بالفعل',409);
 check(lines.every(([,n])=>Number.isSafeInteger(n))&&lines.reduce((s,[,n])=>s+n,0)===0,'قيد غير متوازن');
 const e={kind,order,ref,actor,at:new Date().toISOString(),lines:lines.filter(([,n])=>n),details};
 book.journal.push(e);return e;
}
function ledgerBalance(entries,account){return entries.flatMap(e=>e.lines).reduce((s,[k,n])=>s+(k===account?n:0),0);}
 function allocate(lots,quantity){
  const allocations=[];let left=quantity;
  for(const lot of lots){if(!left)break;if(!lot.remaining)continue;
   const used=Math.min(left,lot.remaining),cost=used===lot.remaining?lot.value:Number((2n*BigInt(used)*BigInt(lot.value)+BigInt(lot.remaining))/(2n*BigInt(lot.remaining)));
   lot.remaining-=used;lot.value-=cost;left-=used;allocations.push({lot:lot.ref,used,cost});
  }
  check(left===0,'رصيد دفعات الشراء غير كافٍ',409);return allocations;
 }
// Journal, balances and FIFO allocation adapted from Gazar-accounting/server/ledger.mjs
function check(ok,msg){if(!ok)throw new Error(msg)}
function operate(s,m,o){
 const book=finance(s), money=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000000
 const proof=typeof m.ref==='string'?m.ref.trim().toUpperCase():''
 const requireProof=()=>check(proof.length>=3&&proof.length<=35&&!s.orders.some(t=>t.ref===proof||t.ops?.claim===proof||t.ops?.deposit===proof)&&!book.journal.some(e=>e.details.proof===proof),'اكتب مرجع جديد من ٣ حروف أو أكتر')
 function lot(sku,qty,cost,ref){
  book.lots.push({ref,sku,remaining:qty,value:cost})
  journal(s,'purchase',null,ref,'المخزن',[['stock',cost],['supplier',-cost]],{sku,qty,proof:ref=== 'buy:'+proof?proof:''})
 }
 if(!book.open){
  const costs=[2000,1800,2700,2000,2400,1600,1300,2200,2100]
  list.forEach(({sku},i)=>lot(sku,s.stock[sku],Math.round(costs[i]*s.stock[sku]/1000),'open:'+sku))
  book.open=true
 }
 if(m.action==='place')return
 if(['buy','waste'].includes(m.action)){
  requireProof()
  const {sku,qty,amount}=m
  check(by(sku)&&Number.isInteger(qty)&&qty>0&&qty<=50000,'راجع الوزن')
  if(m.action==='buy'){
   check(money(amount)&&amount>0&&s.stock[sku]+qty<=50000,'راجع التكلفة والحد الأقصى ٥٠ كجم')
   lot(sku,qty,amount,'buy:'+proof);s.stock[sku]+=qty
  }else{
   check(qty<=s.stock[sku],'الهالك أكبر من المتاح')
   const parts=allocate(book.lots.filter(l=>l.sku===sku),qty),cost=parts.reduce((a,l)=>a+l.cost,0)
   s.stock[sku]-=qty
   journal(s,'waste',null,'waste:'+proof,'المخزن',[['waste',cost],['stock',-cost]],{sku,qty,proof,parts})
  }
  return
 }
 const x=o.ops,p=o.price,id=o.id,a=m.action,total=p.total
 const post=(kind,actor,lines,details={})=>journal(s,kind,id,kind+':'+id,actor,lines,{rider:x.rider,...details})
 const reserve=items=>{for(const [k,g] of Object.entries(items)){
  s.stock[k]+=o.items[k]-g;check(s.stock[k]>=0,'المخزون مش كفاية')
 }}
 if(a==='begin'&&o.status===0){o.status=1;return}
 if(a==='weigh'&&o.status===1&&!x.ready&&!x.pending){
  const weights=m.items
  check(weights&&Object.keys(weights).length===Object.keys(o.items).length&&Object.keys(o.items).every(k=>Number.isInteger(weights[k])&&weights[k]>=0&&weights[k]<=50000),'راجع الأوزان بالجرام')
  const sub=value(weights)
  check(sub>=20000,'الوزن النهائي أقل من ٢٠٠ ج قبل الخصم. راجع الكميات')
  const fee=Math.round(sub*.015),off=Math.round(p.off*Math.min(1,sub/p.sub))
  reserve(weights)
  if(Object.keys(weights).some(k=>weights[k]!==o.items[k])){
   x.version++;x.pending={items:weights,price:{...p,sub,fee,off,total:sub+fee+p.delivery-off+(p.gratuity||0)}}
   for(const k in weights)s.stock[k]-=Math.max(0,o.items[k]-weights[k])
  }else x.ready=true
  return
 }
 if(a==='review'&&x.pending&&x.version===m.version&&typeof m.accept==='boolean'){
  const q=x.pending
  for(const k in o.items)s.stock[k]+=Math.max(o.items[k],q.items[k])-(m.accept?q.items[k]:o.items[k])
  if(m.accept){x.original={items:o.items,price:p};o.items=q.items;o.price=q.price;x.ready=true}
  x.rejected=!m.accept;delete x.pending;return
 }
 if(a==='dispatch'&&o.status===1&&x.ready){
  check(['أحمد','عمر'].includes(m.rider)&&[m.pack,m.freight,m.overhead].every(money),'راجع الطيّار والمصاريف')
  Object.assign(x,{rider:m.rider,pack:m.pack,freight:m.freight,overhead:m.overhead});o.status=2;return
 }
 if(a==='deliver'&&o.status===2){
  const parts=Object.entries(o.items).flatMap(([sku,g])=>allocate(book.lots.filter(l=>l.sku===sku),g))
  x.cost=parts.reduce((n,l)=>n+l.cost,0)
  const tip=p.gratuity||0,expense=x.pack+x.freight+x.overhead
  x.net=total-tip-x.cost-expense
  post('invoice','الطيّار',[['due',total],['sales',-total+tip],['tipsPending',-tip],['stock',-x.cost],['cogs',x.cost],['pack',x.pack],['rider',x.freight],['overhead',x.overhead],['payable',-expense]],{parts})
  o.status=3;return
 }
 const cash=o.method==='cod'
 if(a==='claim'&&cash&&o.status===3&&!x.claim&&!o.paid){
  requireProof();check(m.amount===total,'المبلغ مختلف عن الفاتورة');x.claim=proof;return
 }
 if(a==='collect'&&o.status===3&&!o.paid){
  check(m.amount===total,'المبلغ مختلف عن الفاتورة')
  if(cash)check(x.claim&&proof===x.claim,'راجع إيصال الطيّار')
  else requireProof()
  o.ref=proof;o.paid=true;o.tip=p.gratuity||0
  post(cash?'cash':'transfer','الكاشير',[[cash?'courierCash':'bank',total],['due',-total],['tipsPending',o.tip],['tipsDue',-o.tip]],{proof});return
 }
 if(a==='settle'&&cash&&o.paid&&!x.deposit){
  requireProof();check(m.amount===total,'التوريد لازم يطابق العهدة كاملة')
  x.deposit=proof;post('deposit','الكاشير',[['drawer',total],['courierCash',-total]],{proof});return
 }
 throw Error('الحالة اتغيّرت. راجع الطلب')
}
