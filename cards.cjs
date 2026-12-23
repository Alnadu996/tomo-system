const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:await (await import('@sparticuz/chromium')).default.executablePath(),args:['--no-sandbox']});let p=await b.newPage({viewport:{width:1080,height:1920}})
let cards=[
['قريبًا في بدر','خضار وفاكهة<br>لحد بابك','تومو بينقّيلك على ذوقك','طماطم للسلطة؟ جامدة<br>للتسبيكة؟ مستوية','تابع تومو عشان تعرف ميعاد الفتح'],
['ورقة السوق　١','هتدفع كام؟','مثال حسابي • مش سعر بيع','الكيلو بـ ٤٠ جنيه<br>الوزن ٧٥٠ جرام','٣٠ ولا ٤٠ جنيه؟'],
['ورقة السوق　٢','الحسبة سهلة','٤٠ × ٧٥٠ ÷ ١٠٠٠','٣٠ جنيه للصنف<br>قبل أي رسوم','احفظ الحسبة للمشوار الجاي'],
['على ذوقك　٣','كيلو طماطم','اكتبها كده للي نازل','نص جامد للسلطة<br>ونص مستوي للتسبيكة','وإنت بتقسّمها إزاي؟'],
['على ذوقك　٤','الموز إمتى؟','النهارده ولا آخر الأسبوع؟','اكتب جنب الكمية<br>هتاكله إمتى','ابعتها للي هيشتري'],
['ورقة السوق　٥','قائمة البيت','صوّر الشاشة وكمّلها','الصنف والكمية ………<br>بحبّه ………………<br>آخر سعر ……………<br>لو خلص ……………','خليها بينك وبين اللي نازل'],
['البديل　٦','الجزر خلص!','تومو يسألك الأول؟','استنّى ردي<br>أو شيله من القائمة','هتختار إيه؟'],
['نموذج داخلي • لا يُنشر','من سوق بدر','اليوم …… الساعة ……','الصنف والدرجة ……<br>سعر الكيلو ……<br>الوزن الصافي ……<br>إجمالي الصنف ……','سعر منفذ واحد وقت التصوير']]
for(let [i,[a,h,k,t,f]] of cards.entries()){
await p.setContent(`<meta charset=utf-8><style>@font-face{font-family:C;src:url(data:font/woff2;base64,${fs.readFileSync('kit/source/font.woff2').toString('base64')})}body{margin:0;background:#004b39;color:#fff9e6;text-align:center;direction:rtl;font:bold 53px/1.4 C}main{height:1920px;padding:155px 66px 245px;display:flex;align-items:center;justify-content:center;gap:39px;flex-direction:column}*{box-sizing:border-box}img{width:255px;height:255px;border:9px solid #d9fa27;border-radius:50%}b{background:#d9fa27;color:#004b39;border-radius:65px;padding:10px 42px;font-size:46px}h1{font-size:114px;margin:0;line-height:1.2}div{background:#fff8e3;color:#004b39;padding:40px 12px;width:100%;border-radius:52px;font-size:67px}footer{color:#d9fa27;font-size:48px}</style><main><img src="data:image/jpeg;base64,${fs.readFileSync('Avatar.jpg').toString('base64')}"><b>${a}</b><h1>${h}</h1>${k}<div>${t}</div><footer>${f}</footer></main>`)
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'week/story'+i+'.png'})}
await b.close()})()
