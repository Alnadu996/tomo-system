const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']}),p=await b.newPage()
await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${fs.readFileSync('kit/source/font.woff2').toString('base64')})}</style><canvas width=1080 height=1920></canvas><img src="data:image/jpeg;base64,${fs.readFileSync('Avatar.jpg').toString('base64')}">`)
await p.evaluate(async()=>{await document.fonts.load('900 48px C');await document.images[0].decode()
let cv=document.querySelector('canvas'),g=cv.getContext('2d'),D='#014934',L='#d6f508',W='#fff4db',O='#ff8224',R='#f34a32',s=Math.sin,P=Math.PI
let box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},e=(x,y,w,h,c,a=0,l=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,2*P);g.fillStyle=c;g.fill();if(l){g.strokeStyle=D;g.lineWidth=l;g.stroke()}},txt=(a,y,f,c,x=270)=>{g.fillStyle=c;g.font='900 '+f+'px C';g.direction='rtl';g.textAlign='center';g.fillText(a,x,y,444)},fruit=(x,y,r,c)=>{e(x,y,r,r*.91,c,0,3);for(let k=-1;k<=1;k++)e(x+k*r*.26,y-r*.83,r*.32,r*.1,D,k*.6);e(x-r*.42,y-r*.31,r*.17,r*.08,'#ffffff99',-.66)}
window.draw=(n,amp)=>{
let t=n/25,times=[0,2.48,3.65,4.6,6.96,8.95,9.88,12.25,14.22,16.41],q=times.filter(x=>x<=t).length-1,u=t-times[q],last=q>=9,
lines=[['خضار وفاكهة','لحدّ بابك'],['بتنقيتك إنت!','حتى وإنت في البيت'],['طب إزّاي؟','تعالى أقولّك'],['هات طماطم','هسألك الأول…'],['للسلطة؟','ولا للتسبيكة؟'],['والموز؟',''],['للنهارده؟','ولا شوية لبكرة؟'],['أنا تومو','عينك في السوق'],['بنجهّز للافتتاح','في مدينة بدر'],['تابع تومو','واعرف هنفتح إمتى']][q];
g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,540,960)
let grad=g.createLinearGradient(0,0,0,330);grad.addColorStop(0,'#001a10a0');grad.addColorStop(1,'#001a1000');g.fillStyle=grad;g.fillRect(0,0,540,330)
function word(a,x,y,f,c,w){g.fillStyle=c;g.font='900 '+f+'px C';g.direction='rtl';g.textAlign='center';g.fillText(a,x,y,w)}
box(64,94,227,48,24,D);e(86,118,27,27,L);g.save();g.beginPath();g.arc(86,118,24,0,2*P);g.clip();g.drawImage(document.images[0],62,94,48,48);g.restore()
word('تومو  •  عينك في السوق',198,125,16,W,166)
box(327,96,143,42,21,L);word('قريبًا في بدر',398,124,19,D,125)
let z=Math.min(1,Math.max(0,(t-16.15)/.45));z=z*z*(3-2*z)
let top=614-z*294
for(let j of [0,1]){g.beginPath();g.moveTo(0,top+12*j);g.quadraticCurveTo(240,top-47+12*j,540,top+4+12*j);g.lineTo(540,960);g.lineTo(0,960);g.fillStyle=j?D:L;g.fill()}
let x=132+123*z,y=605-180*z,scale=.65+.47*z
g.save();g.translate(x,y);g.scale(scale,scale)
g.save();g.beginPath();g.arc(0,0,148,0,2*P);g.fillStyle=L;g.fill();g.clip();e(0,25,132,116,'#bdda08');g.restore()
g.save();g.beginPath();g.moveTo(-148,-222);g.lineTo(148,-222);g.lineTo(148,0);g.arc(0,0,148,0,P);g.clip()
g.translate(0,-30);g.scale(.89,.89)
let bob=6*s(t*4),blink=Math.abs(s((t+.2)*1.72))<.087
g.save();g.translate(0,bob);g.rotate(.075*s(t*2.4)+.09*Math.exp(-4*u))
e(0,157,86,85,O,0,6)
for(let k of [-1,1]){g.save();g.translate(38*k,-23);g.rotate(k*(.43+.13*s(t*4+k)));e(0,-57,30,78,W,0,6);e(0,-57,15,55,'#ff9379');g.restore()}
e(0,40,112,86,W,0,6)
for(let k of [-1,1]){e(k*68,60,16,13,'#ff9670');e(k*41,35,8,blink?1.6:11,D);if(!blink)e(k*41+2,31,2,3,W);e(k*42,10-6*(k==1&&q==1),11,3,D,-.26*k);for(let j=0;j<2;j++)e(k*103,51+j*13,15,2,D,k*(j-.5)*.45)}
e(0,46,8,5,R);let h=amp*14+2;e(0,60+h*.55,12+amp*5,h,D);if(h>5)e(0,60+h*1.07,8,h*.33,'#ff8767');g.restore()
g.restore()
for(let k of [-1,1]){let lift=k===1&&[2,4,5,7,9].includes(q)?42+14*s(t*9):0;e(k*94,102-lift+3*s(5*t),29,20,W,-k*(.52+lift/68),5)}
g.restore()
let dy=9*Math.exp(-u*10)
if(!last){word(lines[0],346,674+dy,37,L,235);word(lines[1],346,725+dy,30,W,236);word('بنجهّز لتوصيل الخضار والفاكهة في بدر',251,804,20,W,412)}
else{word(lines[0],255,676+dy,47,L,410);word(lines[1],255,733+dy,33,W,397);box(104,763,302,55,27,L);word('تومو  •  عينك في السوق',255,800,24,D,280)}
return cv.toDataURL('image/png').split(',')[1]}})
const data=JSON.parse(fs.readFileSync('spot/speech.json'))
for(let n=300;n<420;n++){let buf=Buffer.from(await p.evaluate(a=>draw(...a),[n,data.amp[n]||0]),'base64');fs.writeFileSync('spot/eframes/'+n+'.png',buf)}
await b.close()})()
