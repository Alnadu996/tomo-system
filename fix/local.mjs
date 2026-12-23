import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import app from './dist/server/index.js'
export async function start(){
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync(new URL('drizzle/0000_tomo.sql',import.meta.url),'utf8'))
 const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {first:()=>s.get(...args),run:()=>({meta:s.run(...args)})}}}},batch(cs){db.exec('BEGIN');try{const results=cs.map(c=>c.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}}
 const seed=()=>randomBytes(32).toString('hex'),sessions=new Map(),pair=new Map(),links={}
 let base
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Frame-Options','DENY')
  function reject(code){res.writeHead(code);res.end('Local test only')}
  try{
   if('http://'+req.headers.host!==base||req.method!=='GET'&&(req.method!=='POST'||req.headers.origin!==base))return reject(403)
   let body=''
   req.setEncoding('utf8')
   for await(const c of req){body+=c;if(body.length>8000)return reject(413)}
   if(req.url==='/join'&&req.method==='GET'){
    res.setHeader('Content-Type','text/html;charset=utf-8')
    return res.end(`<!doctype html><meta charset=utf-8><p dir=rtl>تجربة تومو المحلية</p><script>const code=location.hash.slice(1);history.replaceState(null,'','/join');fetch('/join',{method:'POST',body:code}).then(async r=>{if(r.ok)location.replace(await r.text());else document.body.textContent='انتهى رابط الدخول أو اتستخدم قبل كده'})</script>`)
   }
   if(req.url==='/join'){
    const entry=pair.get(body)
    if(!entry||Date.now()>entry.exp)return reject(403)
    pair.delete(body)
    const id=seed();sessions.set(id,{member:entry.member,exp:Date.now()+3600000})
    res.setHeader('Set-Cookie','tomo'+server.address().port+'='+id+'; Max-Age=3600; HttpOnly; SameSite=Strict; Path=/')
    return res.end('/'+entry.path)
   }
   const key='tomo'+server.address().port+'=',id=req.headers.cookie?.split('; ').find(x=>x.startsWith(key))?.slice(key.length)
   const session=sessions.get(id)
   if(!session||session.exp<Date.now())return reject(401)
   const response=await app.fetch(new Request(base+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{DB,member:session.member})
   res.writeHead(response.status,{...Object.fromEntries(response.headers),'cache-control':'no-store'})
   res.end(Buffer.from(await response.arrayBuffer()))
  }catch{reject(400)}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 base='http://127.0.0.1:'+server.address().port
 const roles={store:'home',chat:'neighbor',prep:'prep',pos:'cash',admin:'manager',inventory:'stock',rider:'rider','rider-2':'other'}
 for(let i=3;i<=10;i++)roles['buyer'+i]='buyer'+i
 for(const [label,member] of Object.entries(roles)){
  const code=seed()
  pair.set(code,{member,path:label.startsWith('buyer')?'store':label,exp:Date.now()+900000})
  links[label]=base+'/join#'+code
 }
 return {links,base,stop(){server.close();server.closeAllConnections();db.close()}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {links}=await start()
 console.log('Local only. One-time links, separate private browser profiles, no live messages.')
 for(const [role,url] of Object.entries(links))console.log(role,url)
}
