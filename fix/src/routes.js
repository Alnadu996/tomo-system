const portals={'/':'home','/store':'home','/pos':'cash','/admin':'manager','/prep':'prep','/rider':'rider','/rider-2':'other','/inventory':'stock','/chat':'home','/second':'neighbor'}
const common={'cache-control':'private,no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
const json=(body,status=200)=>Response.json(body,{status,headers:common})
const init=()=>({...transact(),offers:[],drafts:[],inbox:[],outbox:[],audit:[]})
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname.replace(/\/$/,'')||'/',db=env.DB
 const owner=env.member,workspace='badr-local-v2'
 if(!Object.hasOwn(actors,owner))return json({},403)
 if(!owner)return json({error:'افتح المعاينة بحساب المالك'},401)
 const stmt=(sql,...values)=>db.prepare(sql).bind(...values)
 try{
 if(req.method==='GET'&&Object.hasOwn(portals,path)){
  const actor=portals[path]==='home'&&actors[owner][0]==='customer'?owner:portals[path]
  if(owner!==actor)return json({},403)
  const token=crypto.randomUUID()
  await db.batch([stmt('DELETE FROM tomo_access WHERE expires<=?',Date.now()),stmt('INSERT INTO tomo_access VALUES(?,?,?,?)',token,owner,actor,Date.now()+12*3600000),stmt('INSERT OR IGNORE INTO tomo_workspaces VALUES(?,1,?)',workspace,JSON.stringify(init()))])
  const page=path==='/chat'?'desk.html':actors[actor][0]==='customer'?'index.html':'staff.html'
  const html=assets[page][1].replace('<script src="/session.js"></script>','<script>const ticket='+JSON.stringify(token)+',profile='+JSON.stringify(actor)+'</script><script src="/session.js"></script>')
  return new Response(html,{headers:{...common,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self' data: 'unsafe-inline'; connect-src 'self'; form-action 'self'; object-src 'none'; base-uri 'none'"}})
 }
 const resource=assets[path.slice(1)]
 if(req.method==='GET'&&Array.isArray(resource)&&resource[0]!=='text/html'){
  const [type,data]=resource
  return new Response(type.startsWith('text')?data:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{'content-type':type,'cache-control':'private,max-age=60'}})
 }
 if(!['/api/demo','/api/wa','/api/language'].includes(path))return json({},404)
 const session=await stmt('SELECT actor FROM tomo_access WHERE token=? AND owner=? AND expires>?',req.headers.get('X-Session')||'',owner,Date.now()).first()
 if(!session||session.actor!==owner)return json({error:'انتهت الجلسة، افتح الرابط من جديد'},401)
 const who=session.actor,role=actors[who][0]
 if(path!=='/api/demo'&&role!=='customer'&&!(role==='rider'&&path==='/api/wa'))return json({},403)
 if(path==='/api/language')return json({active:false})
 const get=req.method==='GET'
 if(!get&&(req.method!=='POST'||req.headers.get('origin')&&req.headers.get('origin')!==url.origin))return json({},403)
 const raw=get?'':await req.text()
 if(raw.length>8000)return json({},413)
 const m=get?null:JSON.parse(raw)
 if(!get&&(!m||typeof m!=='object'))return json({},400)
 for(let i=0;i<4;i++){
 const row=await stmt('SELECT rev,CASE WHEN rev=? THEN NULL ELSE payload END AS payload FROM tomo_workspaces WHERE owner=?',get?Number(url.searchParams.get('rev'))||-1:-1,workspace).first()
 if(!row.payload)return json({rev:row.rev})
 const result=run(row,who,m,path==='/api/wa')
 const next=result.next;delete result.next
 if(next){
  if(next.length>950000)return json({error:'امتلأت مساحة التجربة'},409)
  const r=await stmt('UPDATE tomo_workspaces SET payload=?,rev=rev+1 WHERE owner=? AND rev=?',next,workspace,row.rev).run()
  if(!r.meta.changes)continue
 }
 return json(result)
 }
 return json({error:'حدّث الشاشة وراجع الطلب'},409)
 }catch(e){return json({error:e.status||e.constructor===Error&&!e.message.includes('D1')?e.message:'راجع بيانات العملية'},e.status||409)}
}}
