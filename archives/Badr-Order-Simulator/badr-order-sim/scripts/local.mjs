import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {randomBytes,createHmac} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';

import {pathToFileURL} from 'node:url';
const {default:worker}=await import(pathToFileURL(resolve('dist/server/index.js')));
const dir=resolve(process.env.GAZAR_STAGE_DIR||'.gazar-stage'),port=Number(process.env.PORT||4173);
mkdirSync(dir,{recursive:true,mode:0o700});const keyfile=dir+'/access.json';
if(!existsSync(keyfile)){const keys=Object.fromEntries(['STAGE_SIGNING_KEY','STAGE_A','STAGE_B','STAGE_C','STAGE_CASHIER'].map(k=>[k,randomBytes(32).toString('base64url')]));writeFileSync(keyfile,JSON.stringify(keys),{mode:0o600,flag:'wx'});}
const keys=JSON.parse(readFileSync(keyfile));
keys.STAGE_C??=createHmac('sha256',keys.STAGE_SIGNING_KEY).update('synthetic-c-login').digest('base64url');
if(process.argv.includes('--codes')){for(const k of ['STAGE_A','STAGE_B','STAGE_C','STAGE_CASHIER'])console.log(k,keys[k]);process.exit();}
const sqlite=new DatabaseSync(dir+'/staging.sqlite');for(const migration of ['0000_staging','0001_accounts'])sqlite.exec(readFileSync('drizzle/'+migration+'.sql','utf8'));
const DB={prepare(sql){const stmt=sqlite.prepare(sql);const query=(args=[])=>({bind:(...values)=>query(values),first:()=>stmt.get(...args),run:()=>({meta:{changes:stmt.run(...args).changes}})});return query();}};
const env={...keys,DB,LOCAL_LOOPBACK:true};
createServer(async(req,res)=>{
 try{if(req.headers.host!=='127.0.0.1:'+port){res.writeHead(403).end();return;}
 const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>10000){res.writeHead(413).end();return;}chunks.push(chunk);}
 const request=new Request('http://127.0.0.1:'+port+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined});
 const response=await worker.fetch(request,env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500).end();}
}).listen(port,'127.0.0.1',()=>console.log('Local order simulator http://127.0.0.1:'+port+'/'));
