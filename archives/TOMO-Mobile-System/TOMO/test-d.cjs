const assert=require('node:assert/strict'),{setup}=require('./server.cjs');
(async()=>{const a=await setup(), d=a.db;let n=0;
try{
 const wa=(h,text)=>ev(h,'customer',{text});
 const ev=(h,type,x={})=>a.event({id:'D-'+(++n),household:h,type,now:'2026-12-16T09:00:00Z',...x}).then(x=>x.outcome);
 async function order(h,rider,method){
  const {order:id}=await wa(h,'كيلو طماطم جامدة، 4.25 كيلو خيار');
  assert.equal((await wa(h,'موافق '+id+' V1 بمبلغ 218')).code,'confirmed');
  if(method!=='cod')assert.equal((await wa(h,'الدفع '+id+' '+(method==='instapay'?'انستاباي':'فودافون كاش'))).code,'payment_selected');
  await ev(h,'prepare',{order_id:id,version:1,bag:[{sku:'cucumber',unit:'g',qty:4250},{sku:'tomato-firm',unit:'g',qty:1000}]});
  assert.equal((await ev(h,'dispatch',{order_id:id,rider})).code,'with_rider');
  return id;
 }
 const cash=await order('SYN-CASH','rider','cod');
 const bank=await order('SYN-BANK','rider2','instapay');
 const vod=await order('SYN-VOD','rider2','vodafone');
 const money=async(day='2026-12-16')=>(await d.query('select liba.money_day($1) v',[day])).rows[0].v;
 const action=(h,id,type,args)=>ev(h,type,{order_id:id,...args});
 assert.equal((await action('SYN-CASH',cash,'deliver_cash',{actor:'rider',amount:21800})).code,'cash_with_rider');
 assert.equal((await action('SYN-BANK',bank,'deliver_transfer',{actor:'rider2'})).code,'delivered_uncollected');
 assert.equal((await action('SYN-VOD',vod,'deliver_transfer',{actor:'rider2'})).code,'delivered_uncollected');
 assert.equal((await money()).uncollected_end,43600);
 const tx=(h,id,method,reference)=>action(h,id,'transfer_verified',{actor:'cashier',method,reference,amount:21800});
 assert.equal((await tx('SYN-BANK',bank,'vodafone','SYN-TX-B')).code,'wrong_payment_method');
 assert.equal((await tx('SYN-BANK',bank,'instapay','SYN-TX-B')).code,'transfer_paid');
 assert.equal((await tx('SYN-VOD',vod,'vodafone','SYN-TX-B')).code,'payment_reference_conflict');
 assert.equal((await tx('SYN-VOD',vod,'vodafone','SYN-TX-V')).code,'transfer_paid');
 assert.equal((await tx('SYN-CASH',cash,'instapay','SYN-TX-C')).code,'refund_due');
 assert.equal((await tx('SYN-CASH',cash,'instapay','SYN-TX-C')).code,'duplicate_payment');
 assert.equal((await action('SYN-CASH',cash,'refund_verified',{actor:'cashier',reference:'SYN-RF-C',original_reference:'SYN-TX-C',amount:21800})).code,'refunded');
 assert.equal((await action('SYN-CASH',cash,'cash_handover',{actor:'cashier',amount:21800,now:'2026-12-17T00:00:00Z'})).code,'cash_settled');
 const m=await money(),next=await money('2026-12-17');
 assert.deepEqual([m.sales_today,m.cash_with_riders_end,m.cash_at_cashier_today,m.bank_received_today,m.refunds_today,m.uncollected_end,m.refunds_due_end],[65400,21800,0,65400,21800,0,0]);
 assert.deepEqual(next.riders,[{rider_id:'rider',opening:21800,collected:0,handed_over:21800,closing:0}]);
 console.log('PASS D: two bank rails, manual verification, unique reference, refund and Cairo next-day custody');
 console.log(JSON.stringify({day:m,followingDay:next}));
}finally{await d.close()}})().catch(e=>{console.error(e);process.exitCode=1})
