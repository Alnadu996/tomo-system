import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import './build.mjs';
const dir=mkdtempSync(join(tmpdir(),'gazar-accounting-')),base='http://127.0.0.1:44195';
const server=spawn(process.execPath,['scripts/local.mjs'],{env:{...process.env,PORT:'44195',GAZAR_STAGE_DIR:dir},stdio:['ignore','pipe','inherit']});
try{
 await once(server.stdout,'data');const keys=JSON.parse(readFileSync(join(dir,'access.json')));
 async function login(role){const r=await fetch(base+'/api/login',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({role,code:keys['STAGE_'+role.toUpperCase()]})});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0];}
 const staff=await login('cashier'),web=await login('a'),view=async cookie=>(await fetch(base+'/api/view',{headers:{cookie}})).json();
 async function action(cookie,op,args={},expected=200){const v=await view(cookie),body={op,eventId:crypto.randomUUID(),version:v.version,...args};const r=await fetch(base+'/api/action',{method:'POST',headers:{cookie,origin:base,'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json();assert.equal(r.status,expected,JSON.stringify(j));return j;}
 const ledger=(kind,ref,args={},status=200)=>action(staff,'ledger',{kind,ref,...args},status);
 assert.equal((await view(web)).finance,undefined);
 await action(web,'ledger',{kind:'overhead',ref:'fake',amount:20},403);
 const item=(await view(staff)).products.find(x=>x.id==='potato');
 await action(staff,'product',{item:item.id,previous:JSON.stringify([item.price,item.cost,item.stock]),price:27,cost:item.cost,stock:item.stock});
 for(let i=0;i<10;i++)await action(web,'add',{item:item.id});
 const id=(await action(web,'confirm',{quote:(await view(web)).quote})).orderId;
 const read=async()=>(await view(staff)).orders.find(x=>x.id===id);
 const change=async(op,args={})=>action(staff,op,{id,revision:(await read()).revision,...args});
 await change('weight',{item:item.id,gross:10.2,tare:.2});for(let i=0;i<4;i++)await change('advance');assert.equal((await read()).final,300);
 await ledger('purchase','LOT-A',{item:item.id,quantity:5000,amount:9000});
 await ledger('cost','COST-1',{id,pack:1000,rider:3500},409);
 await ledger('purchase','LOT-B',{item:item.id,quantity:5000,amount:11000});
 await ledger('cost','COST-1',{id,pack:1000,rider:3500});await ledger('cost','COST-2',{id,pack:1000,rider:3500},409);
 const balances=async()=>{const {journal}= (await view(staff)).finance;const b={};for(const e of journal){assert.equal(e.lines.reduce((n,[,v])=>n+v,0),0);for(const [k,v] of e.lines)b[k]=(b[k]||0)+v;}return b;};
 await action(staff,'cash',{id,revision:(await read()).revision},409);await change('cash',{proof:'DEMO-COD-001',verified:true,received:30000});let b=await balances();assert.equal(b.courierCash,30000);assert.equal(b.till||0,0);assert.equal(-(b.goods+b.delivery+b.cogs+b.pack+b.rider),5500);
 const ev=crypto.randomUUID();await ledger('remit','PART-1',{id,amount:6500,retained:3500,eventId:ev});assert.equal((await ledger('remit','PART-1',{id,amount:6500,retained:3500,eventId:ev})).duplicate,true);
 await ledger('remit','PART-1',{id,amount:100,retained:0},409);await ledger('remit','EXCESS',{id,amount:20001,retained:0},409);await ledger('remit','PART-2',{id,amount:20000,retained:0});
 b=await balances();assert.equal(b.till,26500);assert.equal(b.courierCash,0);assert.equal(b.riderDue,0);
 await ledger('return','RETURN-1',{id,amount:2000});await ledger('refund','REFUND-1',{id,account:'till',amount:2000});await ledger('refund','REFUND-2',{id,account:'till',amount:1},409);
 await ledger('overhead','RENT',{amount:500});await ledger('reverse','FIX-RENT',{original:'RENT'});await ledger('reverse','FIX-RENT2',{original:'RENT'},409);
 await ledger('purchase','LOT-C',{item:item.id,quantity:2000,amount:2000});await ledger('waste','WASTE-1',{lot:'LOT-C',quantity:100});
 b=await balances();assert.equal(b.till,24500);assert.equal(b.waste,100);assert.equal(b.overhead,0);
 console.log(JSON.stringify({id,invoice:300,cogs:200,packing:10,rider:35,contribution:55,courierBefore:300,tillBefore:0,tillAfter:265,refund:20,waste:1,periodAfterReturnAndWaste:34}));
}finally{server.kill();await once(server,'exit');rmSync(dir,{recursive:true,force:true});}
