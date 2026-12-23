const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']}),p=await b.newPage()
await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${fs.readFileSync('kit/source/font.woff2').toString('base64')})}</style><canvas width=1080 height=1920></canvas><img src="data:image/jpeg;base64,${fs.readFileSync('Avatar.jpg').toString('base64')}">`)
await p.evaluate(async()=>{await document.fonts.load('900 48px C');await document.images[0].decode()
let cv=document.querySelector('canvas'),g=cv.getContext('2d'),D='#014934',L='#d6f508',W='#fff4db',O='#ff8224',R='#f34a32',s=Math.sin,P=Math.PI
let box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},e=(x,y,w,h,c,a=0,l=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,2*P);g.fillStyle=c;g.fill();if(l){g.strokeStyle=D;g.lineWidth=l;g.stroke()}},txt=(a,y,f,c,x=270)=>{g.fillStyle=c;g.font='900 '+f+'px C';g.direction='rtl';g.textAlign='center';g.fillText(a,x,y,444)},fruit=(x,y,r,c)=>{e(x,y,r,r*.91,c,0,3);for(let k=-1;k<=1;k++)e(x+k*r*.26,y-r*.83,r*.32,r*.1,D,k*.6);e(x-r*.42,y-r*.31,r*.17,r*.08,'#ffffff99',-.66)}
let lines=[
[['هات كيلو طماطم','ثانية يا بدر…'],['نصّه جامد؟','للسّلطة'],['ونصّه مستوي؟','للتسبيكة'],['إنت بتقسّمه إزاي؟','تابع تومو لتنقية الموز']],
[['الكيلو طلع أقل؟','جرّب تحسبها معايا'],['سعر الكيلو ٤٠ ج','والوزن ٧٥٠ جرام'],['تدفع كام للصنف؟','فكّر قبل ما أقولك'],['٣٠ جنيه','٤٠ × ٠٫٧٥ • قبل الرسوم']],
[['طلبت جزر صغير','لقيت ده!'],['أبدّل من دماغي؟','حتى لو أنا بحبّه؟'],['استنّى يا تومو','اسأل صاحب الشنطة'],['لو الصغير خلص…','نسألك ولا نشيله؟']]]
window.draw=(i,n)=>{let t=n/25,q=Math.floor(t/3),u=t%3,A=i===1?D:i===2?'#ffac53':L,B=i===1?W:D;
g.setTransform(2,0,0,2,0,0);g.fillStyle=A;g.fillRect(0,0,540,960)
for(let k=0;k<8;k++)e(28+70*k,347+13*s(t+k),5,5,B)
box(115,82,310,53,26,i===1?L:D);txt(['تومو  /  على ذوق بدر','تومو  /  مثال حسابي','تومو  /  موقف تخيّلي'][i],118,22,i===1?D:W)
txt(lines[i][q][0],219+25*Math.exp(-10*u),46,B);txt(lines[i][q][1],278,31,B)
let by=476+6*s(t*4),blink=Math.abs(s((t+.2)*1.84))<.097,lean=.09*s(t*2.4)
g.save();g.translate(255,by);g.rotate(lean)
for(let k of [-1,1]){g.save();g.translate(36*k,-53);g.rotate(k*(.27+.13*s(t*4+k)));e(0,-44,27,69,W,0,5);e(0,-45,13,46,'#ff9870');g.restore()}
e(0,40,102,83,W,0,6);e(0,148,89,87,W,0,6)
for(let k of [-1,1]){e(k*54,60,15,10,'#ff9c77');e(k*37,34,8,blink?1.5:11,D);if(!blink)e(k*37+2,30,2.6,3,W)}
e(0,47,8,5,R);e(0,68,12,7+4*s(5*t),D);e(1,72,7,3,'#ff8568');g.restore()
box(30,687,480,85,24,D);box(30,674,480,60,20,W)
if(i===0){for(let k of [-1,1]){let dy=47*Math.exp(-3*u)*Math.abs(s(9*u)),y=646-((q===1&&k<0)||(q===2&&k>0)?55:0)-dy;fruit(260+k*128,y,51,k<0?'#ff8156':R);e(260+k*77,y+10,33,18,W,-k*.48,4);txt(k<0?'جامد':'مستوي',715,23,D,260+k*128)}}
if(i===1){box(85,640,346,92,14,L);box(102,654,312,64,10,D);txt(q===0?'١٠٠٠ جم':q===3?'٣٠ ج':'٧٥٠ جم',699,32,W,258);for(let k=0;k<4;k++){let y=610-(k===3&&q>0?Math.min(1,u*2+(q-1))*340:0);if(y>320)fruit(150+k*70+(k===3&&q>0?u*128:0),y+4*s(t*5+k),34,R)}if(q===2)box(100,740,318*(1-u/3),8,4,L)}
if(i===2){g.save();g.translate(258,638);g.rotate(.08*s(6*t));let sz=q===0?.3+.7*Math.min(1,u):q===2?.7:1;g.scale(sz,sz);for(let k=-1;k<=1;k++)e(157,28*k,52,15,'#78b73a',k*.5,4);g.beginPath();g.moveTo(-180,0);g.quadraticCurveTo(173,-126,137,0);g.quadraticCurveTo(148,115,-180,0);g.fillStyle=O;g.fill();g.strokeStyle=D;g.lineWidth=5;g.stroke();for(let k=0;k<3;k++)box(-52+60*k,-20,5,21,2,D);g.restore();for(let k of [-1,1])e(258+79*k,663+7*s(6*t+k),38,20,W,-k*.38,4);txt(q===3?'اسألني    /    شيله':'مقاس عائلي جدًا',719,21,D)}
txt(i===1?'احفظها للمشوار الجاي':'خضار وفاكهة  •  بنجهّز لبدر',818,22,B)
g.save();g.beginPath();g.arc(66,108,30,0,2*P);g.clip();g.drawImage(document.images[0],36,78,60,60);g.restore()
return cv.toDataURL('image/jpeg',.91).split(',')[1]}})
for(let i=0;i<3;i++){let f=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','-','-threads','3','-pix_fmt','yuv420p','-vcodec','libx264','-preset','veryfast','-crf','18','-movflags','faststart','/mnt/data/Tomo-0'+(i+1)+'.mp4'],{stdio:['pipe','inherit','inherit']});for(let n=0;n<300;n++){let buf=Buffer.from(await p.evaluate(([i,n])=>draw(i,n),[i,n]),'base64');if(!f.stdin.write(buf))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log(i)}await b.close()})()
