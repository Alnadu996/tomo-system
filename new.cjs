const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');
(async()=>{let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']}),p=await b.newPage()
await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${fs.readFileSync('kit/source/font.woff2').toString('base64')})}</style><canvas width=1080 height=1920></canvas><img src="data:image/jpeg;base64,${fs.readFileSync('Avatar.jpg').toString('base64')}">`)
await p.evaluate(async()=>{await document.fonts.load('900 48px C');await document.images[0].decode()
let cv=document.querySelector('canvas'),g=cv.getContext('2d'),D='#014934',L='#d6f508',W='#fff4db',O='#ff8224',R='#f34a32',s=Math.sin,P=Math.PI
let box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},e=(x,y,w,h,c,a=0,l=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,2*P);g.fillStyle=c;g.fill();if(l){g.strokeStyle=D;g.lineWidth=l;g.stroke()}},txt=(a,y,f,c,x=270)=>{g.fillStyle=c;g.font='900 '+f+'px C';g.direction='rtl';g.textAlign='center';g.fillText(a,x,y,444)},fruit=(x,y,r,c)=>{e(x,y,r,r*.91,c,0,3);for(let k=-1;k<=1;k++)e(x+k*r*.26,y-r*.83,r*.32,r*.1,D,k*.6);e(x-r*.42,y-r*.31,r*.17,r*.08,'#ffffff99',-.66)}
let lines=[
[['أنا تومو','خضار وفاكهة لحد بابك'],['عينك في السوق','بنجهّز لتوصيل طلبك في بدر'],['عايز كوسة؟','للمحشي ولا للصينية؟'],['آه.. محشي!','يبقى صغيّرة وقدّ بعض']],
[['أنهي علبة أوفر؟','نفس الصنف ونفس الجودة'],['٤٠٠ جم بـ ٢٠ جنيه','الكيلو بـ ٥٠ جنيه'],['٦٠٠ جم بـ ٢٧ جنيه','الكيلو بـ ٤٥ جنيه'],['التانية أوفر للكيلو','لو هتستخدم الكمية كلها']],
[['الأحمر خلص!','أجيب أخضر مكانه؟'],['طب والسلطة؟','يمكن اللون يفرق معاك'],['أسألك الأول؟','ولا أشيله من الشنطة؟'],['القرار قرارك','إيه الأنسب لبيتك؟']]]
window.draw=(i,n,amp,steps)=>{let t=n/25,q=steps.filter(z=>z<=t).length,u=t-([0,...steps][q]),A=[L,'#ffaf62','#ffe6b7'][i];
g.setTransform(2,0,0,2,0,0);g.fillStyle=A;g.fillRect(0,0,540,960);
for(let k=0;k<10;k++){box(k*60-30,-8,60,69+2*s(t+k),24,k%2?W:O)}
box(100,86,334,50,25,D);txt(['تومو  •  بنجهّز لبدر','تومو  •  مثال حسابي','تومو  •  بنجرّب فكرة'][i],120,21,W)
txt(lines[i][q][0],213+12*Math.exp(-8*u),43,D);txt(lines[i][q][1],270,25,D)
g.save();g.beginPath();g.arc(63,111,31,0,2*P);g.clip();g.drawImage(document.images[0],32,80,62,62);g.restore()
e(260,592,243,246,'#ffffff58')
for(let k of [-1,1]){for(let v=0;v<3;v++)e(262+k*(171+13*v),408+36*v+6*s(t*5+v),5,14,D,k*(v-2)*.43)}
let bob=6*s(t*4),blink=Math.abs(s((t+.2)*1.72))<.087
g.save();g.translate(255,463+bob);g.rotate(.075*s(t*2.4)+.09*Math.exp(-4*u))
e(0,157,86,85,W,0,6)
for(let k of [-1,1]){g.save();g.translate(38*k,-23);g.rotate(k*(.43+.13*s(t*4+k)));e(0,-57,30,78,W,0,6);e(0,-57,15,55,'#ff9379');g.restore()}
e(0,40,112,86,W,0,6)
for(let k of [-1,1]){e(k*68,60,16,13,'#ff9670');e(k*41,35,8,blink?1.6:11,D);if(!blink)e(k*41+2,31,2,3,W);e(k*42,10-6*(k==1&&q==1),11,3,D,-.26*k);for(let j=0;j<2;j++)e(k*103,51+j*13,15,2,D,k*(j-.5)*.45)}
e(0,46,8,5,R);let h=amp*14+2;e(0,60+h*.55,12+amp*5,h,D);if(h>5)e(0,60+h*1.07,8,h*.33,'#ff8767');g.restore()
box(0,664,540,302,0,D);box(0,663,540,12,5,O)
for(let k of [-1,1]){
let x=254+k*122,up= (i===1?q===1&&k<0||q===2&&k>0||q===3&&k>0:i===0?q===3&&k<0:q===1&&k>0)?1:0,y=620-32*up+5*s(4*t+k)
g.save();g.translate(x,y);g.rotate(k*(.16+.07*s(t*3)))
if(i===0){let size=k<0?52:82;e(0,0,31,size,k<0?'#a6de45':'#74b739',0,4);e(-11,0,4,size*.79,'#e4f787');box(-8,-size-10,16,16,4,D)}
if(i===1){let size=k<0?59:75;for(let j=-1;j<=1;j++)fruit(j*size*.59,-9-Math.abs(j)*-8,size*.45,R);box(-size,2,size*2,34,9,D);box(-size+4,6,size*2-8,25,6,L)}
if(i===2){for(let v=-1;v<=1;v++)e(v*23,0,25,43,k<0?'#ff5033':'#77bf38',v*.15,3);e(0,-45,8,16,D,.4);e(-24,-12,5,11,'#ffffff88')}
g.restore();e(x-k*36,y+23,29,18,W,-k*.55,4)
txt([['صغيرة','كبيرة'],['٤٠٠ جم','٦٠٠ جم'],['المطلوب','البديل']][i][k<0?0:1],719,23,up?L:W,x)}
txt(['تومو.. عينك في السوق','احفظ الحسبة لمشوار السوق','خضار وفاكهة  •  بنجهّز لبدر'][i],793,27,L)
box(72,831,368,5,2,'#38765a');box(72,831,368*(n+1)/window.count,5,2,W)
return cv.toDataURL('image/jpeg',.91).split(',')[1]}})
for(let i=+process.argv[2];i<+process.argv[3];i++){let {amp,steps}=i==0?JSON.parse(fs.readFileSync('speech.json')):{amp:Array(300).fill(.15),steps:[3,6,9]};await p.evaluate(x=>window.count=x,amp.length);let f=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','-','-threads','3','-pix_fmt','yuv420p','-vcodec','libx264','-preset','veryfast','-crf','18','-movflags','faststart','second/scene'+(i+1)+'.mp4'],{stdio:['pipe','inherit','inherit']});for(let n=0;n<amp.length;n++){let buf=Buffer.from(await p.evaluate(a=>draw(...a),[i,n,amp[n],steps]),'base64');if(!f.stdin.write(buf))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log(i)}await b.close()})()
