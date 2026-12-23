import {queue} from './queue.mjs'
import {createServer} from 'node:http'
import {randomBytes,createHmac,timingSafeEqual} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {openHub,actors} from './hub.mjs'
import {pathToFileURL} from 'node:url'
const random=()=>randomBytes(24).toString('hex')
export function start(path=':memory:',queued=true){
 const hub=openHub(path),tokens=Object.fromEntries(Object.keys(actors).map(k=>[k,random()])),secret=random()
 const inbox=queued?queue(path,hub):null
 const files=new Set(readdirSync('storefront').map(f=>'/'+f))
 const server=createServer(async(req,res)=>{
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
  try{
   const host='127.0.0.1:'+server.address().port
   if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host)return send(403,{})
   const url=new URL(req.url,'http://'+host),p=url.pathname==='/'?'/index.html':url.pathname
   if(req.method==='GET'&&files.has(p)){
    const mime={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp'}[p.split('.').pop()]
    res.writeHead(200,{'Content-Type':mime+'; charset=utf-8','Content-Security-Policy':"default-src 'self' data: 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'",'Cache-Control':'no-store'})
    return res.end(readFileSync('storefront'+p))
   }
   const chunks=[];let size=0
   for await(const b of req){size+=b.length;if(size>32000)return send(413,{});chunks.push(b)}
   const raw=Buffer.concat(chunks)
   if(p==='/webhook/whatsapp'&&req.method==='POST'){
    // Offline fixture receiver. Only pre-bound dummy identities; never contacts Meta.
    const expected=Buffer.from('sha256='+createHmac('sha256',secret).update(raw).digest('hex'))
    const sig=Buffer.from(req.headers['x-hub-signature-256']||'')
    if(sig.length!==expected.length||!timingSafeEqual(sig,expected))return send(403,{})
    const body=JSON.parse(raw),batch=[]
    for(const e of body.entry)for(const c of e.changes){
     if(c.value.metadata.phone_number_id!=='TEST-BADR')return send(403,{})
     for(const msg of c.value.messages||[]){
      const who=new Map([['SYN-A','home'],['SYN-B','neighbor']]).get(msg.from)
      if(!who)return send(403,{})
      batch.push([who,{messageId:msg.id,text:msg.type==='text'?msg.text.body:'[رسالة غير نصية]'}])
     }
    }
    if(inbox)inbox.accept(batch);else for(const [who,m] of batch)hub.run(who,m,true)
    return send(200,{received:batch.length})
   }
   if(inbox&&p.startsWith('/local/tomo/')&&req.method==='POST'&&req.headers['x-tomo-fixture']==='synthetic-only'&&!req.headers.origin){
    return send(200,await inbox.step(p.split('/').pop(),url.searchParams.get('seq')))
   }
   const who=Object.keys(tokens).find(k=>req.headers.authorization==='Bearer '+tokens[k])
   if(!who)return send(401,{error:'افتح رابط الدور من الجهاز المحلي'})
   if(p==='/api/language')return send(200,{active:false})
   if(!['/api/demo','/api/wa'].includes(p))return send(404,{})
   if(!['GET','POST'].includes(req.method))return send(405,{})
   const data=hub.run(who,req.method==='POST'?JSON.parse(raw):null,p==='/api/wa')
   send(200,req.method==='GET'&&Number(url.searchParams.get('rev'))===data.rev?{rev:data.rev}:data)
  }catch(e){send(e.status||(e.constructor===Error?409:400),{error:e.status||e.constructor===Error?e.message:'راجع البيانات'})}
 })
 server.on('close',()=>{inbox?.close();hub.close()})
 return {server,tokens,secret}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const {server,tokens}=start('badr-test.sqlite')
 server.listen(18787,'127.0.0.1',()=>{for(const [role,key] of Object.entries(tokens))console.log(role,'http://127.0.0.1:'+server.address().port+'/desk.html#'+key)})
}
