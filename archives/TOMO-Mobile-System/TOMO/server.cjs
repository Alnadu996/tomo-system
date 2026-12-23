const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {PGlite}=require('@electric-sql/pglite');
const parse=require('./parser');
const recipes=require('./recipes.cjs');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const key=()=>crypto.randomBytes(24).toString('hex');
const clock=()=>new Date().toISOString().replace(/\.\d{3}Z$/,'Z');
const caps={prep:['revise','prepare','dispatch'],rider:['deliver_cash','deliver_transfer'],rider2:['deliver_cash','deliver_transfer'],admin:[],cashier:['tip_verify','payment_method','cancel','cash_handover','transfer_pending','transfer_verified','refund_verified']};
async function setup(dataDir='memory://'){
 const db=await PGlite.create(dataDir);
 const regs=(await db.query("select to_regclass('liba.orders') as old, to_regclass('liba.tomo_local_marker') as own")).rows[0];
 if(regs.old&&!regs.own){await db.close();throw new Error('Use a new local TOMO fixture database; existing project data is not migrated.');}
 if(!regs.old) await db.exec(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-a.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-b.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-c.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-d.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-e.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'badr.sql'),'utf8'));
 await db.exec(fs.readFileSync(path.join(__dirname,'tomo-engine.sql'),'utf8'));
 if(!regs.own)await db.exec('create table liba.tomo_local_marker (created_at timestamptz default now());');
 const tokens=Object.fromEntries(Object.keys(caps).map(k=>[k,process.env['LIBA_'+k.toUpperCase()+'_TOKEN']||key()]));
 if(new Set(Object.values(tokens)).size!==Object.keys(caps).length)throw new Error('Staff role tokens must be distinct');
 const relay=process.env.LIBA_RELAY_TOKEN||key();
 const sessions=new Map();
 const read=async id=>{
  const z=await db.query('select o.id, o.status, o.latest, o.accepted, o.cash_owner, o.quote_blocked, o.draft_items, o.payment_method, o.rider_id, t.order_state, t.fulfillment, t.payment from liba.orders o join liba.tomo_order_state t using(id) where o.id=$1',[id]);
  if(!z.rows.length)return null;
  const quotes=(await db.query('select version,lines,subtotal,fee,delivery,total,expires_at,discount,coupon_code from liba.quotes where order_id=$1 order by version',[id])).rows;
  const ledger=(await db.query('select kind,reference,amount from liba.ledger where order_id=$1 order by kind, reference',[id])).rows;
  const tip=(await db.query('select amount,verified_at from liba.rider_tips where order_id=$1',[id])).rows[0]??null;
  return {order:z.rows[0],quotes,ledger,tip};
 };
 const accept=async e=>(await db.query('select liba.accept_event($1::jsonb) as v',[JSON.stringify(e)])).rows[0].v;
 const work=async (a,uncertain=false)=>{
   if(a.http!==200)return a;
   const outcome=(await db.query('select liba.process_event($1,$2::jsonb) as v',[a.id,JSON.stringify(parse(a.payload))])).rows[0].v;
   const delivery=(await db.query('select liba.mock_dispatch($1,$2) as v',[a.id,uncertain])).rows[0].v;
   return {outcome,delivery};
 };
 const event=async e=>{const a=await accept(e);const res=await work(a,e.mock_uncertain===true);return {...res,ack:{code:a.code,id:a.id},order_id:res?.outcome?.order||e.order_id};};
 const syntax=/^[a-zA-Z0-9_-]{1,80}$/;
 async function app(req,res){
  const out=(s,o)=>{res.writeHead(s,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o));};
  const auth=(req.headers.authorization||'').replace(/^Bearer /,'');
  const ctx=new URL(req.url,'http://127.0.0.1');
  const p=ctx.pathname;
  const role=Object.keys(tokens).find(k=>tokens[k]===auth);
  let body={};
  try{
   if(req.method==='POST'){
    let raw='';for await(const c of req){raw+=c;if(raw.length>20000)return out(413,{error:'fixture too long'});}
    try{body=JSON.parse(raw||'{}');}catch{return out(400,{error:'invalid JSON'});}
    if(!body||typeof body!=='object'||Array.isArray(body))return out(400,{error:'invalid body'});
   }
   if(p==='/api/store'&&req.method==='GET'){
    const items=(await db.query('select sku,sell,available from liba.pilot_balance order by sku')).rows;
    const {charge}=(await db.query('select charge from liba.pilot_route')).rows[0];
    return out(200,{items,charge});
   }
   if(p==='/api/badr')return await require('./badr.cjs')(db,role,req.method,body,out);
   if(req.method==='GET'&&['/','/shop','/app.js'].includes(p)){
    res.writeHead(200,{'Content-Type':p!=='/app.js'?'text/html; charset=utf-8':'application/javascript; charset=utf-8','Cache-Control':'no-store'});return res.end(fs.readFileSync(path.join(__dirname,'public',p==='/'?'index.html':p==='/shop'?'shop.html':'app.js')));
   }
   if(req.method==='POST'&&p==='/api/site/draft'){
    const session=sessions.get(auth);
    if(body.from_recipe && (!session || session.expires<=Date.now()))return out(403,{error:'انتهت جلسة الوصفة'});
    const items=body.items;
    if(!Array.isArray(items)||!items.length||items.length>12||items.some(x=>!x||!['tomato-firm','tomato-soft','cucumber','potato','onion','zucchini','orange','banana','carrot'].includes(x.sku)||x.unit!=='g'||!Number.isInteger(x.qty)||x.qty<1||x.qty>50000)||new Set(items.map(x=>x.sku)).size!==items.length)return out(400,{error:'invalid catalog selection'});
    const id='L-'+crypto.randomBytes(5).toString('hex'),site_token=key(),link_code=crypto.randomBytes(10).toString('hex').toUpperCase();
    const sig=JSON.stringify([body.cart_id,items]);
    if(body.from_recipe && session.saved?.sig===sig)return out(201,await session.saved.result);
    const save=async()=>{await db.transaction(async tx=>{
      await tx.query("insert into liba.orders(id,household,status,draft_items) values($1,$2,'draft',$3::jsonb)",[id,'SYN-SITE',JSON.stringify(items)]);
      await tx.query("insert into liba.links values($1,$2,$3,clock_timestamp()+interval '10 minutes',null)",[id,sha(site_token),sha(link_code)]);
      await tx.query("insert into liba.audit(order_id,actor,verb) values($1,'site','draft_created')",[id]);
      if(body.from_recipe)await tx.query('select liba.attach_draft($1,$2)',[sha(link_code),session.household]);
    });
    return {order_id:id,site_token,link_code:body.from_recipe?null:link_code}};
    const result=save();
    if(body.from_recipe)session.saved={sig,result};
    try{return out(201,await result)}catch(err){if(session?.saved?.result===result)delete session.saved;throw err}
   }
   if(req.method==='POST'&&p==='/api/recipe/suggest'){
    const plan=await recipes.suggest(body.dish,body.servings,body.have??[]);
    return plan?out(200,plan):out(400,{error:'اختار وصفة وعدد أفراد صالح'});
   }
   if(req.method==='POST'&&p==='/api/site/offer'){
    const {order_id:id,decision,version,total}=body;
    if(!['quote','approve','coupon','tip','payment'].includes(decision)||!syntax.test(id??''))return out(400,{error:'invalid offer action'});
    const h=(await db.query('select o.household from liba.orders o join liba.links l on l.order_id=o.id where o.id=$1 and l.site_hash=$2',[id,sha(auth)])).rows[0];
    if(!h)return out(404,{error:'not found'});
    if(decision==='approve'&&(!Number.isInteger(version)||version<1||!Number.isInteger(total)||total<1))return out(400,{error:'invalid quote'});
    if(decision==='coupon'&&!/^[A-Za-z0-9-]{3,25}$/.test(body.coupon??''))return out(400,{error:'invalid coupon'});
    if(decision==='tip'&&![5,10].includes(body.tip))return out(400,{error:'invalid tip'});
    const methods={cod:'كاش',instapay:'انستاباي',vodafone:'فودافون كاش'};
    if(decision==='payment'&&!Object.hasOwn(methods,body.method))return out(400,{error:'invalid payment method'});
    const text=decision==='quote'?'عرض '+id:decision==='coupon'?'كود '+id+' '+body.coupon:
      decision==='tip'?'اشكر الطيار '+id+' '+body.tip:decision==='payment'?'الدفع '+id+' '+methods[body.method]:
      'موافق '+id+' V'+version+' بمبلغ '+(total/100).toFixed(2);
    const e={id:body.event_id&&syntax.test(body.event_id)?body.event_id:crypto.randomUUID(),household:h.household,type:'customer',actor:'site',text,now:clock()};
    const prev=(await db.query('select payload from liba.inbox where event_id=$1',[e.id])).rows[0]?.payload;if(prev)e.now=prev.now;
    const r=await event(e);return out(r.http??200,r);
   }
   if(req.method==='GET'&&p.startsWith('/api/site/order/')){
    const id=p.split('/').at(-1);
    if(!auth||!(await db.query('select 1 from liba.links where order_id=$1 and site_hash=$2',[id,sha(auth)])).rows.length)return out(404,{error:'not found'});
    const z=await read(id);delete z.ledger;delete z.order.cash_owner;return out(200,z);
   }
   if(req.method==='POST'&&p==='/api/mock/session'){
     const token=key(),household='SYN-WA-'+crypto.randomBytes(8).toString('hex').toUpperCase();
     sessions.set(token,{household,expires:Date.now()+3600000});
     return out(201,{mock_token:token,household});
   }
   if(req.method==='POST'&&p==='/api/mock/whatsapp'){
    const session=sessions.get(auth);
    if(!session||Date.now()>=session.expires)return out(403,{error:'invalid mock session'});
    if(typeof body.text!=='string'||!body.text.trim()||body.text.length>500)return out(400,{error:'invalid message'});
    if(/^(?:تاكل|ناكل|آكل|اكل) (?:إيه|ايه) الن(?:هارده|هاردة)[؟?]?$/.test(body.text.trim())){
     return out(200,{code:'recipes',delivery:{message:{text:'اختار وصفة وعدد الأفراد: وصفة سلطة 4، وصفة صينية 4، أو وصفة كوسة 4. لو موجود عندك صنف اكتب بعد العدد: عندي بصل، خيار.'}}});
    }
    const recipe=body.text.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).match(/^وصفة (سلطة|صينية|كوسة) (\d{1,2})(?: عندي (.{1,200}))?$/);
    if(recipe){
     const dict={سلطة:'salad',صينية:'tray',كوسة:'stew'}, kinds={بصل:'onion',خيار:'cucumber',طماطم:'tomato',بطاطس:'potato',كوسة:'zucchini'};
     const have=(recipe[3]??'').split(/[,،]/).map(x=>x.trim()).filter(Boolean);
     if(have.some(x=>!kinds[x])) return out(400,{error:'صنف عندك مش واضح؛ اكتب اسمه من غير كمية'});
     const plan=await recipes.suggest(dict[recipe[1]],Number(recipe[2]),have.map(x=>kinds[x]));
     if(!plan)return out(400,{error:'عدد أفراد غير صالح'});
     const labels={'tomato-firm':'طماطم جامدة','tomato-soft':'طماطم طرية',cucumber:'خيار',onion:'بصل',potato:'بطاطس',zucchini:'كوسة'};
     const list=plan.items.map(i=>i.qty+' جم '+labels[i.sku]).join('، ');
     const suggestion=plan.dish+': '+plan.steps.join(' ')+' أساسيات البيت: '+plan.pantry.join('، ')+(list?'؛ المقادير الناقصة: '+list+'. ضيف الناقص للسلة وراجع الأوزان قبل طلب السعر.':'؛ عندك كل الخضار المقترح.');
     return out(200,{code:'recipe_suggestion',plan,delivery:{message:{text:suggestion}}});
    }
    const match=body.text.trim().match(/^اربط\s+([A-F0-9]{20})$/i);
    if(match){
       const order_id=(await db.query('select liba.attach_draft($1,$2) as id',[sha(match[1].toUpperCase()),session.household])).rows[0].id;
       return out(order_id?200:409,{order_id,delivery:{message:{text:order_id?'اتربط الطلب '+order_id+'. اطلب العرض بكتابة: عرض '+order_id:'كود الربط غير متاح.'}}});
    }
    const e={id:body.mock_id&&syntax.test(body.mock_id)?body.mock_id:crypto.randomUUID(),household:session.household,type:'customer',text:body.text,now:clock()};
    // Freeze synthetic receipt time and preserve old payload on HTTP transport replay.
    const prev=(await db.query('select payload from liba.inbox where event_id=$1',[e.id])).rows[0]?.payload;
    if(prev)e.now=prev.now;
    const r=await event(e);return out(r.http??200,r);
   }
   if(req.method==='GET'&&p==='/api/staff/orders'){
    if(!role||role==='admin')return out(403,{error:'role required'});
    const ids=(await db.query("select id from liba.orders where status<>'draft' and ($1 not in ('rider','rider2') or rider_id=$1) order by id",[role])).rows;
    const views=await Promise.all(ids.map(({id})=>read(id)));
    for(const v of views)if(role!=='cashier')delete v.ledger;
    return out(200,{orders:views,role});
   }
   if(p==='/api/admin/codes'){
    if(role!=='admin')return out(403,{error:'admin required'});
    if(req.method==='POST'){
     const z=(await db.query('select liba.admin_code($1,$2,$3,$4) v',[String(body.code??'').toUpperCase(),body.enabled,body.percent??null,body.inviter??null])).rows[0].v;
     return out(200,z);
    }
    if(req.method==='GET')return out(200,{codes:(await db.query('select * from liba.codes order by code')).rows,
      audit:(await db.query('select actor,order_id,operation,before_value,after_value,happened_at from liba.amount_audit order by id desc limit 100')).rows,
      referrals:(await db.query('select code,order_id,reward_earned_at from liba.referral_claims order by order_id')).rows});
   }
   if(req.method==='GET'&&p==='/api/staff/money'){
    if(role!=='cashier')return out(403,{error:'cashier required'});
    const day=ctx.searchParams.get('day');
    if(day!==null&&(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day))return out(400,{error:'invalid day'});
    const result=(await db.query("select liba.money_day(coalesce($1,(now() at time zone 'Africa/Cairo')::date)) v",[day])).rows[0].v;
    result.rider_tips=(await db.query("select rider,sum(amount)::int amount from liba.rider_tips where (verified_at at time zone 'Africa/Cairo')::date=$1 group by rider order by rider",[result.day])).rows;
    return out(200,result);
   }
   if(req.method==='GET'&&p==='/api/staff/notices'){
    if(!role)return out(403,{error:'role required'});
    return out(200,{notices:(await db.query('select order_id,kind,state,channel from liba.staff_notices where recipient=$1 order by event_id',[role])).rows});
   }
   if(p==='/api/staff/purchase'&&req.method==='POST'){
    if(role!=='cashier')return out(403,{error:'cashier required'});
    const {day,op}=body;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day??'')||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return out(400,{error:'حدد يومًا صالحًا'});
    if(op==='configure'){
     if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(body.cutoff??''))return out(400,{error:'حدد وقت إغلاق بتوقيت القاهرة'});
     const v=(await db.query("insert into liba.purchase_batch(day,cutoff) values($1,($1::date+$2::time) at time zone 'Africa/Cairo') on conflict do nothing returning day,cutoff",[day,body.cutoff])).rows[0];
     return out(v?201:409,v??{error:'الدفعة موجودة بالفعل'});
    }
    if(op==='close')return out(200,(await db.query("select liba.close_purchase($1,now()) v",[day])).rows[0].v);
    if(op==='waste'){
     if(!syntax.test(body.reference??'')||!Number.isInteger(body.qty)||body.qty<1||typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>160)return out(400,{error:'حدد الصنف والكمية وسبب الهالك'});
     const v=(await db.query("insert into liba.waste(ref,day,sku,qty,reason,actor) select $1,$2,$3,$4,$5,'cashier' where exists(select 1 from liba.pilot_balance where sku=$3 and available>=$4::int) and exists(select 1 from liba.purchase_batch where day=$2 and closed_at is not null) on conflict do nothing returning sku,qty",[body.reference,day,body.sku,body.qty,body.reason])).rows[0];
     return out(v?201:409,v??{error:'مرجع مكرر أو دفعة أو صنف غير صالح'});
    }
    if(op==='read')return out(200,{batch:(await db.query('select * from liba.purchase_batch where day=$1',[day])).rows[0]??null,waste:(await db.query('select sku,qty,reason,at from liba.waste where day=$1 order by at',[day])).rows});
    return out(400,{error:'invalid operation'});
   }
   if(req.method==='POST'&&p==='/api/staff/action'){
     if(!role||!caps[role].includes(body.type))return out(403,{error:'action not allowed'});
     const {id}= (await db.query('select id from liba.orders where id=$1',[body.order_id])).rows[0]??{};
     if(!id)return out(404,{error:'not found'});
     const household=(await db.query('select household from liba.orders where id=$1',[id])).rows[0].household;
     const e={id:body.event_id&&syntax.test(body.event_id)?body.event_id:crypto.randomUUID(),household,type:body.type,order_id:id,now:clock(),actor:role};
     for(const k of ['version','bag','items','amount','reference','original_reference'])if(body[k]!==undefined)e[k]=body[k];
     if(body.type==='dispatch')e.rider=body.rider;
     if(['transfer_verified','payment_method'].includes(body.type))e.method=body.method;
     if(Array.isArray(e.bag))e.bag=[...e.bag].sort((a,b)=>String(a?.sku).localeCompare(String(b?.sku)));
     const prev=(await db.query('select payload from liba.inbox where event_id=$1',[e.id])).rows[0]?.payload;if(prev)e.now=prev.now;
     const r=await event(e);return out(r.http??200,r);
   }
   if(req.method==='POST'&&p.startsWith('/api/relay/')){
    if(auth!==relay)return out(403,{error:'local fixture relay required'});
    if(p==='/api/relay/accept'){if(body.type!=='customer')return out(400,{error:'customer fixture only'});const a=await accept(body);return out(200,{http:a.http,code:a.code,id:a.id});}
    if(p==='/api/relay/work'){
     const v=(await db.query('select payload from liba.inbox where event_id=$1',[body.id])).rows[0]?.payload;
     if(!v||v.type!=='customer')return out(404,{error:'fixture not found'});
     return out(200,await work({http:200,id:body.id,payload:v},v.mock_uncertain===true));
    }
   }
   return out(404,{error:'not found'});
  }catch(err){console.error(err.message);if(!res.headersSent)return out(500,{error:'local prototype error'});}
 }
 return {db,app,tokens,relay,event,work,accept,read};
}
if(require.main===module){
 setup(process.env.TOMO_DB||'memory://').then(a=>{
   http.createServer(a.app).listen(Number(process.env.LIBA_PORT||8787),'127.0.0.1',()=>console.log(JSON.stringify({local:'http://127.0.0.1:'+String(process.env.LIBA_PORT||8787),staff:a.tokens,relay:a.relay})));
 }).catch(e=>{console.error(e);process.exitCode=1});
}
module.exports={setup};
