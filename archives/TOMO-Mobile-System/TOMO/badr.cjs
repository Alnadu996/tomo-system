// Local test database only. Inventory is cumulative receipts, never a stock delta.
module.exports=async function(db,role,method,body,out){
 if(!['admin','cashier'].includes(role)|| (method!=='GET'&&role!=='admin'))return out(403,{error:'غير مصرح'});
 if(method==='POST'){
  const {revision,items,charge,cost}=body;
  const valid=(n,min=0,max=1000000)=>Number.isInteger(n)&&n>=min&&n<=max;
  if(!valid(charge)||!valid(cost)||!valid(revision,1)||!Array.isArray(items)||items.length!==9||new Set(items.map(x=>x?.sku)).size!==9||
    items.some(x=>!x||!valid(x.buy,1,100000)||!valid(x.sell,1,100000)||!valid(x.received,0,10000000)))return out(400,{error:'راجع الأسعار والكميات'});
  const ok=await db.transaction(async tx=>{
   const run=(s,p)=>tx.query(s,p);
   const lock=await run('select revision from liba.pilot_route where id=1 for update');
   if(lock.rows[0].revision!==revision)return false;
   const old=(await run('select * from liba.pilot_balance')).rows;
   if(items.some(i=>!old.some(x=>x.sku===i.sku&&i.received>=x.received-x.available)))return false;
   for(const i of items){
    await run('update liba.pilot_item set buy=$1,received=$2 where sku=$3',[i.buy,i.received,i.sku]);
    if(old.find(x=>x.sku===i.sku).sell!==i.sell)
      await run('insert into liba.catalog select sku,revision+1,label,unit,$1,valid_from,valid_until from liba.catalog where sku=$2 order by revision desc limit 1',[i.sell,i.sku]);
   }
   await run('update liba.pilot_route set charge=$1,cost=$2,revision=revision+1',[charge,cost]);
   await run('insert into liba.pilot_changes(revision,config) values($1,$2)',[revision+1,JSON.stringify(body)]);
   return true;
  });
  if(!ok)return out(409,{error:'راجع المخزون المحجوز والمباع والهالك أو حدّث النسخة'});
 }else if(method!=='GET')return out(405,{error:'طريقة غير مدعومة'});
 const rows=async s=>(await db.query('select * from liba.pilot_'+s)).rows;
 return out(200,{... (await rows('route'))[0],items:await rows('balance order by sku'),sales:await rows('sales')});
};
