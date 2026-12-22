import {initial,upgrade,view,mutate,orderFor,names,check} from './model.mjs';
import {assets} from './assets.mjs';
const encoder=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
async function mac(secret,value){const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));}
function equal(a,b){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
const json=(value,status=200,extra={})=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
function principal(req,env){if(env.LOCAL_LOOPBACK===true)return 'local-preview';const id=req.headers.get('oai-authenticated-user-id');check(id&&id===env.GAZAR_OWNER_ID,'دخول المالك مطلوب',403);return id;}
async function session(req,env,owner){
 const token=readToken(req);check(token,'افتح جلسة التجربة',401);
 const sess=await env.DB.prepare('SELECT subject FROM account_sessions WHERE token_hash=? AND principal=? AND expires>?').bind(await digest(token),owner,Date.now()).first();
 check(sess,'افتح جلسة التجربة',401);return sess.subject;
}
async function load(db,who){
 let row=await db.prepare('SELECT revision,body FROM gazar_staging_v3 WHERE id=1').first();
 if(!row){await db.prepare('INSERT OR IGNORE INTO gazar_staging_v3(id,revision,body) VALUES (1,0,?)').bind(JSON.stringify(initial())).run();row=await db.prepare('SELECT revision,body FROM gazar_staging_v3 WHERE id=1').first();}
 const state=upgrade(JSON.parse(row.body));
 if(who?.startsWith('customer-')){const account=await db.prepare('SELECT display_name FROM customer_accounts WHERE id=?').bind(who).first();check(account,'افتح جلسة التجربة',401);state.customerNames??={};state.customerNames[who]=account.display_name;state.drafts[who]??=draft(state,who);}
 return {revision:row.revision,state};
}
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(assets[path]&&req.method==='GET'){const [type,content]=assets[path];return new Response(Uint8Array.from(atob(content),ch=>ch.charCodeAt(0)),{headers:{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'self'"}});}
 const owner=principal(req,env);
 check(typeof env.STAGE_SIGNING_KEY==='string'&&env.STAGE_SIGNING_KEY.length>=32,'إعداد جلسة التجربة غير مكتمل',503);
 let body;
 if(req.method==='POST'){check(req.headers.get('origin')===url.origin&&req.headers.get('content-type')?.startsWith('application/json'),'طلب غير مسموح',403);const raw=await req.text();check(raw.length<8192);body=JSON.parse(raw);check(body&&typeof body==='object');}
 const secure=url.protocol==='https:'?'; Secure':'';
 const cookie=v=>'gazar_stage='+v+'; Path=/; HttpOnly; SameSite=Strict'+secure;
 if(body&&['/api/register','/api/signin','/api/login'].includes(path))return authenticate(req,env,owner,body,path,cookie);
 const who=await session(req,env,owner);
 const courierPath=path==='/api/local/courier-inbound';
 if(courierPath)check(env.LOCAL_LOOPBACK===true&&who==='cashier','محاكاة محلية للكاشير فقط',403);
 if(path==='/api/logout'&&body){await env.DB.prepare('DELETE FROM account_sessions WHERE token_hash=?').bind(await digest(readToken(req))).run();return json({ok:true},200,{'Set-Cookie':cookie('')+'; Max-Age=0'});}
 const db=env.DB;
 if(req.method==='GET'){
  const {state,revision}=await load(db,who);
  if(path==='/api/wa/outbox'){check(who!=='cashier','جلسة عميل مطلوبة',403);return json({source:'wa-sim:'+who,items:(state.notifications||[]).filter(n=>n.owner===who&&n.outbox==='delivered')});}
  if(path==='/api/attempt'){const chan=url.searchParams.get('channel'),id=url.searchParams.get('id');check(['web','wa'].includes(chan)&&/^[a-zA-Z0-9-]{12,80}$/.test(id||''));const e=state.events[[chan,who,id].join(':')];return json(e?.op==='confirm'?(e.error?{state:'rejected',error:e.error}:{state:'saved',orderId:e.result.orderId}):{state:'unresolved'});}
  if(path==='/api/view')return json({...view(state,who),revision});
  if(path==='/api/wa/status'||path==='/api/order'){if(path.includes('/wa/'))check(who!=='cashier','جلسة عميل مطلوبة',403);const id=url.searchParams.get('id');return json({source:path.includes('/wa/')?'wa-sim:'+who:'web:'+who,orders:id?[orderFor(state,who,id)]:view(state,who).orders});}
 }
 check(body&&['/api/action','/api/wa/event','/api/local/courier-inbound'].includes(path),'غير موجود',404);
 const channel=courierPath?'courier-sim':path.includes('/wa/')?'wa':'web';check(typeof body.eventId==='string'&&/^[a-zA-Z0-9-]{12,80}$/.test(body.eventId));
 const key=[channel,who,body.eventId].join(':'),fingerprint=await digest(JSON.stringify(body));
 for(let i=0;i<8;i++){
  const {state,revision}=await load(db,who),previous=state.events[key];
  if(previous){check(previous.fingerprint===fingerprint,'رقم الحدث مستخدم بمحتوى مختلف',409);if(previous.error)return json({error:previous.error},previous.status);return json({...previous.result,duplicate:true});}
  let result,failure;try{if(courierPath){result=courierIncoming(state,body);}else if(['registerCourier','assignCourier'].includes(body.op)){check(channel==='web'&&env.LOCAL_LOOPBACK===true,'محاكاة محلية للكاشير فقط',403);result=courierManage(state,who,body);}else if(body.op==='ledger'){check(channel==='web');ledgerAction(state,who,body);result={ok:true};}else{result=mutate(state,who,channel,body);automaticPost(state,body,who);}}catch(e){
   if(body.op!=='confirm'||!e.status||e.status>=500)throw e;
   // Confirmation validates the full quote before reserving stock or changing the draft.
   failure=e;
  }
  state.events[key]=failure?{fingerprint,op:body.op,error:failure.message,status:failure.status}:{fingerprint,op:body.op,result};
  const change=await db.prepare('UPDATE gazar_staging_v3 SET revision=revision+1,body=? WHERE id=1 AND revision=?').bind(JSON.stringify(state),revision).run();
  if(change.meta.changes===1)return failure?json({error:failure.message},failure.status):json({...result,duplicate:false});
 }
 return json({error:'الطلب مشغول. أعد المحاولة.'},409);
}
export default {async fetch(req,env){try{return await handle(req,env);}catch(e){return json({error:e.status?e.message:'تعذّر تنفيذ العملية'},e.status||500);}}};
