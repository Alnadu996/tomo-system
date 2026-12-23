const assert=require('node:assert/strict'),http=require('node:http'),{setup}=require('./server.cjs');
const {chromium}=require(process.env.TOMO_PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const a=await setup(),server=http.createServer(a.app);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.TOMO_CHROMIUM||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(7000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
 const api=async(role='cashier',body,status=200)=>{
  const r=await fetch(url+'/api/badr',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+a.tokens[role],'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  assert.equal(r.status,status);return r.json()
 };
 const item=d=>d.items.find(i=>i.sku==='cucumber');
 const login=async role=>{await page.fill('#staff-token',a.tokens[role]);await page.getByRole('button',{name:'هات الطلبات من النظام'}).click()};
 await page.click('#tab-staff');await login('admin');
 for(const [field,v] of Object.entries({'cucumber-received':5000,'cucumber-sell':42,'cucumber-buy':26,'zone-charge':20,'zone-cost':28}))await page.fill('#badr-'+field,String(v));
 await page.click('#badr button');await page.getByText('اتحفظت نسخة الكتالوج 2').waitFor();
 const store=await (await fetch(url+'/api/store')).json();
 assert.deepEqual(item(store),{sku:'cucumber',sell:4200,available:5000});assert.equal(store.charge,2000);
 await page.click('#tab-site');await page.locator('#cart small').filter({hasText:/42.00/}).waitFor();await page.click('#tab-staff');
 const config=await api();assert.equal(item(config).available,5000);
 await api('rider',null,403);await api('cashier',config,403);
 let n=0;
 const send=async(h,type,extra)=>(await a.event({id:'BDR-'+(++n),type,household:h,now:'2026-12-19T09:00:00Z',...extra})).outcome;
 const wa=(h,text)=>send(h,'customer',{text});
 const [h,k]=['SYN-BDR-A','SYN-BDR-B'];
 const x=await wa(h,'5 كيلو خيار'),y=await wa(k,'5 كيلو خيار');
 assert.equal(x.total,23315);assert.equal(y.total,x.total);
 const approve=(who,q)=>wa(who,'موافق '+q.order+' V1 بمبلغ 233.15');
 assert.equal((await approve(h,x)).code,'confirmed');
 assert.equal((await approve(k,y)).code,'out_of_stock');
 assert.equal((await wa(k,'5 كيلو خيار')).code,'out_of_stock');
 assert.equal(item(await api()).held,5000);
 assert.equal((await send(h,'cancel',{actor:'cashier',order_id:x.order})).code,'cancelled');
 assert.equal(item(await api()).available,5000);
 assert.equal((await approve(k,y)).code,'confirmed');
 console.log('PASS reservation race, no oversell, release, admin and cashier permissions, dynamic selling price and delivery');
 item(config).received=4999;await api('admin',config,409);
 item(config).received=5000;item(config).buy=3000;config.cost=4000;
 await api('admin',config);await api('admin',config,409);
 const step=async(type,actor,extra,code)=>assert.equal((await send(k,type,{order_id:y.order,actor,...extra})).code,code);
 await step('prepare','prep',{version:1,bag:[{sku:'cucumber',qty:5000,unit:'g'}]},'prepared');
 await step('dispatch','prep',{rider:'rider'},'with_rider');
 await step('deliver_cash','rider',{amount:23315},'cash_with_rider');
 const result=await api();assert.deepEqual(result.sales,[{id:y.order,total:23315,goods:13000,trip:2800,contribution:7515}]);
 assert.deepEqual([item(result).available,item(result).held,item(result).sold],[0,0,5000]);
 await login('cashier');await page.locator('#badr').getByText(/75.15/).waitFor();
 assert.equal(await page.locator('#badr input').count(),0);
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 console.log('PASS 390px, old quote cost retained, no double deduction, stale update blocked',result.sales);
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));await a.db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
