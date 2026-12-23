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
  page.on('pageerror',e=>console.log('error',e.message))
  for(const route of [require('url').pathToFileURL(process.cwd()+'/TOMO-Mobile.html').href,url+'/shop']){
   await page.goto(route);await page.waitForSelector('article');await page.evaluate(()=>document.fonts.ready)
   await page.screenshot({path:'/tmp/store.png'});
   const click=t=>page.getByText(t,{exact:true}).first().click()
   for(const width of [360,390,430]){
    await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   await click('فاكهة');assert.equal(await page.locator('article').count(),2);
   await page.locator('.add').first().click();await click('الكل');
   await page.click('.cta');await page.locator('input[type=checkbox]').last().check();
   await click('ضيف الناقص للسلة');await page.waitForSelector('.item');
   assert.equal(await page.locator('.item').count(),3);
   assert.equal(await page.getByText('راجع الطلب',{exact:true}).count(),0);
   await click('كمّل التسوّق');await page.fill('#find','خيار');await page.click('.add');
   for(let i=0;i<9;i++)await page.locator('.counter button').first().click();
   await page.click('footer button');await click('راجع الطلب');await page.selectOption('#pay','instapay');
   await page.locator('dialog .main').click();await page.getByText('تم التأكيد التجريبي').waitFor();
   console.log('PASS',route.split('/').pop(),await page.locator('#inside').innerText())
  }
  assert.deepEqual(errors,[]);const rows=(await a.db.query("select id,payment_method,status from liba.orders")).rows;
  assert.equal(rows.length,1);assert.equal(rows[0].status,'confirmed');assert.equal(rows[0].payment_method,'instapay');console.log(rows)
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));await a.db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
