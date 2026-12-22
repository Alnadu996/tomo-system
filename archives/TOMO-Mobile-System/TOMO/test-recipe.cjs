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

  const parse=require('./parser');
  for(const text of ['1000 جم بطاطس','١٠٠٠ جم كوسة','1 كيلو بطاطس'])assert.equal(parse({type:'customer',text}).items[0].qty,1000);
  assert.equal(parse({type:'customer',text:'50001 جم خيار'}).kind,'clarify');
  const click=async(selector,route)=>{
    const [r]=await Promise.all([page.waitForResponse(r=>r.url().endsWith(route)),page.click(selector)]);
    assert.ok(r.ok());return r.json()
  };
  async function wa(text){
    await page.click('#tab-whatsapp');await page.fill('#wa-text',text);
    return click('#wa-form button[type=submit]','/mock/whatsapp')
  }
  await page.fill('#cucumber-weight','3950');
  const plan=(await wa('وصفة صينية ٤ عندي بصل')).plan;
  const count=async()=>(await a.db.query('select count(*)::int n from liba.orders')).rows[0].n;
  assert.equal(await count(),0);
  await page.click('#wa-thread button');
  assert.ok(await page.isDisabled('#wa-thread button'));
  await wa('وصفة صينية ٤ عندي بصل');
  await page.locator('#wa-thread button').first().click();
  await page.click('#tab-site');
  for(const [sku,w] of Object.entries({potato:1000,'tomato-soft':500,onion:0,cucumber:3950,'tomato-firm':0,zucchini:0}))assert.equal(await page.inputValue('#'+sku+'-weight'),String(w));
  assert.equal(await count(),0);
  const draft=()=>click('#draft-form button[type=submit]','/site/draft');
  const id=(await draft()).order_id;
  assert.equal((await draft()).order_id,id);assert.equal(await count(),1);
  const quote=(await click('#site-offer','/site/offer')).outcome;
  assert.equal(quote.total,21800);
  const q=(await a.read(id)).quotes[0];
  assert.deepEqual([q.subtotal,q.fee,q.delivery],[20000,300,1500]);
  assert.equal((await a.read(id)).order.order_state,'new');
  assert.equal((await wa('موافق '+id+' V1 بمبلغ 218')).outcome.code,'confirmed');
  assert.equal((await wa('الدفع '+id+' انستاباي')).outcome.code,'payment_selected');
  const action=async(role,type,extra,expected)=>{
   const res=await fetch(url+'/api/staff/action',{method:'POST',headers:{Authorization:'Bearer '+a.tokens[role],'Content-Type':'application/json'},body:JSON.stringify({order_id:id,type,...extra})});
   const result=await res.json();assert.equal(result.outcome?.code,expected,JSON.stringify(result));console.log(id,role,expected);
  };
  console.log('PASS mobile recipe + pantry + existing items + draft replay + same ID across channels',plan.items,q.subtotal,q.fee,q.delivery,quote.total);
  await action('prep','prepare',{version:1,bag:[...plan.items,{sku:'cucumber',qty:3950,unit:'g'}]},'prepared');
  await action('prep','dispatch',{rider:'rider'},'with_rider');
  await action('rider','deliver_transfer',{},'delivered_uncollected');
  assert.deepEqual((await a.read(id)).ledger.map(x=>x.kind),['sale']);
  const proof={reference:'SYN-TX-RECIPE',method:'instapay',amount:21800};
  await action('cashier','transfer_verified',proof,'transfer_paid');
  await action('cashier','transfer_verified',proof,'duplicate_payment');
  const z=await a.read(id);assert.equal(z.order.order_state,'paid');assert.equal(z.ledger.length,2);
  assert.equal(await count(),1);assert.deepEqual(errors,[]);
  console.log('PASS recipe to paid',z.ledger);
  await page.click('#tab-site');await page.getByText('ابدأ سلة جديدة',{exact:true}).click();
  await wa('وصفة كوسة 4');await page.locator('#wa-thread button').first().click();
  assert.equal(await page.inputValue('#zucchini-weight'),'1000');
  const small=(await draft()).order_id;
  assert.equal((await click('#site-offer','/site/offer')).outcome.code,'below_minimum');
  assert.equal((await a.read(small)).quotes.length,0);
  console.log('PASS zucchini below minimum, no quote');
  await wa('وصفة سلطة 4 عندي طماطم، خيار، بصل');
  assert.equal(await page.locator('#wa-thread article').first().locator('button').count(),0);
  assert.equal(await count(),2);console.log('PASS pantry complete, no extra draft');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));await a.db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
