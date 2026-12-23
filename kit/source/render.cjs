const {chromium}=require('playwright'),path=require('path')
;(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME, args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1800,height:2000}})
for(const [k,max] of Object.entries({avatar:1,cover:1,post:9,story:10,deal:3,hl:6})){
for(let i=1;i<=max;i++){await p.goto('file://'+path.resolve('studio.html')+'?type='+k+'&n='+i);await p.evaluate(()=>document.fonts.ready);await p.locator('main').screenshot({path:'../art/'+k+i+'.jpg',quality:95})}}
await b.close()})()
