const assert=require('node:assert/strict'),{setup}=require('./server.cjs');
(async()=>{const a=await setup(),d=a.db; const write=(sql,x=[])=>d.query(sql,x);
for(const [status,want] of [['draft','new'],['quoted','new'],['revision_hold','new'],['confirmed','approved'],['prepared','preparing'],['delivered','delivered']]){
 await write('insert into liba.orders(id,household,status)values($1,$2,$1)',[status,'SYN-A']);
 assert.equal((await a.read(status)).order.order_state,want);
}
await write("update liba.orders set dispatched_at=now() where id='prepared'");
let x=(await a.read('prepared')).order;assert.deepEqual([x.order_state,x.payment],['with_rider','uncollected']);
await write("update liba.orders set cancelled_at=now() where id='quoted'");
assert.equal((await a.read('quoted')).order.order_state,'cancelled');
await write("insert into liba.inbox(event_id,payload) values('A-test','{}')");
await write("insert into liba.ledger values('cash','A','delivered',21800,'A-test')");
x=(await a.read('delivered')).order;assert.deepEqual([x.order_state,x.fulfillment,x.payment],['paid','delivered','paid']);
await d.close();console.log('PASS A: 9 state/fulfillment/payment checks on one database');
})().catch(e=>{console.error(e);process.exitCode=1});
