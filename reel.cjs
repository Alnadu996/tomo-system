const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']}),p=await b.newPage()
await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${fs.readFileSync('kit/source/font.woff2').toString('base64')})}</style><canvas width=1080 height=1920></canvas><img src="data:image/png;base64,${fs.readFileSync('generated_images/exec-b21c9743-a297-4e68-8e96-d284c0684caf.png').toString('base64')}">`)
await p.evaluate(async()=>{await document.fonts.load('900 48px C');await document.images[0].decode()
let cv=document.querySelector('canvas'),g=cv.getContext('2d'),D='#014934',L='#d6f508',W='#fff4db',O='#ff8224',R='#f34a32',s=Math.sin,P=Math.PI
let box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},e=(x,y,w,h,c,a=0,l=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,2*P);g.fillStyle=c;g.fill();if(l){g.strokeStyle=D;g.lineWidth=l;g.stroke()}},txt=(a,y,f,c,x=270)=>{g.fillStyle=c;g.font='900 '+f+'px C';g.direction='rtl';g.textAlign='center';g.fillText(a,x,y,444)},fruit=(x,y,r,c)=>{e(x,y,r,r*.91,c,0,3);for(let k=-1;k<=1;k++)e(x+k*r*.26,y-r*.83,r*.32,r*.1,D,k*.6);e(x-r*.42,y-r*.31,r*.17,r*.08,'#ffffff99',-.66)}
let src=document.images[0],cl=x=>Math.min(1,Math.max(x,0)),ease=x=>1-(1-cl(x))**3
function stroke(a,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();a.forEach(([x,y])=>g.lineTo(x,y));g.stroke()}
function hero(n,t){
let d=n?D:L,b=n?L:D
g.fillStyle=d;g.fillRect(0,0,540,960)
let im=g.createLinearGradient(0,300,0,375);im.addColorStop(0,d);im.addColorStop(1,n?'#01493400':'#d6f50800')
g.drawImage(src,n?631:3,n?3:631,619,619,0,300,540,540)
g.fillStyle=im;g.fillRect(0,300,540,76)
for(let k=0;k<4;k++){let a=1+.3*s(t*5+k*2),x=[53,432,98,460][k],y=[488,412,394,553][k]+8*s(t*3+k);g.save();g.translate(x,y);g.scale(a,a);g.rotate(.3*s(t*3));stroke([[0,-11],[0,11]],b,4);stroke([[-9,0],[9,0]],b,4);g.restore()}
}
function tag(y,c,d,str,w=288){box(262-w/2,y-36,w,50,25,c);txt(str,y,25,d,262)}
function scoot(t){
g.fillStyle=L;g.fillRect(0,0,540,960)
for(let j=0;j<7;j++){let x=j*123-((t*105)%123)-50,y=424+55*s(j*3.5);box(x,y,110,700-y,4,'#bada2b');for(let a of [19,62])for(let k=0;k<3;k++)box(x+a,y+20+k*55,25,32,4,'#d7ed64')}
box(0,681,540,300,0,D)
for(let j=0;j<6;j++)box(j*128-((t*420)%128),723,75,7,4,W)
g.save();g.translate(255-480*(1-ease(t/1.3))+5*t,604)
e(0,86,198,13,'#003528')
for(let x of [-111,111]){e(x,34,46,46,D);e(x,34,29,29,W);for(let k=0;k<3;k++){let phi=t*9+k*P/3;stroke([[x-26*s(phi),34-26*Math.cos(phi)],[x+26*s(phi),34+26*Math.cos(phi)]],O,4)}e(x,34,10,10,D)}
g.translate(0,2*s(17*t))
box(-165,-106,112,89,13,D);box(-159,-100,100,77,10,W);txt('تومو',-51,28,D,-109)
for(let k=0;k<3;k++)fruit(-143+k*34,-111,19,k===1?O:R)
g.save();g.translate(-16,-143);g.rotate(.04*s(t*5))
for(let k of [-1,1]){g.save();g.translate(k*26,-43);g.rotate(-.49+.28*k+.09*s(12*t));e(0,-45,21,64,W,0,5);e(0,-47,10,46,'#ff9977');g.restore()}
e(-12,86,49,66,W,0,6);e(0,0,77,63,W,0,6);for(let k of [-1,1]){e(18+k*31,-3,6,Math.abs(s(2.5*t))<.1?1:9,D);e(15+k*45,14,10,6,'#ff9577')}
e(20,9,6,4,R);e(20,22,8,6,D);g.restore()
stroke([[96,-92],[115,9],[58,32],[-88,32]],D,29);stroke([[96,-92],[115,9],[58,32],[-88,32]],O,17)
box(-163,-31,185,63,31,D);box(-156,-24,171,49,24,O);box(-120,-43,115,17,8,D)
stroke([[97,-86],[61,-86]],D,10);e(107,-82,21,18,W,0,5);e(20,-68,40,16,W,-.45,5)
g.restore()
}
window.draw=(i,n)=>{let t=n/25,q=t<5?0:t<9?1:t<12?2:3,u=t-[0,5,9,12][q]
g.setTransform(2,0,0,2,0,0)
if(q===0){
hero(1,u);tag(119,L,D,'تومو  •  قريبًا في بدر')
txt(u<2.5?'خضار وفاكهة':'تومو بينقّيلك',218,59,W,261)
txt(u<2.5?'لحدّ بابك':'على ذوقك',301,61,L,261)
box(0,788,540,180,0,D);tag(774,L,D,u<2.5?'ينقّيلك على ذوقك':'إزاي؟ شوف الطماطم',360)
}else if(q===1){
g.fillStyle=W;g.fillRect(0,0,540,960)
tag(119,D,L,'تومو  •  عينك في السوق',330)
txt('كيلو طماطم؟',228,56,D)
txt('قسّمه على ذوقك',293,35,D)
for(let k of [1,-1]){let x=267+115*k,v=u-(k<0?1.45:.15);box(x-108,363,216,365,33,D);box(x-102,369,204,353,28,k>0?L:'#ffad65')
if(v<0){txt('؟',580,88,D,x);continue}
for(let j of [0,1,2]){let z=ease((v-j*.12)/.48);if(z>0)fruit(x+(j-1)*44,(j===1?463:517)-155*(1-z),43*z,k>0?'#ff774e':'#ed3926')}
txt(k>0?'نص جامد':'نص مستوي',625,29,D,x);txt(k>0?'للسّلطة':'للتسبيكة',671,25,D,x)}
if(u>2.4)tag(812,D,W,'وإنت بتحبّها إزاي؟',320)
}else if(q===2){scoot(u);tag(119,D,L,'تومو  •  قريبًا في بدر');txt('من السوق',205,52,D);txt('لحدّ بابك',263,46,D);txt('خضار وفاكهة على ذوقك',805,31,W,260)
}else{hero(0,u);tag(119,D,L,'قريبًا في بدر',253);txt('تومو',217,74,D);txt('عينك في السوق',293,48,D);box(0,772,540,200,0,L);tag(765,D,W,'تابعنا عشان تعرف ميعاد الفتح',432)}
if(q>0&&u<.24){let x=540*ease(u/.24);box(x-580,0,580,960,0,q===1?D:W)}
return cv.toDataURL('image/jpeg',.91).split(',')[1]}})
for(let i=0;i<1;i++){let f=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','-','-threads','3','-pix_fmt','yuv420p','-vcodec','libx264','-preset','veryfast','-crf','18','-movflags','faststart','/mnt/data/Tomo-Market.mp4'],{stdio:['pipe','inherit','inherit']});for(let n=0;n<400;n++){let buf=Buffer.from(await p.evaluate(([i,n])=>draw(i,n),[i,n]),'base64');if(n===25)fs.writeFileSync('/mnt/data/Tomo-Market.jpg',buf);if(!f.stdin.write(buf))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log(i)}await b.close()})()
