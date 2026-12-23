from pathlib import Path
import base64,zipfile
days=[
('عينك في السوق','Tomo-Market.mp4','يا أهل بدر، لما بتقولوا «هات كيلو طماطم» بتقصدوا جامدة للسلطة ولا مستوية للتسبيكة؟ 🍅','زيارات الحساب والمتابعات المنسوبة للفيديو'),
('الموز إمتى؟','story4.png','لو بعتّ حد يجيب موز، بتقوله أصفر كله ولا نصه لآخر الأسبوع؟ 🍌','تصويت النهارده أو بعد يومين'),
('ورقة البيت','story5.png','قبل ما تبعت «هات خضار» خد سكرين شوت واملا الورقة دي. أهم كلمة عندك في الورقة إيه؟','المشاركات وردود الاستخدام الفعلي'),
('حاسبها مع تومو','Tomo-02.mp4','٧٥٠ جرام من كيلو بـ٤٠ جنيه يعملوا كام؟ 🐰 وقّف الفيديو واحسبها. دي حسبة للتوضيح قبل الرسوم، والسعر افتراضي.','الحفظ لكل ألف مشاهدة • قبل النشر راجع الافتتاح بعد ٧٢ ساعة'),
('الإجابة في الميزان','story1.png story2.png','٣٠ ولا ٤٠؟ صوّت الأول. بعد ساعة انزل بالإجابة على الكارت التاني. السعر مجرد مثال.','عدد المشاركين ونسبة الإجابة الصحيحة'),
('قاموس السوق','text','يا أهل بدر، «خيار صغير» عندكم يعني قد صباع ولا أصغر؟ 😄 اكتبوا أكتر كلمة بتفرق معاكم وإنتوا بتنقّوا.','أوصاف مستقلة ممكن يطبقها المجهز'),
('الكيلو نصين','Tomo-01.mp4','كيلو طماطم واحد، وطلبين مختلفين 🍅 نص جامد للسلطة ونص مستوي للتسبيكة. ابعتها للي بينقّي لك لو ده ذوقك.','المشاركات لكل ألف ومراجعة صافي أول أسبوع'),
('اختيار العاصمة','text','يا سكان العاصمة، إيه أكتر صنف بتحبوا تنقّوه بنفسكم؟ وإيه العلامة اللي بتدوروا عليها؟ بنسمع منكم ولسه مفيش توصيل للعاصمة.','عدد الردود المحلية المستقلة من غير عناوين'),
('قرار البديل','story6.png','طلبت جزر صغير ومفيش غير الكبير. تومو يستنى ردك ولا يشيله من الورقة؟','تصويت استنى أو شيله'),
('تومو يسألك الأول','Tomo-03.mp4','لو صنف خلص، مين يقرر البديل؟ 🐰 بنجهّز تجربة تومو في بدر وعايزين نسمع اختياركم قبل الافتتاح.','تابع الاستفسارات وصافي المتابعات وقارن بأول ٣ أيام')]
def enc(f):return base64.b64encode(Path(f).read_bytes()).decode()
s='''<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>تومو • عشر أيام</title><style>body{background:#f4f6ed;color:#004934;max-width:680px;margin:auto;padding:14px;font:18px/1.7 Arial}article,header{background:white;border-radius:24px;padding:18px;margin:14px 0}header{background:#004934;color:#fff}h1{color:#dcfa24}h2,h1{margin:5px 0}small{font-weight:bold}img,video{width:46%;border-radius:14px;margin:1%}a{color:#00684d}summary{cursor:pointer}p{white-space:pre-line}</style><header><h1>تومو.. عينك في السوق</h1>٢٢–٣١ ديسمبر ٢٠٢٦ • القاهرة<br>اليوم الأول منشور. باقي الأيام خطة تحريرية غير مجدولة. الريلز على المنصات الثلاث والستوري على فيسبوك وإنستجرام. النصوص على صفحة فيسبوك فقط.</header>'''
with zipfile.ZipFile('/mnt/data/Tomo-10.zip','w',8) as z:
 for i,(title,files,copy,kpi) in enumerate(days):
  mode='منشور' if not i else '٧ مساءً • '+('ريلز وتيك توك' if 'mp4' in files else 'فيسبوك' if files=='text' else 'ستوري')
  s+=f'<article><small>{22+i} ديسمبر • {mode}</small><h2>{title}</h2><p>{copy}</p><b>{kpi}</b>'
  if not i:s+='''<p><a href="https://www.facebook.com/reel/1174976431558804/">فيسبوك</a> • <a href="https://www.instagram.com/tomobadr/reel/DhPpljalZP-/">إنستجرام</a> • <a href="https://www.tiktok.com/@tomobadr/video/7722046497453264146">تيك توك</a></p>'''
  if files!='text':
   s+='<details><summary>معاينة</summary>'
   for f in files.split():
    z.write('week/'+f,str(22+i)+'-'+f)
    d=enc('week/'+f)
    s+=f'<video controls muted playsinline preload=none src="data:video/mp4;base64,{d}"></video>' if 'mp4' in f else f'<img src="data:image/png;base64,{d}">'
   s+='</details>'
  s+='</article>'
 s+='''<article><h2>مراجعة ٢٥ ديسمبر بعد ١١ صباحًا</h2>قارن أول ٧٢ ساعة لكل منصة من Meta Business Suite وTikTok Studio. اكتب المشاهدات وزيارات الحساب والمشاركات والحفظ والمتابعات الفعلية. استبعد الفريق وسجّل المجهول كغير متاح. أقل من ٥٠٠ مشاهدة عينة ضعيفة للحكم على الرسالة. مع ٥٠ زيارة وأقل من ٥ متابعات اختبر تعديل البايو فقط. دي حدود تجربة مقترحة.<h2>مسودة لجروب أهالي مدينة بدر</h2>يا جيران بدر، معاكم تومو 🐰 عملنا ورقة سوق تتبعت للي نازل يشتري. جنب كل صنف اكتب الكمية ودرجة التسوية وأقصى سعر، ولو مش موجود نعمل إيه. إيه خانة ناقصة عندكم؟<p>للمراجعة فقط بعد التأكد من السماح. لا إعادة للمنشورات المرفوضة.</p></article></html>'''
 Path('/mnt/data/Tomo-10.html').write_text(s)
 z.writestr('Tomo-10.html',s)
