const assert=require('node:assert/strict'),http=require('node:http'),{setup}=require('./server.cjs');
(async()=>{const a=await setup(), server=http.createServer(a.app);await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const send=async (p,body,token,code=200)=>{let res=await fetch('http://127.0.0.1:'+server.address().port+p,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(token??'')},body:JSON.stringify(body)});assert.equal(res.status,code);return res.json()};
 const d=await send('/api/site/draft',{items:[{sku:'tomato-firm',qty:1000,unit:'g'},{sku:'cucumber',qty:4250,unit:'g'}]},null,201);
 const command={order_id:d.order_id,decision:'quote'};
 await send('/api/site/offer',command,'other',404);
 const q=await send('/api/site/offer',command,d.site_token);assert.equal(q.outcome.total,21800);
 const s=await send('/api/mock/session',{},null,201),wa=(text,id)=>send('/api/mock/whatsapp',{text,mock_id:id},s.mock_token);
 assert.equal((await wa('اربط '+d.link_code)).order_id,d.order_id);
 const ok='موافق '+d.order_id+' V1 بمبلغ 218';
 assert.equal((await wa(ok,'B-accept')).outcome.code,'confirmed');
 assert.equal((await wa(ok,'B-accept')).outcome.replay,true);
 assert.equal((await a.read(d.order_id)).order.order_state,'approved');
 assert.equal((await wa('تاكل إيه النهارده؟')).code,'recipes');
 const plan=(await wa('وصفة سلطة 4 عندي بصل')).plan;
 assert.deepEqual(plan.items.map(x=>x.sku),['tomato-firm','cucumber']);
 assert.equal((await a.db.query('select count(*)::int n from liba.orders')).rows[0].n,1);
 console.log('PASS B: same site/WA order, quote 21800, ownership, replay and recipe with pantry; no purchase from recipe');
}finally{server.close();await a.db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
