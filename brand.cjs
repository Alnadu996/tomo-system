const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']})
const path='/mnt/data/Tomo/',p=await b.newPage({deviceScaleFactor:2})
const f=fs.readFileSync('kit/source/font.woff2').toString('base64'),s=fs.readFileSync('generated_images/'+fs.readdirSync('generated_images').find(x=>x.startsWith('exec-b21'))).toString('base64')
async function make(name,w,h,i,title='',sub=''){
let cover=w===820,video=h===960,ava=!title,sz=cover?360:540,bg=i===0||i===2?'#d6f508':'#014934',ink=i===0||i===2?'#00442a':'#daff18'
await p.setViewportSize({width:w,height:h})
await p.setContent(`<style>@font-face{font-family:t;src:url(data:font/woff2;base64,${f})}body{margin:0;overflow:hidden;background:${bg};color:${ink};font:900 54px/1.34 t;text-align:center}section{width:${sz}px;height:${sz}px;position:absolute;left:0;bottom:${video?165:0}px;background:url(data:image/png;base64,${s}) ${i%2?'99.8%':'0.2%'} ${i>1?'99.8%':'0.2%'}/201% auto;${ava?'':cover?'mask-image:linear-gradient(to right,black 90%,transparent)':'mask-image:linear-gradient(to bottom,transparent,black 6%,black 94%,'+(video?'transparent':'black')+')'}}div{direction:rtl;position:absolute;right:${cover?45:0}px;top:${cover?42:video?110:21}px;width:${cover?396:540}px;font-size:${cover?118:video?48:51}px;letter-spacing:0}small{display:block;color:${i%3?'#fff9e8':ink};font-size:${cover?30:video?26:23}px;font-weight:800;margin-top:6px}</style><section></section><div>${title}<small style="color:${[2,0].includes(i)?ink:'#fff9e8'}">${sub}</small></div>`)
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path+name+'.jpg',quality:96})
}
await make('Avatar',540,540,0);await make('Cover',820,360,1,'تومو','خضار وفاكهة في بدر')
for(const [j,[i,t,u]]of [[2,'يا أهلاً يا بدر!','أنا تومو، جارك الجديد'],[3,'هناكل إيه النهارده؟','قولّي الميزانية وعدد الأفراد'],[1,'طماطم للسلطة؟','ولا للتسبيكة؟']].entries())await make('Post'+(j+1),540,675,i,t,u)
for(const [j,[i,t,u]]of [[2,'يا أهل بدر!','عندكم نفس السؤال كل يوم؟'],[3,'هناكل إيه النهارده؟','طب إيه رأيكم في صينية بطاطس؟'],[1,'قولّي إنتوا كام واحد','وميزانية الغدا كام؟'],[0,'تومو • قريبًا في بدر','خضار وفاكهة لحد باب البيت']].entries())await make('Story'+(j+1),540,960,i,t,u)
await b.close()})()
