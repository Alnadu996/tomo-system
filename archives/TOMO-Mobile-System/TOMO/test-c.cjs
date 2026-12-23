const assert=require('node:assert/strict'),{setup}=require('./server.cjs');
(async()=>{const a=await setup(), d=a.db; let n=0;
try{
 const ev=(h,type,x={})=>a.event({id:'C-'+(++n),household:h,type,now:'2026-12-16T09:00:00Z',...x});
 const batch=async(day,cutoff)=>d.query('insert into liba.purchase_batch(day,cutoff) values($1,$2)',[day,cutoff]);
 await batch('2026-12-16','2026-12-16T10:00:00Z');
 async function order(h){
  const q=(await ev(h,'customer',{text:'كيلو طماطم جامدة، 4.25 كيلو خيار'})).outcome;
  const c=(await ev(h,'customer',{text:'موافق '+q.order+' V1 بمبلغ 218'})).outcome;
  assert.equal(c.code,'confirmed'); return c.order;
 }
 const id=await order('SYN-C1'), cancel=await order('SYN-C2');
 assert.equal((await ev('SYN-C2','cancel',{order_id:cancel})).outcome.code,'cancelled');
 assert.equal((await ev('SYN-C2','customer',{text:'موافق '+cancel+' V1 بمبلغ 218'})).outcome.code,'order_cancelled');
 const close=async now=>(await d.query("select liba.close_purchase('2026-12-16',$1) v",[now])).rows[0].v;
 assert.equal((await close('2026-12-16T09:59:59Z')).code,'too_early');
 const lines=[{sku:'cucumber',unit:'g',qty:4250},{sku:'tomato-firm',unit:'g',qty:1000}];
 assert.deepEqual((await close('2026-12-16T10:01:00Z')).lines,lines);
 assert.equal((await close('2026-12-16T10:01:20Z')).code,'already_closed');
 const q=(await ev('SYN-C3','customer',{text:'كيلو طماطم جامدة، 4.25 كيلو خيار'})).outcome;
 const late=(await ev('SYN-C3','customer',{text:'موافق '+q.order+' V1 بمبلغ 218',now:'2026-12-16T10:02:00Z'})).outcome;
 assert.equal(late.code,'cutoff_passed');
 assert.equal((await ev('SYN-C1','dispatch',{order_id:id,rider:'rider2'})).outcome.code,'not_dispatchable');
 assert.equal((await ev('SYN-C1','prepare',{order_id:id,version:1,bag:lines})).outcome.code,'prepared');
 assert.equal((await ev('SYN-C1','deliver_cash',{order_id:id,actor:'rider2',amount:21800})).outcome.code,'not_deliverable');
 const dispatch={id:'C-DISPATCH',household:'SYN-C1',type:'dispatch',order_id:id,actor:'prep',rider:'rider2',now:'2026-12-16T11:00:00Z'};
 assert.equal((await a.event(dispatch)).outcome.code,'with_rider');
 assert.equal((await a.event(dispatch)).outcome.replay,true);
 assert.equal((await ev('SYN-C1','deliver_cash',{order_id:id,actor:'rider',amount:21800})).outcome.code,'not_deliverable');
 assert.deepEqual((await d.query("select recipient,kind from liba.staff_notices where order_id=$1 order by recipient",[id])).rows,[{recipient:'prep',kind:'confirmed'},{recipient:'rider2',kind:'with_rider'}]);
 assert.equal((await a.read(id)).order.order_state,'with_rider');
 console.log('PASS C: cutoff, frozen eligible purchase list, cancellation, assigned rider, and one mock Telegram notice per event');
}finally{await d.close()}})().catch(e=>{console.error(e);process.exitCode=1})
