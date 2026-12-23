const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox']});try{let p=await b.newPage({viewport:{width:360,height:800}});p.on('pageerror',e=>console.log('ERROR',e.message));await p.goto('file:///mnt/data/TOMO-Growth.html');console.log(await p.evaluate(()=>{let result=[];for(let i=0;i<6;i++){go(i);result.push([i,document.body.scrollWidth,$('main').innerText.length])}return result}));console.log(await p.evaluate(()=>{go(1);return [$('card').innerText,meals.length,items.length]}));let checks=await p.evaluate(()=>{
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
go(1);check($('card').innerText.includes('23.84')&&!$('card').innerText.includes('\\n'),'cost')
for(let i=1;i<=7;i++){$('dish').value=i;calculate();check($('card')?.innerText.includes(meals[i-1][0]),'recipe'+i)}
$('dish').value=1;$('limit').value=0;calculate();check(!$('card'),'limit')
for(let [k] of items)$(k).value=3000;calculate();check($('card').innerText.includes('0.00'),'pantry')
$('people').value=13;calculate();check(!$('card'),'range')
for(day=0;day<14;day++){go(2);check($('date').value===String(day)&&$('tt').innerText.length>35,'script')}
day=0;go(4);check($('main').querySelectorAll('a').length===16,'evidence');go(3);check($('main').querySelectorAll('button').length===3,'drafts')
go(5);$('net').value=2;$('source').value='SIM';$('m1').value=100;record('logs')
$('person').value='A';record('events');$('actor').value=1;$('person').value='B';record('events')
$('actor').value=0;$('person').value='A';$('kind').value=1;$('code').value='T001';record('events')
$('kind').value=2;record('events');check(db.events.length===3,'self');$('person').value='C';record('events')
$('region').value=1;$('ok').value=1;$('hh').value='HH-A';$('discovery').value='friend'
for(let i=0;i<5;i++)$('o'+i).value=[218,180,0,0,0][i]
for(let j=0;j<2;j++){$('oid').value='T'+j;record('orders')}
go(0);let t=$('main').innerText;check(t.includes('76.00')&&t.includes('طلبات مكتملة من تيك توك 1')&&t.includes('رجعوا بكود 1'),'tracking')
return [db.logs.length,db.events.length,db.orders.length]})
await p.reload();assert.deepEqual(await p.evaluate(()=>[db.logs.length,db.events.length,db.orders.length]),checks);console.log('PASS all recipes, price, range, 14 days, citations, metrics, referrals, order margin, persistence')
}finally{await b.close()}})()
