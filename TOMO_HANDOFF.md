# تسليم تومو Tomo / جزر Gazar — 22 ديسمبر 2026

## 1. ملخص في خمسة أسطر

1. تومو متجر خضار وفاكهة بالوزن للتوصيل في بدر. الدليل F/src/hub.mjs:8–22 وten.py:4.
2. ✅ نجحت 10 طلبات وهمية محليًا حتى التحصيل والتسوية، ونجحت تجربة ست جلسات متصفح. F/check.mjs وui.mjs، §5.
3. 🔴 يلزم تخزين دائم ودخول موظفين قابل للإلغاء. F/local.mjs:8–11،30–48 يخزن الحالة والجلسات بالذاكرة.
4. 🔴 يلزم إثبات قناة بيع فعلية. F/fixture-wa.mjs:1–9 محاكاة ومسارات تومو الأربعة في n8n غير نشطة وفق N.
5. 🔴 يلزم اعتماد الأسعار والتغطية وجهة التحويل وتسوية يوم فعلي. audit/Badr-field-input.csv:2–7 وF/src/engine.mjs:145–164. لا أوصي بفتح الطلبات الآن.

## 2. جرد الأصول

✅ مجرّب محليًا في النطاق المذكور. 🟡 مبني ولم يثبت اختباره كاملًا. 🔴 ناقص أو معطّل. ❓ غير مؤكد. المراجع التالية تحدد النسخة التي تخصها كل نتيجة.

- F هو fix وL هو lab. أعاد sha256sum للملفين fix/end.zip وTOMO-Badr-Local.zip نفس البصمة ببداية cfe6a983cd2f. نجحت cmp للملفات local.mjs وcheck.mjs وgates.mjs وui.mjs وdist/server/index.js. أظهر diff -qr للـsrc أن F يزيد fixture.js وparse-node.js وrehearsal.js. يختلف L عن F في engine وhub وroutes. اعتمدت F مرجع الاختبار المحلي.
- G هو Gazar-accounting-local-v3/Gazar-accounting، وB هو Badr-Order-Simulator/badr-order-sim، وM هو TOMO-Mobile-System/TOMO. W وA وQ وR هي TOMO-WhatsApp-Local وTOMO-n8n-DEV وTOMO-GenAI-DEV وTOMO-Rider-DEV. الأسماء تشير لمحتويات أرشيفات المصدر بعد الفك.
- H. أعاد git rev-parse --show-toplevel أن مجلد العمل خارج Git. أظهر github_list_repositories تسعة مستودعات وقت الفحص. بحث github_search عن Tomo OR Gazar في مستودعي foundation أعاد صفرًا. في Fruits_and_vegetables_store، يعرض Grocery html/index.html:1129،1401–1415 أسعار Rs ويضيف صورة. ❓ لم يثبت أنه مشغّل تومو أو أن هناك commit يطابق المعاينة.
- S. أعاد sites_list_sites موقعين لتومو وخمس معاينات لجزر. N. عرض hajezly_n8n_search_workflows وget_workflow_details أربعة مسارات تومو يدوية غير نشطة. تعذر الاستعلام من n8n_def. لم أستورد أو أفعّل شيئًا.

### أ–و. المتجر والتشغيل والبوتات

| الأصل | المسار | التقنية | الحالة | الدليل |
|---|---|---|---|---|
| المتجر | F/src/web/index.html وpages.js:3–7،85–98،143–176 | RTL وJS | ✅ | ui اختبر الشراء والتتبع بعرض 390. الكود يتضمن الرئيسية والمنتج والمفضلة والعروض والسلة والدفع والحساب والعناوين والإحالة والطلبات والدردشة |
| الثيم والأرنب | F/src/web/market.css:1–26 وtomo.js:43 | CSS وJS | 🟡 | رمش وتنفس وتلويح وإيماء واحتفال. لم أختبر كل حركة |
| الاستضافة | S والروابط في §6 | Sites | ❓ | حالة active لا تثبت اتصال النسختين أو عمل طلب حي |
| الكاشير والتجهيز والطيار والإدارة | F/src/routes.js:1–30 وhub.mjs:14–49 | Worker وSQLite | ✅ | gates وui اختبرا صلاحيات الأدوار والتسليم والتسوية |
| المخزون والمرتجعات | F/src/engine.mjs:49–54،82–129،167–228 | دفعات وقيود | ✅ | check:118–145 اختبر إلغاء ورفضًا ورد 40.60 جنيه مرة واحدة ومنع حجز زائد. الشراء والهالك موجودان بالكود |
| الموردون وعهدة الطيار | G/server/ledger.mjs:56–111 وcourier.mjs | Node وSQLite | ✅ | نجح اختبار الدفاتر وAPI. فشل اختبار متصفح G. نقل تسوية الموردين إلى F غير مثبت |
| مي | B/server/conversation.mjs:20–48،59–65 | parseList وstaffQuote وtalkConfirm | ✅ | scripts/test-simulator.mjs:19–35 اختبر قائمة ومراجعة موظف وموافقة. لا دليل على برومبت أو LLM باسم مي أو سلة حرة بميزانية |
| ست البيت | B/server/conversation.mjs:49–57 | cookStart وcookPlan وhandoff | ✅ | الاختبار السابق ينقل المقادير لمي. الكود يحسب 1–12 فردًا ويستبعد الموجود بالمنزل والناقص |
| تاكل إيه | F/src/conversation.mjs:42–74 وmodel.mjs:1–20 | وصفات ومصنف مقاطع حروف | ✅ | اختبار الشوربة في §5. لم يثبت فهم مفتوح لكل الصياغات |
| واتساب حقيقي | F/START.txt وfixture-wa.mjs:1–9 وsrc/hub.mjs:56 | محاكاة نصية | 🔴 | الصادر local_only. اسم القناة wa لا يثبت استقبالًا من هاتف |
| تنبيهات Telegram | M/tomo-engine.sql:200–201 وtomo-c.sql:1–4 | staff_notices | 🔴 | للمجهّز عند التأكيد وللطيار عند الخروج. الحالة simulated |
| أكواد الإدارة والإحالة | F/src/hub.mjs:59–70 وM/tomo-e.sql:7–35 | JS وSQL | 🔴 | admin_code في M، وF يرفض الأكواد والعروض في gates |

### ز. قاعدة البيانات

هذه الجداول الظاهرة في ملفات التعريف المقروءة. مخطط الإنتاج الفعلي غير مؤكد.

| الأصل | المسار | التقنية | الحالة | الدليل والعلاقات |
|---|---|---|---|---|
| بدر | F/drizzle/0000_tomo.sql:1–3 وsrc/routes.js:34–49 | SQLite | ✅ | tomo_workspaces(owner,rev,payload) وtomo_access(token,owner,actor,expires). الربط برمجي دون FK. الطلبات والمخزون والرسائل والدفتر في payload. اختبرها check |
| أحداث اختبار | F/check.mjs:12 وR/test-rider.mjs:11 | SQLite | 🟡 | events(seq,mid,body,response) مع mid فريد. ليس ضمن ترحيل F |
| الرسائل | W/hub.mjs:45 وA وQ في hub.mjs:46 وqueue.mjs:5–6 | SQLite | ✅ | tomo_demo(id,rev,payload) وwa_events(seq,mid,who,text,state,label) في نسخ الطابور. ربط بالتطبيق، verify |
| جزر والمحاكي | G وB داخل drizzle/0000_staging.sql و0001_accounts.sql | SQLite | ✅ | gazar_staging_v3(id,revision,body)، customer_accounts(id,username,display_name,salt,verifier,iterations)، account_sessions(token_hash,principal,subject,expires)، auth_throttle(bucket,count,expires). جلسة بحساب منطقي، اختبارات §5 |

**M القديم** 🟡 تحت liba في PGlite. لم يكتمل تشغيله لغياب التبعية.

| الدليل داخل M | الجداول وأهم الأعمدة |
|---|---|
| schema.sql:4–29 وtomo-a.sql:2–4 وtomo-d.sql:1 وtomo-e.sql:1–6 | catalog(sku,revision,label,unit,unit_price,valid_from,valid_until)، inbox(event_id,payload,received_at,handled_at,result)، orders(id,household,status,latest,accepted,cash_owner,draft_items,rider_id,payment_method,coupon_code)، quotes(order_id,version,lines,subtotal,fee,delivery,discount,total,expires_at)، approvals(order_id,version,event_id,accepted_at). الموافقة تربط إصدار العرض بالطلب والحدث |
| schema.sql:30–43،81–86 | outbox(event_id,household,message,state) للوارد، mock_deliveries(event_id,message) للصادر، ledger(kind,reference,order_id,amount,event_id) للطلب والحدث، event_conflicts(event_id,conflicts)، links(order_id,site_hash,code_hash,expires_at,used_at)، audit(seq,order_id,actor,verb,event_id,recorded_at) |
| tomo-c.sql:1–12 وtomo-d.sql:3 | staff_notices(event_id,recipient,channel,order_id,kind,state)، purchase_batch(day,cutoff,closed_at,lines)، waste(ref,day,sku,qty,reason,actor,at)، transfer_evidence(reference,order_id,method,event_id) |
| tomo-e.sql:7–24 | codes(code,kind,percent,enabled,inviter)، amount_audit(id,actor,order_id,operation,before_value,after_value,happened_at)، referral_claims(guest,order_id,code,reward_earned_at) للطلب والكود، rider_tips(order_id,rider,amount,requested_at,verified_at,reference) صف لكل طلب |
| badr.sql:1–10 وserver.cjs:21 | pilot_item(sku,buy,received)، pilot_route(id,charge,cost,revision)، pilot_changes(revision,config,at)، pilot_cost(order_id,version,goods,trip) حسب إصدار العرض، tomo_local_marker(created_at). pilot_usage عبارة عن View |

### ح. المسارات والـWebhooks

| الأصل | المسار | التقنية | الحالة | الدليل والوظيفة |
|---|---|---|---|---|
| Offline rehearsal | A وQ في TOMO-Demo.json | n8n | 🟡 | N. رسائل وهمية وتصنيف وسلة ومخزون وتسوية |
| Verified inbox | A/TOMO-WhatsApp-AI.json | n8n | 🔴 | N. قفل offline ثم قراءة وتصنيف وتطبيق. تعذر journey |
| Egyptian generative ordering | Q/TOMO-Generative.json وgenerate.js وweights.json | n8n وGRU | 🟡 | N. توليد وفحص مزدوج ومحاكاة حسابات. نجح probe منفردًا |
| Qwen | Q/TOMO-Qwen.json وqwen.mjs:2–15 وguard.mjs | node-llama-cpp | 🟡 | README.md:5–16 يحدد Qwen2.5-1.5B-Instruct GGUF Q4_K_M. systemPrompt يحصر الإخراج في الأصناف والكميات بالعربية، 48 توكنًا وحرارة صفر. تشغيل النموذج غير مثبت |
| Rider Assistant | R/TOMO-Rider-DEV.json وF/src/rider.js | n8n وJS | 🔴 | N. تحقق من الهوية والأمر والطلب والعهدة. تعذر اختبار الجسر رغم نجاح واجهة الطيار |
| استقبال صناعي | M/workflow.json وworkflow.manual.json | n8n | 🟡 | tomo-fixture-only يحفظ الوارد ويقره ثم قواعد وصادر وهمي. الثاني يدوي |
| استقبال محلي | Q/server.mjs:26–51 وW وA في verify.mjs:39 | HTTP وHMAC | ✅ | POST /webhook/whatsapp لعينة موقعة و/local/tomo/ لخطوات Q. نجح verify. لا دليل اتصال Meta |

### ط. البراند

| الأصل | المسار | التقنية | الحالة | الدليل |
|---|---|---|---|---|
| تومو، عينك في السوق | ten.py:4 وspot/draw.cjs:13–15 وAvatar.jpg وCover.jpg | صور وCanvas | 🟡 | الشعار ورسالة السوق. الملكية القانونية غير مؤكدة |
| الألوان والخط | F/src/web/market.css:1 وindex.html:3–4 وfont.woff2 | CSS وCairo | ✅ | أخضر #064733 وبرتقالي #ff8a42 وخلفية #fffaee. fc-scan أعاد Cairo وui فتح المتجر |
| الحسابات | camp.tpl:7 وten.py:20 | روابط | ❓ | [Instagram](https://www.instagram.com/tomobadr) و[TikTok](https://www.tiktok.com/@tomobadr) وروابط Facebook. ملكية الحسابات وصلاحيات استردادها غير مثبتة بالملفات |

## 3. قواعد العمل في F

| القاعدة | الحكم | الدليل |
|---|---|---|
| 200 جنيه للأصناف | مطبّقة | src/web/pilot.js:1–4 وsrc/engine.mjs:49،115،251. gates رفض وزنًا نهائيًا دون الحد |
| خدمة 1.5% قبل الخصم | مطبّقة حسابيًا | pilot.js:3 وengine.mjs:33–36،116–119. تقريب لأقرب قرش من sub. اختبر gates أصناف 200 + خدمة 3 + توصيل 15 = 218. الخصم مثبت على صفر في F |
| الموافقة على الإجمالي شامل التوصيل قبل التأكيد | جزئيًا | web/pages.js:143–176 وhub.mjs:68–83،133–137 وengine.mjs:254. المحادثة تشترط الإصدار والمبلغ والصلاحية. الموقع يطابق السعر ويسمح place دون مسودة سابقة، والكاشير ينشئ طلبًا يدويًا |
| كاش وإنستاباي وفودافون كاش وتأكيد التحويل يدويًا | مطبّقة محليًا | conversation.mjs:29 وhub.mjs:14–17 وengine.mjs:150–160. collect للكاشير والتحويل يحتاج verified ومرجعًا. اختبر check الطرق الثلاث |
| حساب المتجر وتسوية فترة | جزئيًا | engine.mjs:145–164 يسجل bank أو courierCash ثم توريدًا كاملًا لكل طلب. G/server/ledger.mjs:79–84 يخصم أجرة. لا إثبات وجهة مصرفية أو كشف دوري يجمع الأجر والشكر ويخصم الكاش |
| شكر 5 أو 10 | جزئيًا | web/offers.js:38 سطر مستقل. engine.mjs:145–159،244،275–277 فيه tipsPending وtipsDue وشكر إضافي تجريبي. pages.js:76 يعرض شرحًا زائدًا. staff.js:49 يعرض رصيدًا دون إثبات دفتر يومي لكل طيار |
| صديق 10% بعد التسليم والدفع | غير مطبّقة في F | hub.mjs:59،70. M/tomo-e.sql:7–19 يشترط 10% للدعوة وtomo-engine.sql:151–178،197–199 يسجل الاستحقاق بعد التسليم والدفع. الصرف غير مثبت. G/server/model.mjs:53 يستخدم 20% |
| مبيعات اليوم حسب الحائز | جزئيًا | web/staff.js:26–30،49،132 يعرض drawer وcourierCash وdue وbank دون فلتر يوم البيع في هذا العرض |
| ميزانية قابلة للتعديل | جزئيًا | conversation.mjs:42–69 يقبل إضافة وحذفًا ويحسب مكونات الوجبة دون ضمان سقف شامل الرسوم |
| البيع بالوزن | مطبّقة | engine.mjs:108–129 وcheck.mjs:60–107 يعيدان التسعير والموافقة عند التغيير |
| الطلب المسبق بواتساب | غير مطبّقة كدورة كاملة | web/pages.js:151 مواعيد تجريبية، engine.mjs:243–259 يخزن slot، وconversation.mjs:74 لا يرسل موعدًا في المسودة |

## 4. التكامل ومسار الطلب

**F يجمع الواجهات محليًا. لا دليل على نظام إنتاج واحد.** المرجع F/local.mjs:8–11،37 وsrc/routes.js:1–49 وSTART.txt.

1. هاتف العميل ← **انقطاع قبل F**. الاختبار يبدأ من fixture-wa.mjs أو /chat أو /store. مستقبل W مستقل.
2. /api/wa أو /api/demo ← hub.run ← سلة ومخزون وعنوان الحي الأول ← إجمالي وموافقة ← حجز واحد. F/src/hub.mjs:8–13،68–83،104–138 وcheck.mjs:133–145.
3. /pos و/prep ← وزن ومراجعة الفرق ← إسناد ← /rider ← استلام وتسليم. **انقطاع التنبيه الخارجي** عند outbox المحلي. hub.mjs:14–17،56 وengine.mjs:108–148.
4. الكاش يمر بمطالبة الطيار واعتماد الكاشير ثم طلب التوريد والتسوية. التحويل يمر بمراجعة الكاشير. **المطابقة البنكية غير مثبتة**. engine.mjs:150–164 وcheck.mjs:95–106.
5. /admin يقرأ القيود. صافي الطلب = الإجمالي − الشكر − تكلفة الأصناف − التغليف − النقل − المصروفات المحملة. engine.mjs:142–147. التحديث Polling كل 1.2 ثانية للموظف و2.2 للمتجر مع محفزات إضافية، web/staff.js:132 وpages.js:279–280.

## 5. الاختبارات

**86 تشغيلًا حسب الملف والنسخة. نجح 44 وتعذر 40 بسبب ملفات أو اعتماديات مفقودة وفشل اثنان آخران.** العد برمز الخروج وليس بعدد assertions. لم أكرر عدّ النسخ المطابقة أو إعادة المحاولة. اختبرت ببيانات وهمية وبنسخ مؤقتة للأرشيفات. عطلت حفظ تقارير check في العملية. لم أشغّل أغلفة البناء والاستيراد test.sh وrun.sh، لأن F/scripts/build.sh يحذف dist وR/test.sh يستورد مسارًا. شغلت ملفات الاختبار المباشرة.

| المجلد والأمر | نجح | تعذر أو فشل |
|---|---:|---:|
| F وL، أول ستة أوامر Node أدناه في كل منهما | 8 | 4 |
| Gazar-accounting-local-v1 وv2 وv3 وGazar-accounting-v2-tested داخل Gazar-accounting، حلقة scripts بالترتيب 2 و3 و5 و4 | 14 | 0 |
| G، CHROMIUM_PATH=/tmp/chromium python3 -B scripts/test-courier-browser.py | 0 | 1 |
| Gazar-connected-v3 وGazar-v4 حتى v8، node scripts/test.mjs | 6 | 0 |
| B، node scripts/test-simulator.mjs | 1 | 0 |
| TOMO-local-system-2026-12-16 وTOMO-Recipe-Cart-2026-12-19 وTOMO-Badr-Catalog-2026-12-19 وM داخل TOMO، حلقة test*.cjs بالترتيب 7 و8 و9 و10 | 0 | 34 |
| W وA وQ، node verify.mjs وCHROME=/tmp/chromium node browser.cjs | 6 | 0 |
| A وQ، node journey.mjs | 0 | 2 |
| Q، node checks.mjs وnode probe.cjs | 2 | 0 |
| لوحات المحتوى، حلقة الملفات السبعة أدناه | 7 | 0 |
| node kit/proof/probe.mjs | 0 | 1 |

أوامر الفحص في مجلد كل نسخة، بمهلة timeout 60 للاختبارات المجمعة. مسارات /tmp تخص جلسة الفحص.

```bash
node -v
node scripts/validate-artifact.mjs
node gates.mjs
node --input-type=module -e 'import fs from "node:fs";fs.writeFileSync=()=>{};await import("./check.mjs")'
node tests/rider-ops.mjs
node test-rider.mjs
node ui.mjs
for t in scripts/test*.mjs; do timeout 60 node "$t"; done
for t in test*.cjs; do timeout 60 node "$t"; done
for f in testHQ.cjs testgrowth.cjs qa.cjs testv2.py qa.py check.cjs verify.py; do
  case $f in check.cjs|verify.py) p=/tmp/aux;;*) p=/tmp/html;; esac
  case $f in *.py) r="python3 -B -";;*) r="node -";;esac
  sed "s@/mnt/data/@$p/@g" "$f" | timeout 60 $r
done
```

- نجحت في F وL اختبارات validate وgates وcheck وui. سجل F/gates.mjs نجاح 128 تركيبة هوية وصفحة وخمسة عناوين مرفوضة عبر خمسة مسارات. F/check.mjs:95–146 نجح في خمسة طلبات متجر وخمسة محادثة وثماني حالات إضافية منها رد 40.60 جنيه ومنع الحجز الزائد. F/ui.mjs سجل ست جلسات بعرض 390 وتسوية 233.15 بعهدة صفرية.
- نقص PGlite عطل 34، وjsdom عطل اختباري rider-ops، وغياب n8n عطل journey مرتين وL/test-rider.mjs، وغاب kit/proof/test.mjs المطلوب في probe.
- فشل F/test-rider.mjs:15–16 عند استخراج الجلسة من null. يمرر DB فقط بينما src/routes.js:7–8 يطلب member. فشل متصفح G برسالة Locator expected to be visible. السبب الجذري للثاني غير مؤكد.
- فحص إضافي خارج العد من الجذر. الشوربة لأربعة أعطت مكونات بقيمة 36.32 قبل الرسوم. تبقى 163.68 للحد الأدنى ثم 123.68 بعد إضافة الخيار ثم 163.68 بعد حذفه. بقي عدد الطلبات صفرًا.

```bash
cd fix && { head -n 29 gates.mjs; cat <<'JS'
for(const q of ['شوربة ل٤ بـ٢٥٠ جنيه','ضيف المقادير','زود كيلو خيار','شيل كيلو خيار']) console.log((await say(q)).replies.at(-1)?.split('L-')[0].slice(0,128))
console.log('orders',(await api('pos')).data.orders.length)
JS
} | node --input-type=module
```

## 6. البيئة والتشغيل

- **F**. فك TOMO-Badr-Local.zip أو استخدم fix في نسخة نظيفة. أعاد node -v الإصدار v24.24.0. شغّل node local.mjs وافتح روابط الأدوار في ملفات متصفح منفصلة دون تداولها. الربط لمرة واحدة خلال 15 دقيقة والجلسة ساعة. loopback فقط والحالة تزول بالإغلاق. F/START.txt وlocal.mjs:8–11،30–48. DB وmember ربط داخلي، وui.mjs:4–5 يتطلب playwright و@sparticuz/chromium.
- **Sites**. [متجر بدر](https://tomo-badr-mobile.tastyazalea1.chatgpt.site) آخر إصدار مسجل 12 و[تشغيل بدر](https://tomo-badr-ops.tastyazalea1.chatgpt.site) إصدار 1 حسب S. لم أختبرهما حيًا. أعاد supabase_list_projects مشروعين دون تطابق اسمي. ❓ مشروع Supabase وسيرفر الإنتاج والنسخ الاحتياطي غير مؤكدة.
- **G وB**. في مجلد تجريبي جديد شغّل node scripts/build.mjs ثم node scripts/local.mjs. PORT وGAZAR_STAGE_DIR في scripts/local.mjs:9. يذكر G/scripts/local.mjs:11–14 أسماء STAGE_SIGNING_KEY وSTAGE_A وSTAGE_B وSTAGE_C وSTAGE_CASHIER في access.json المحلي. DB وGAZAR_OWNER_ID وLOCAL_LOOPBACK في G/server/worker.mjs.
- **M**. يتطلب package.json حزمة @electric-sql/pglite 0.6.3 ثم node server.cjs. TOMO_DB وLIBA_PORT وLIBA_RELAY_TOKEN وLIBA_PREP_TOKEN وLIBA_RIDER_TOKEN وLIBA_RIDER2_TOKEN وLIBA_ADMIN_TOKEN وLIBA_CASHIER_TOKEN في server.cjs:8،22–24،220–221. LIBA_FIXTURE_JSON في workflow.manual.json:41. TOMO_CHROMIUM وTOMO_PLAYWRIGHT_MODULE وTOMO_SCREENSHOT للاختبار في test*.cjs.
- **W وA وQ وR**. ابدأ بـnode verify.mjs في W وA وQ. Q/README.md:9–16 وqwen.mjs:2–4 يحددان TOMO_MODEL وTOMO_LLAMA_LIB وnode-llama-cpp 3.22.4 وn8n 2.39.7. R/test.sh وlocal-env.sh يستخدمان TOMO_USER_DIR وN8N_USER_FOLDER وN8N_LISTEN_ADDRESS وN8N_PORT وN8N_RUNNERS_BROKER_PORT. شغّل R/test.sh فقط في مختبر فارغ مستقل بعد مراجعة البناء. ❓ رقم واتساب ومزوّده وبيانات Telegram غير مؤكدة. W/server.mjs:24 وQ/server.mjs:26–43 يعالجان عينات.

## 7. أخطر خمس مشكلات

1. **البيانات**. تخزين مؤقت وسقف 400 طلب و950000 لطول الحالة. F/local.mjs:8 وsrc/engine.mjs:255 وroutes.js:44.
2. **الصلاحيات والاعتماد على شخص**. هويات تجريبية وروابط دخول. لا دليل بديل مخوّل عند غياب المالك. F/local.mjs:30–48 وhub.mjs:6–17.
3. **ضياع التنبيه**. مسارات غير نشطة وصادر محلي. N وF/src/hub.mjs:56 وM/tomo-c.sql:3.
4. **الهامش**. خانات شراء وبيع ستة أصناف فارغة في audit/Badr-field-input.csv:2–7 وتكاليف افتتاحية افتراضية في F/src/engine.mjs:85–86. تتعارض الإحالات في §3.
5. **الصيانة والتكلفة**. لم يثبت إصدار الإنتاج أو تكلفة النموذج لكل طلب وزمنه تحت الحمل. H وQ/README.md:9–16 ونتائج §5.

## 8. أقرب طريق لأول طلب حقيقي

توصيات تقديرية لم تنفذ ضمن الفحص.

| المهمة بالترتيب | مثال قبول | الحجم |
|---|---|---|
| اعتماد إصدار وتشغيل قابل للتكرار، §5 | عضو ثان يعيد تجربة العشرة ويطابق إصدار الخادم | متوسطة |
| تخزين دائم وصلاحيات قابلة للإلغاء، §7 | يبقى الطلب بعد إعادة التشغيل ويُمنع الطيار الآخر من رؤيته | كبيرة |
| اعتماد المورد والسعر والنطاق، §3 | زن سلة وحدد تكلفة التغليف والنقل من إيصال. 218 مثال فقط | صغيرة |
| توحيد الموافقة والإقفال، §3–4 | غيّر الوزن وارفض الموافقة القديمة وطابق الكاش والشكر مرة واحدة | متوسطة |
| اختبار جهازين، §4 | موقع وكاش بإشراف موظف إذا اعتُمد. لو واتساب شرط، أثبت أن تكرار الرسالة ينتج طلبًا واحدًا وردًا على الهاتف | متوسطة للموقع وكبيرة لواتساب |
| تجربة محدودة بعد اجتياز ما سبق | أسرة واحدة بسعر معتمد مع مطابقة الربح وتصفير العهدة | صغيرة |

## 9. قرارات مفتوحة

- ما إصدار الإنتاج المعتمد ومن يملك الاسترداد عند غياب المسؤول؟ H وS.
- هل واتساب شرط لأول بيع؟ من المزوّد ومن يراجع فشل التنبيهات؟ N و§4.
- هل التغطية للحي الأول فقط؟ ما الأجرة وموعد إغلاق الطلب المسبق؟ F/src/hub.mjs:8–13 وweb/pages.js:151.
- هل الميزانية تشمل الرسوم؟ من يوثّق موافقة طلب الكاشير بعد الوزن؟ §3.
- ما دورية التسوية ومن يراجع التحويلات والشكر والمرتجع؟ كيف تُصرف مكافأة الصديق وتُعكس عند الرد؟ §3 وG/server/ledger.mjs:79–111.
