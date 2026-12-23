const assert=require('node:assert/strict'),{setup}=require('./server.cjs');
(async()=>{const a=await setup(),db=a.db;let n=0;const trace=[];
try{
 const ev=(h,type,x={})=>a.event({id:'END-'+(++n),household:h,type,now:'2026-12-16T09:00:00Z',...x}).then(x=>x.outcome);
 const wa=(h,text,x={})=>ev(h,'customer',{text,...x});
 const sql=(q,p=[])=>db.query(q,p);
 const admin=async(code,on,percent=null,who=null)=>(await sql('select liba.admin_code($1,$2,$3,$4) v',[code,on,percent,who])).rows[0].v;
 assert.equal((await admin('INV10',true,10,'SYN-OWNER')).code,'saved');
 assert.equal((await admin('PROMO5',true,5)).code,'saved');
 const rows=[{id:1,k:'cash',r:'rider'},{id:2,k:'cash',r:'rider2'},{id:3,k:'instapay',r:'rider'},
 {id:4,k:'vodafone',r:'rider2'},{id:5,k:'late',r:'rider',tip:5},{id:6,k:'instapay',r:'rider',coupon:'INV10'},
 {id:7,k:'unpaid',r:'rider2',coupon:'PROMO5'},{id:8,k:'cancel'},{id:9,k:'expire'},{id:10,k:'revise',r:'rider2',tip:10}];
 const due=[21800,21800,21800,21800,21800,19800,20800,0,0,22003];
 const bag=[{sku:'cucumber',unit:'g',qty:4250},{sku:'tomato-firm',unit:'g',qty:1000}];
 const server=require('node:http').createServer(a.app);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const api=async(p,body,token)=>fetch('http://127.0.0.1:'+server.address().port+p,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(token??'')},body:body===undefined?undefined:JSON.stringify(body)});
 const run=async()=>{for(const row of rows){
  const h='SYN-END-'+row.id;
  let id,q;
  if(row.coupon){
   const d=await (await api('/api/site/draft',{items:bag})).json();id=d.order_id;
   await sql("update liba.orders set household=$1 where id=$2",[h,id]); // local fixture linking; actual link tested in B.
   assert.equal((await wa(h,'كود '+id+' '+row.coupon)).code,'code_selected');
   q=await wa(h,'عرض '+id);
  }else{q=await wa(h,'كيلو طماطم جامدة، 4.25 كيلو خيار');id=q.order;}
  assert.equal(q.code,'quoted');
  const order=(type,args)=>ev(h,type,{order_id:id,...args});
  const pay=(kind,method=q.method)=>order('transfer_verified',{actor:'cashier',method:method||kind,amount:q.total,reference:'SYN-TX-END-'+row.id});
  const confirm=(v=q.version,amount=q.total,when)=>wa(h,'موافق '+id+' V'+v+' بمبلغ '+(amount/100).toFixed(2),when?{now:when}:{});
  if(row.k==='expire'){assert.equal((await confirm(1,q.total,'2026-12-16T11:00:00Z')).code,'expired');trace.push([row.id,'جديد',0]);continue}
  assert.equal((await confirm()).code,'confirmed');
  if(row.k==='cancel'){assert.equal((await order('cancel',{actor:'cashier'})).code,'cancelled');trace.push([row.id,'ملغي',0]);continue}
  let actualBag=bag;
  if(row.k==='revise'){
   const old=q;
   actualBag=[bag[0],{sku:'tomato-soft',qty:1000,unit:'g'}];
   q=await order('revise',{actor:'prep',items:actualBag});
   assert.equal((await confirm(old.version,old.total)).code,'stale');
   assert.equal((await confirm()).code,'confirmed');
  }
  assert.equal(q.total,due[row.id-1]);assert.equal((await a.read(id)).order.order_state,'approved');
  const method=row.k==='unpaid'?'vodafone':row.k;
  const isTransfer=['instapay','vodafone'].includes(method);
  if(isTransfer)assert.equal((await wa(h,'الدفع '+id+' '+(method==='instapay'?'انستاباي':'فودافون كاش'))).code,'payment_selected');
  if(row.id===6)assert.equal((await sql('select reward_earned_at from liba.referral_claims where order_id=$1',[id])).rows[0].reward_earned_at,null);
  assert.equal((await order('prepare',{actor:'prep',version:q.version,bag:actualBag})).code,'prepared');
  assert.equal((await a.read(id)).order.order_state,'preparing');
  assert.equal((await order('dispatch',{actor:'prep',rider:row.r})).code,'with_rider');
  assert.equal((await a.read(id)).order.order_state,'with_rider');
  if(isTransfer){
   assert.equal((await order('deliver_transfer',{actor:row.r})).code,'delivered_uncollected');
   assert.equal((await a.read(id)).order.order_state,'delivered');
   if(row.k!=='unpaid')assert.equal((await pay(method)).code,'transfer_paid');
  } else{
   assert.equal((await order('deliver_cash',{actor:row.r,amount:q.total})).code,'cash_with_rider');
   assert.equal((await order('cash_handover',{actor:'cashier',amount:q.total})).code,'cash_settled');
  }
  if(row.id===6){assert.ok((await sql('select reward_earned_at from liba.referral_claims where order_id=$1',[id])).rows[0].reward_earned_at);assert.equal((await pay(method)).code,'duplicate_payment');}
  if(row.k==='late'){
   assert.equal((await pay('instapay')).code,'refund_due');
   assert.equal((await pay('instapay')).code,'duplicate_payment');
   assert.equal((await order('refund_verified',{actor:'cashier',reference:'SYN-RF-END-5',original_reference:'SYN-TX-END-5',amount:q.total})).code,'refunded');
  }
  if(row.tip){
   assert.equal((await wa(h,'اشكر الطيار '+id+' '+row.tip)).code,'tip_requested');
   const args={actor:'cashier',reference:'SYN-TIP-END-'+row.id,amount:row.tip*100};
   assert.equal((await order('tip_verify',args)).code,'tip_paid');
   assert.equal((await order('tip_verify',args)).code,'tip_not_pending');
   assert.equal((await a.read(id)).tip.amount,row.tip*100);
  }
  trace.push([row.id,(await a.read(id)).order.order_state,q.total]);
 }};
 try{await run();
 assert.equal((await admin('PROMO5',false)).code,'saved');
 assert.equal((await admin('PROMO5',false)).code,'unchanged');
 const stopped=(await sql("select enabled from liba.codes where code='PROMO5'")).rows[0];assert.equal(stopped.enabled,false);
 assert.equal((await api('/api/admin/codes',{code:'FAKE',enabled:true,percent:5},a.tokens.cashier)).status,403);
 const w=await api('/api/staff/money?day=2026-12-16',undefined,a.tokens.cashier); assert.equal(w.status,200);
 const sums=await w.json();
 assert.equal((await sql('select count(*)::int n from liba.orders')).rows[0].n,10);
 assert.deepEqual([sums.sales_today,sums.cash_at_cashier_today,sums.cash_with_riders_end,sums.bank_received_today,sums.refunds_today,sums.uncollected_end,sums.refunds_due_end],[171603,87403,0,85200,21800,20800,0]);
 assert.equal(sums.cash_at_cashier_today+sums.cash_with_riders_end+sums.bank_received_today-sums.refunds_today+sums.uncollected_end,sums.sales_today);
 assert.deepEqual(sums.rider_tips,[{rider:'rider',amount:500},{rider:'rider2',amount:1000}]);
 assert.equal(sums.riders.every(x=>x.opening+x.collected-x.handed_over===x.closing&&x.closing===0),true);
 assert.equal((await sql("select count(*)::int n from liba.amount_audit where operation='discount_code'")).rows[0].n,3);
 console.log('PASS E: code enable/disable audit, 10% invited discount, reward after delivered + paid only, verified separate 5/10 tips with duplicate protection');
 console.log('PASS FINAL: 10 actual synthetic orders, sales = cash + outstanding custody + bank gross - refunds + receivables');
 console.log(JSON.stringify({orders:trace,summary:sums},null,2));
 }finally{server.close()}
}finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
