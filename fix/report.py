import json,zipfile,csv,base64
from pathlib import Path
d=json.load(open('result.json'));o=d['orders'];l=d['ledger']
assert sum(x['total'] for x in o)==l['bank']+l['drawer']==223966
assert sum(x['net'] for x in o)==-l['sales']-sum(l[k] for k in ['cogs','overhead','pack','rider'])==57316
assert all(x['closing']==0 for x in o)
rows=''
with open('orders.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['رقم تجريبي','المصدر','الدفع','الأصناف','الخدمة','التوصيل','الشكر','المحصل','عهدة قبل التوريد','العهدة بعده','تكلفة بضاعة','مساهمة بعد المصروفات'])
 for i in o:
  r=[i['id'],'الموقع' if i['channel']=='site' else 'واتساب محلي',{'cod':'كاش','instapay':'إنستاباي','vodafone':'فودافون كاش'}[i['method']]]+[format(i[k]/100,'.2f') for k in ['sub','fee','delivery','tip','total','held','closing','cost','net']]
  w.writerow(r);rows+='<tr>'+''.join(f'<td>{x}</td>'for x in r[:8]+[r[9],r[11]])+'</tr>'
doc="""<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تومو | قرار تشغيل بدر</title>
<style>@font-face{font-family:t;src:url(data:font/woff2;base64,FONT)}*{box-sizing:border-box}body{font:16px/1.85 t,Arial;color:#123d32;background:#f8f7ef;margin:auto;max-width:1050px}header{background:#044932;color:white;padding:26px;border-radius:0 0 24px 24px}h1{color:#dbf521;font-size:clamp(25px,4vw,39px);margin:8px 0}h2{font-size:22px;margin:10px 0}main{padding:14px}section{border-radius:18px;background:white;padding:16px;margin:0 0 14px}article{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}article div{flex:1;min-width:142px;padding:12px;background:#e6f0dc;border-radius:15px}strong{display:block;font-size:24px}b{color:#005c41}p{margin:8px 0}aside{border-right:4px solid #e8711f;background:#fff4e7;padding:12px}table{white-space:nowrap;border-collapse:collapse;width:100%;font-size:14px}td,th{padding:8px;border-bottom:1px solid #eee;text-align:right}th{background:#06513b;color:white}tr:nth-child(even){background:#f3f8ee}a{color:#005c41}small{font-size:13px}li{margin-bottom:10px}ol{padding-right:22px}summary{cursor:pointer} @media print{section,article{break-inside:avoid}body{font-size:12px}table{font-size:10px}td,th{padding:4px}}</style>
<header>تومو • مدينة بدر / ٢١ ديسمبر ٢٠٢٦<h1>نؤجل استقبال الطلبات المدفوعة</h1>الهدف ١٠ بيوت مختلفة في نطاق واحد قرب الجامعة المصرية الروسية. الملف الحالي يثبت بروفة محلية فقط. سجل التجربة المتاح لا يوثق بيعًا حقيقيًا.</header><main>
<article><div><strong>٥ + ٥</strong>موقع وواتساب تجريبي</div><div><strong>٢٬٢٣٩٫٦٦ ج</strong>إجمالي تحصيل وهمي</div><div><strong>٠٫٠٠ ج</strong>عهدة متبقية</div><div><strong>١٥ ج</strong>شكر مستحق للطيار</div></article>
<section><h2>ما الذي يمنع فتح الطلبات؟</h2>
<p><b>١. الكاشير لا يرى طلب الهوية الأخرى.</b> في نفس قاعدة الاختبار، شاهد الكاشير الأول طلبًا واحدًا والثاني صفرًا ومخزونًا افتتاحيًا كاملًا. الجلسات داخل مساحة المالك الواحد تتزامن، لكن المساحات تنفصل حسب هوية الدخول. الدور في هذه النسخة مربوط بمسار الشاشة. لا تشارك حساب المالك. اربط كل مستخدم بدوره وبمتجر واحد، واختبر من جهازين مستقلين أن الطلب يصل مرة واحدة ولا يستطيع العميل فتح شاشة موظف.</p>
<p><b>٢. واتساب غير مثبت كقناة تشغيل حية.</b> ظهرت ٤ مسارات تومو في n8n غير نشطة وبدون محفزات. اعتمد رقم أعمال واحدًا، وجرّب من هاتفين رسالة نصية وفويس وملخصًا للوزن والإجمالي ورقم طلب واحدًا وردًّا للعميل. افحص إعادة الرسالة بعد انقطاع الاتصال. لا تفعّل المسارات التجريبية على خادم مشترك.</p>
<p><b>٣. الأسعار والنطاق.</b> استمارة الميدان خالية من تكاليف الشراء والرحلة. ثبّت أسعار وفرز وتاريخ كل صنف من المورد بعد الهالك. قِس رحلة محمّلة، وحدّد الرسم والنافذة وسقف كل دفعة. قبل التأكيد، ارفض العنوان خارج النطاق في القناتين. المتجر قبل عنوان اختبار خارجي، والمحادثة سعّرت عنوانًا يتضمن «خارج مدينة بدر».</p>
<aside>في النسخة الافتراضية سلة ٢٠٠ ج حصلت على خصم ترحيبي ١٠ ج، فوصلت إلى ٢٠٨ بدل ٢١٨ مع توصيل تجريبي ١٥ وخدمة ٣. في بروفة العشرة أوقفت العروض عبر لوحة الإدارة المحلية فقط. ثبّت قائمة سعر عادية قبل احتساب البيوت العشرة.</aside></section>
<section><h2>كيف اختبرنا الرحلة؟</h2>
<p>نسخة محلية من TOMO-Rider-DEV.zip بقاعدة SQLite مؤقتة. مرّت ٥ سلال متطابقة في أزواج عبر واجهة المتجر البرمجية ونصوص واتساب على المسار المحلي. هويتان تجريبيتان فقط. لم تُرسل رسائل أو أموال، ولم تُشغّل مسارات n8n الحية.</p>
<p><b>مثال ١٠٠٢</b> طلب وهمي جديد داخل القاعدة المعزولة. كتب العميل «٥ كيلو خيار» ثم العنوان وإنستاباي، ووافق على ٢١٨ ج. بعد الوزن أصبح ٥٫٢٥ كجم، فأُوقف الخروج حتى وافق العميل على ٢٢٨٫١٥ ج. التسليم لم يؤكد الدفع وحده. اعتمد الكاشير التحويل بمرجع وهمي مطابق. لا تدخل التحويلات عهدة الطيار.</p>
<p><b>بروفة واجهة منفصلة</b> متصفح محلي بعرض ٣٩٠ بكسل وخمس شاشات. عرض وشكر، ثم مراجعة وزن وتأكيد، فاستلام ووصول وتسليم وإقرار من مسار الطيار النصي. اعتمد الكاشير ٢٢٠٫٤٥ ج ثم التوريد. رأى المدير الإيداع والعميل الدفع والطيار التسوية. المبلغ خارج دفعة العشرة.</p>
<p>نجح منع قبول ١٩٩٫٩٦ ج، والوزن تحت الحد، وتأكيد مبلغ متغير دون موافقة، وتكرار الرسالة والتحصيل والتوريد، واستخدام عرض منتهي. لم ينشئ السكوت طلبًا. ربط مسودة الموقع بواتساب ثم إعادة المحاولة أنتج طلبًا واحدًا. عند تنافس طلبين على مخزون غير كافٍ نجح واحد فقط.</p>
<p>بعد تثبيت أرقام العشرة اختبرنا إلغاءً أعاد المخزون مرة، ورفضًا عند الباب أعاد البضاعة الصالحة بعد الاستلام وسجّل ٢٨ ج مصروفات، وردّ كيلو خيار بقيمة ٤٠٫٦٠ ج مرة واحدة. هذه الحركات خارج الجدول.</p></section>
<section><h2>دفعة العشرة بالجنيه المصري</h2><small>اسحب الجدول أفقيًا على الموبايل. أرقام محلية لا تخص طلباتك السابقة.</small><div style="overflow:auto"><table><tr>"""+''.join('<th>'+k+'</th>' for k in ['طلب','مصدر','دفع','أصناف','خدمة','توصيل','شكر','إجمالي','عهدة ختامية','مساهمة'])+'</tr>'+rows+"""</table></div>
<p>٦ كاش بإجمالي ١٬٣٤٩٫٣٩ ج، و٤ تحويلات بإجمالي ٨٩٠٫٢٧ ج. تحصيل ٢٬٢٣٩٫٦٦ ج يساوي ٢٬٠٤٤ أصناف + ٣٠٫٦٦ خدمة + ١٥٠ توصيل + ١٥ شكر. أرصدة العملاء والطيار صفر. شكر الطيار التزام منفصل، ولا يوجد إثبات صرفه.</p>
<p>الإيراد دون الشكر ٢٬٢٢٤٫٦٦ ج. تكلفة الأصناف ١٬٣٧١٫٥٠، والتغليف ٥٠ والطيار ٢٠٠ والمصروفات الأخرى ٣٠. المساهمة التجريبية ٥٧٣٫١٦ ج. دي مش أرباح فعلية. التوريد للصندوق لا يعني سداد المورد أو المصروفات.</p></section>
<section><h2>قبل أول طلب حقيقي</h2><ol>
<li>ميدو والمحضّر يجمعوا ٣–٥ شروات فعلية بإذن أصحابها، ويقارنوا سعر الشروة المتكررة بسعر الباب لنفس الوزن والفرز.</li>
<li>الطيار يختبر الحمولة والطريق. لو عدد الطلبات اللازم لتغطية المصروفات أكبر من قدرة المشوار، راجع الرسوم أو النطاق.</li>
<li>اعتمد سياسة النقص والرفض والرد، ومسؤول التحويلات وتسوية الشكر. نفّذ بروفات نقدي وتحويل ورفض من جهازين بالنظام المختار. طابق الطلب والإيصال والمخزون والعهدة بلا فرق.</li>
<li>بعد اجتياز الشروط وموافقة الإطلاق، ابدأ بنطاق واحد وسجل مقيد. لو المسار الآلي غير جاهز، ابدأ يدويًا عبر واتساب فقط بعد اختباره وأجّل فتح قناة الموقع. احسب أول طلب عادي مسلّم ومحصّل ومسوّى لكل بيت، واستبعد التكرار والخصومات والإلغاء والرد الكامل والتحويل المعلّق.</li></ol>
<a href="https://chatgpt.com/space/page_6b1391fc75cc8191a21012222f33ab44">خطة تشغيل أول ١٠ طلبات في بدر</a></section></main></html>"""
out=Path('/mnt/data')
(out/'TOMO-Readiness.html').write_text(doc.replace('FONT','data'.replace('data',base64.b64encode(Path('../kit/source/font.woff2').read_bytes()).decode())))
Path('README.txt').write_text('Extract TOMO-Rider-DEV.zip into an empty temporary directory, copy the three mjs checks there, run mkdir -p worker && bash scripts/build.sh then node check.mjs && node gates.mjs && node ui.mjs. Node 24.24.0. UI requires Playwright and @sparticuz/chromium. In-memory SQLite only. Monetary integers in JSON are piastres, weights grams. CSV in EGP. result.json before exceptions. Separate UI and gates runs. SHA256 input f73c879d431e1c19e73c44dfa9c066614f6f4eb91a2c16188f19e57a9ea780f4')
with zipfile.ZipFile(out/'TOMO-Audit.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in 'README.txt orders.csv result.json exceptions.json check.mjs gates.mjs ui.mjs gates.log ui.log test.log'.split():z.write(f)
