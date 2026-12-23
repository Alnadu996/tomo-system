# تومو | متابعة رفع فرع handoff

يشمل الجرد 924 مسارًا من نسخة التسليم وملف المتابعة و12 ملفًا إضافيًا في الجزء السادس. README.md موجود مسبقًا. التصنيف حسب المسار ووظيفة الملف الظاهرة، ولا يثبت وجود برومبت مستقل لكل بوت. تتكرر بعض المسارات في نسخ المشروع المختلفة.

## سجل الرفع

- الجرد والحماية — 3e822b533b76de35e61d2dd168d1d85de8078258
- مسارات n8n (أ) — 3673148a3605e5c24c174256c987bc8472e165ad
- مسارات n8n (ب) — eb1c271871fad402e31c571b8a026d0804be0334

حُوّلت أوزان النموذج المضمن في TOMO-Generative.json إلى أعداد صحيحة بدل الترميز النصي، مع الاحتفاظ بمعاملات القياس.


- الجزء 4 • 12 ملفًا • f6af1e2b283a3fba7c1f8cc8014f16c52e4ca773

- الجزء 5 • 32 ملفًا • 8ab342c73734fb88dd15aad478328fc862dcddc3

- الجزء 6 • 245 ملفًا • ed945ff839bd6f9b4bc1ce99ff3e801c27752d56
- الجزء 7 • TOMO_HANDOFF.md • سجل هذا التغيير على handoff

### ملاحظات التسليم

ملفات SQL المشتركة مع محاكي بدر موجودة في Gazar-accounting-local-v3. استخدم المرجع المذكور بجانب كل مكرر عند تجهيز نسخة مستقلة. لم تُنفّذ الترحيلات.

### الجزء الثالث • ملفات البوتات

اعتمدنا محاكي بدر لمي، وGazar-accounting-local-v3 لفرع جزر الذي يضيف الحسابات إلى v8، وfix للتشغيل المحلي وفق تقرير التسليم، وTOMO-Mobile-System لوصفات السلة، وTOMO-GenAI-DEV للتوليد. الاختيار حسب تسلسل الإصدارات والوظائف المتاحة في نسخة التسليم، لا حسب تاريخ فك الملفات.

تعليمات مي في conversation.mjs وقواعد الوصفات في الكود. برومبت Qwen في qwen.mjs. النسخ المتطابقة تُذكر مع مسارها البديل، وقد تحتاج النسخ التجريبية إلى ربط المسارات قبل التشغيل. لا يشمل هذا الجزء تشغيل الخدمات.

- دفعة 1 • 5 ملفات • 73e7589d3abc73a5e5806ec8efb625fcf5abfd7c
- دفعة 2 • 10 ملفات • 7afe533f01eb6fc09b230d12f0bb9a28949b635c
- دفعة 3 • 9 ملفات • c16387a65e276a71e642c3539dcc106d928b2e31

تستخدم ملفات generate.js وgenerative.ts وtrain.py وweights.json أوزانًا رقمية متوافقة مع ملف سير العمل المرفوع.

### مستبعد: يحتاج مراجعة ميدو

- `media/TOMO-Instagram.jpg`

### الموقع والأصول

- روجعت صور Gazar-Customer-Journey وGazar-storefront-revised. تضم الصفحتان صور منتجات ورفوف سوق. فُصلت الصور والصوت عن كود الصفحات، مع روابط إلى ملفاتها المشتركة. افتح الصفحتين من نسخة كاملة تحتفظ ببنية المجلدات.
- تستخدم معاينة Tomo-Badr-V2 ملفات R2 وR3 وR4 من finalcopy بدل التضمين التالف في المصدر. اجتازت الصفحات الثلاث فحص صياغة JavaScript ووجود الأصول محليًا. لم تُختبر في متصفح خلال الرفع.
- استُبعدت المسودات والنسخ السابقة ومخرجات البناء المكررة والجداول وملفات التشغيل الخاصة. لا يشمل التسليم تفعيل الخدمات أو النشر. يُقرأ تقرير التسليم في سياق حزمة المصدر قبل تصفية المكررات، ويبيّن الجرد أدناه ما وصل إلى الفرع.

| القسم | تم | باقي | مكرر أو سابق أو مستبعد |
|---|---:|---:|---:|
| 1. الجرد والحماية | 2 | 0 | 0 |
| 2. مسارات n8n | 16 | 0 | 0 |
| 3. بوت الطلبات «مي» ووصفات «تاكل إيه النهارده» وملفات المحادثة | 24 | 0 | 64 |
| 4. قاعدة البيانات والجداول | 12 | 0 | 51 |
| 5. الكاشير والحسابات والتشغيل | 32 | 0 | 78 |
| 6. الموقع والتطبيقات والاختبارات والأصول والنسخ السابقة | 245 | 0 | 411 |
| 7. التسليم والاستبعادات | 1 | 0 | 1 |

## 1. الجرد والحماية

- تم — `.gitignore`
- تم — `UPLOAD_PROGRESS.md`

## 2. مسارات n8n

- تم (أ) — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/workflow.json`
- تم (أ) — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/workflow.manual.json`
- تم (أ) — `archives/TOMO-GenAI-DEV/TOMO-Demo.json`
- تم (أ) — `archives/TOMO-GenAI-DEV/TOMO-Generative.json`
- تم (أ) — `archives/TOMO-GenAI-DEV/TOMO-Qwen.json`
- تم (أ) — `archives/TOMO-Mobile-System/TOMO/workflow.json`
- تم (أ) — `archives/TOMO-Mobile-System/TOMO/workflow.manual.json`
- تم (أ) — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/workflow.json`
- تم (ب) — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/workflow.manual.json`
- تم (ب) — `archives/TOMO-Rider-DEV/TOMO-Rider-DEV.json`
- تم (ب) — `archives/TOMO-local-system-2026-12-16/TOMO/workflow.json`
- تم (ب) — `archives/TOMO-local-system-2026-12-16/TOMO/workflow.manual.json`
- تم (ب) — `archives/TOMO-n8n-DEV/TOMO-Demo.json`
- تم (ب) — `archives/TOMO-n8n-DEV/TOMO-WhatsApp-AI.json`
- تم (ب) — `fix/TOMO-Rider-DEV.json`
- تم (ب) — `lab/TOMO-Rider-DEV.json`

## 3. بوت الطلبات «مي» ووصفات «تاكل إيه النهارده» وملفات المحادثة

- تم • دفعة 1 — `archives/Badr-Order-Simulator/badr-order-sim/server/conversation.mjs`
- تم • دفعة 1 — `archives/Badr-Order-Simulator/badr-order-sim/server/model.mjs`
- تم • دفعة 1 — `archives/Badr-Order-Simulator/badr-order-sim/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/worker.mjs`
- تم • دفعة 1 — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs`
- تم • دفعة 1 — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-connected-v3/Gazar-connected/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-connected-v3/Gazar-connected/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-v4/Gazar-v4/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-v4/Gazar-v4/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-v5/Gazar-v5/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-v5/Gazar-v5/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-v6/Gazar-v6/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-v6/Gazar-v6/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-v7/Gazar-v7/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-v7/Gazar-v7/server/worker.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/model.mjs` — `archives/Gazar-v8/Gazar-v8/server/model.mjs`
- إصدار سابق • المرجع `archives/Gazar-accounting-local-v3/Gazar-accounting/server/worker.mjs` — `archives/Gazar-v8/Gazar-v8/server/worker.mjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/generate.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/generate.cjs`
- إصدار سابق • المرجع `archives/TOMO-Mobile-System/TOMO/parser.js` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/parser.js`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipe-source.mjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/recipe-source.mjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipes.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/recipes.cjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/test-recipe.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-recipe.cjs`
- مكرر مطابق • المرجع `fix/src/conversation.mjs` — `archives/TOMO-Badr-Local/src/conversation.mjs`
- مكرر مطابق • المرجع `fix/src/engine.mjs` — `archives/TOMO-Badr-Local/src/engine.mjs`
- مكرر مطابق • المرجع `fix/src/model.mjs` — `archives/TOMO-Badr-Local/src/model.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `archives/TOMO-Badr-Local/src/parser.cjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `archives/TOMO-Badr-Local/src/web/chat.js`
- إصدار سابق • المرجع `fix/src/conversation.mjs` — `archives/TOMO-GenAI-DEV/conversation.mjs`
- إصدار سابق • المرجع `fix/src/engine.mjs` — `archives/TOMO-GenAI-DEV/engine.mjs`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/generate.js`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/generative.ts`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/guard.mjs`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/infer.mjs`
- مكرر مطابق • المرجع `fix/src/model.mjs` — `archives/TOMO-GenAI-DEV/model.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `archives/TOMO-GenAI-DEV/parser.cjs`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/qwen.mjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `archives/TOMO-GenAI-DEV/storefront/chat.js`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/train.py`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/weights.json`
- تم • دفعة 3 — `archives/TOMO-GenAI-DEV/worker.js`
- تم • دفعة 2 — `archives/TOMO-Mobile-System/TOMO/generate.cjs`
- تم • دفعة 2 — `archives/TOMO-Mobile-System/TOMO/parser.js`
- تم • دفعة 2 — `archives/TOMO-Mobile-System/TOMO/recipe-source.mjs`
- تم • دفعة 2 — `archives/TOMO-Mobile-System/TOMO/recipes.cjs`
- تم • دفعة 3 — `archives/TOMO-Mobile-System/TOMO/test-recipe.cjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/generate.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/generate.cjs`
- إصدار سابق • المرجع `archives/TOMO-Mobile-System/TOMO/parser.js` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/parser.js`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipe-source.mjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/recipe-source.mjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipes.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/recipes.cjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/test-recipe.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-recipe.cjs`
- مكرر مطابق • المرجع `fix/generate.py` — `archives/TOMO-Rider-DEV/generate.py`
- إصدار سابق • المرجع `fix/src/conversation.mjs` — `archives/TOMO-Rider-DEV/src/conversation.mjs`
- إصدار سابق • المرجع `fix/src/engine.mjs` — `archives/TOMO-Rider-DEV/src/engine.mjs`
- مكرر مطابق • المرجع `fix/src/model.mjs` — `archives/TOMO-Rider-DEV/src/model.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `archives/TOMO-Rider-DEV/src/parser.cjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `archives/TOMO-Rider-DEV/src/web/chat.js`
- إصدار سابق • المرجع `fix/src/engine.mjs` — `archives/TOMO-WhatsApp-Local/engine.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `archives/TOMO-WhatsApp-Local/parser.cjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `archives/TOMO-WhatsApp-Local/storefront/chat.js`
- إصدار سابق • المرجع `archives/TOMO-GenAI-DEV/worker.js` — `archives/TOMO-WhatsApp-Local/worker.js`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/generate.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/generate.cjs`
- إصدار سابق • المرجع `archives/TOMO-Mobile-System/TOMO/parser.js` — `archives/TOMO-local-system-2026-12-16/TOMO/parser.js`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipe-source.mjs` — `archives/TOMO-local-system-2026-12-16/TOMO/recipe-source.mjs`
- مكرر مطابق • المرجع `archives/TOMO-Mobile-System/TOMO/recipes.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/recipes.cjs`
- إصدار سابق • المرجع `fix/src/conversation.mjs` — `archives/TOMO-n8n-DEV/conversation.mjs`
- إصدار سابق • المرجع `fix/src/engine.mjs` — `archives/TOMO-n8n-DEV/engine.mjs`
- مكرر مطابق • المرجع `fix/src/model.mjs` — `archives/TOMO-n8n-DEV/model.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `archives/TOMO-n8n-DEV/parser.cjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `archives/TOMO-n8n-DEV/storefront/chat.js`
- مكرر مطابق • المرجع `archives/TOMO-GenAI-DEV/worker.js` — `archives/TOMO-n8n-DEV/worker.js`
- تم • دفعة 2 — `fix/generate.py`
- تم • دفعة 2 — `fix/src/conversation.mjs`
- تم • دفعة 2 — `fix/src/engine.mjs`
- تم • دفعة 2 — `fix/src/model.mjs`
- تم • دفعة 2 — `fix/src/parser.cjs`
- تم • دفعة 2 — `fix/src/web/chat.js`
- مكرر مطابق • المرجع `fix/generate.py` — `lab/generate.py`
- إصدار سابق • المرجع `fix/src/conversation.mjs` — `lab/src/conversation.mjs`
- إصدار سابق • المرجع `fix/src/engine.mjs` — `lab/src/engine.mjs`
- مكرر مطابق • المرجع `fix/src/model.mjs` — `lab/src/model.mjs`
- مكرر مطابق • المرجع `fix/src/parser.cjs` — `lab/src/parser.cjs`
- مكرر مطابق • المرجع `fix/src/web/chat.js` — `lab/src/web/chat.js`

## 4. قاعدة البيانات والجداول

- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Badr-Order-Simulator/badr-order-sim/drizzle/0000_staging.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql` — `archives/Badr-Order-Simulator/badr-order-sim/drizzle/0001_accounts.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-accounting-local-v1/Gazar-accounting/drizzle/0000_staging.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql` — `archives/Gazar-accounting-local-v1/Gazar-accounting/drizzle/0001_accounts.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/meta/_journal.json` — `archives/Gazar-accounting-local-v1/Gazar-accounting/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-accounting-local-v2/Gazar-accounting/drizzle/0000_staging.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql` — `archives/Gazar-accounting-local-v2/Gazar-accounting/drizzle/0001_accounts.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/meta/_journal.json` — `archives/Gazar-accounting-local-v2/Gazar-accounting/drizzle/meta/_journal.json`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/drizzle/0000_staging.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/drizzle/0001_accounts.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/meta/_journal.json` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-connected-v3/Gazar-connected/drizzle/0000_staging.sql`
- نسخة سابقة — `archives/Gazar-connected-v3/Gazar-connected/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-v4/Gazar-v4/drizzle/0000_staging.sql`
- نسخة سابقة — `archives/Gazar-v4/Gazar-v4/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-v5/Gazar-v5/drizzle/0000_staging.sql`
- نسخة سابقة — `archives/Gazar-v5/Gazar-v5/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-v6/Gazar-v6/drizzle/0000_staging.sql`
- نسخة سابقة — `archives/Gazar-v6/Gazar-v6/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-v7/Gazar-v7/drizzle/0000_staging.sql`
- نسخة سابقة — `archives/Gazar-v7/Gazar-v7/drizzle/meta/_journal.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql` — `archives/Gazar-v8/Gazar-v8/drizzle/0000_staging.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql` — `archives/Gazar-v8/Gazar-v8/drizzle/0001_accounts.sql`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/meta/_journal.json` — `archives/Gazar-v8/Gazar-v8/drizzle/meta/_journal.json`
- نسخة سابقة — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/badr.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/schema.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/schema.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-a.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-a.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-b.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-b.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-c.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-c.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-d.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-d.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-e.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-e.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-engine.sql` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/tomo-engine.sql`
- مكرر مطابق • `fix/drizzle/0000_tomo.sql` — `archives/TOMO-Badr-Local/drizzle/0000_tomo.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/badr.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/schema.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-a.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-b.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-c.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-d.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-e.sql`
- تم — `archives/TOMO-Mobile-System/TOMO/tomo-engine.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/schema.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/schema.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-a.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-a.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-b.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-b.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-c.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-c.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-d.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-d.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-e.sql` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-e.sql`
- نسخة سابقة — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/tomo-engine.sql`
- مكرر مطابق • `fix/drizzle/0000_tomo.sql` — `archives/TOMO-Rider-DEV/drizzle/0000_tomo.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/schema.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/schema.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-a.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-a.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-b.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-b.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-c.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-c.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-d.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-d.sql`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/tomo-e.sql` — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-e.sql`
- نسخة سابقة — `archives/TOMO-local-system-2026-12-16/TOMO/tomo-engine.sql`
- مكرر مطابق • `fix/drizzle/0000_tomo.sql` — `fix/dist/drizzle/0000_tomo.sql`
- تم — `fix/drizzle/0000_tomo.sql`
- مكرر مطابق • `fix/drizzle/0000_tomo.sql` — `lab/dist/drizzle/0000_tomo.sql`
- مكرر مطابق • `fix/drizzle/0000_tomo.sql` — `lab/drizzle/0000_tomo.sql`

## 5. الكاشير والحسابات والتشغيل

- نسخة سابقة — `archives/Gazar-accounting-local-v1/Gazar-accounting/ACCOUNTING.md`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/README.md` — `archives/Gazar-accounting-local-v1/Gazar-accounting/README.md`
- ناتج بناء • المصدر معتمد — `archives/Gazar-accounting-local-v1/Gazar-accounting/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-accounting-local-v1/Gazar-accounting/package.json`
- نسخة سابقة — `archives/Gazar-accounting-local-v1/Gazar-accounting/public/app.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html` — `archives/Gazar-accounting-local-v1/Gazar-accounting/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-accounting-local-v1/Gazar-accounting/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-accounting-local-v1/Gazar-accounting/public/style.css`
- نسخة سابقة — `archives/Gazar-accounting-local-v1/Gazar-accounting/scripts/build.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/local.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/scripts/local.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/scripts/test-accounting.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/scripts/test.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/scripts/ui-check.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/accounts.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/catalog.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/catalog.mjs`
- نسخة سابقة — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/ledger.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-accounting-local-v1/Gazar-accounting/server/provider-signature.mjs`
- نسخة سابقة — `archives/Gazar-accounting-local-v2/Gazar-accounting/ACCOUNTING.md`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/README.md` — `archives/Gazar-accounting-local-v2/Gazar-accounting/README.md`
- ناتج بناء • المصدر معتمد — `archives/Gazar-accounting-local-v2/Gazar-accounting/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-accounting-local-v2/Gazar-accounting/package.json`
- نسخة سابقة — `archives/Gazar-accounting-local-v2/Gazar-accounting/public/app.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html` — `archives/Gazar-accounting-local-v2/Gazar-accounting/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-accounting-local-v2/Gazar-accounting/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-accounting-local-v2/Gazar-accounting/public/style.css`
- نسخة سابقة — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/build.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/local.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/local.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/test-accounting.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-subledgers.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/test-subledgers.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/test.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/scripts/ui-check.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/accounts.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/catalog.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/catalog.mjs`
- نسخة سابقة — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/ledger.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-accounting-local-v2/Gazar-accounting/server/provider-signature.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/ACCOUNTING.md`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/README.md`
- ناتج بناء • المصدر معتمد — `archives/Gazar-accounting-local-v3/Gazar-accounting/dist/server/index.js`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/public/app.js`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/build.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/courier-ui-harness.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/local.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting-v2-api.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-courier-api.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-courier-browser.py`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-subledgers.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/catalog.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/courier.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/ledger.mjs`
- تم — `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs`
- نسخة سابقة — `archives/Gazar-accounting-v2-tested/Gazar-accounting/ACCOUNTING.md`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/README.md` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/README.md`
- ناتج بناء • المصدر معتمد — `archives/Gazar-accounting-v2-tested/Gazar-accounting/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/package.json`
- نسخة سابقة — `archives/Gazar-accounting-v2-tested/Gazar-accounting/public/app.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/public/style.css`
- نسخة سابقة — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/build.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/local.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/local.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting-v2-api.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/test-accounting-v2-api.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-accounting.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/test-accounting.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test-subledgers.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/test-subledgers.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/test.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/test.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/scripts/ui-check.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/accounts.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/catalog.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/catalog.mjs`
- نسخة سابقة — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/ledger.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-accounting-v2-tested/Gazar-accounting/server/provider-signature.mjs`
- مكرر مطابق • `fix/src/rider.js` — `archives/TOMO-Badr-Local/src/rider.js`
- مكرر مطابق • `fix/src/web/desk.html` — `archives/TOMO-Badr-Local/src/web/desk.html`
- مكرر مطابق • `fix/src/web/ops.js` — `archives/TOMO-Badr-Local/src/web/ops.js`
- تم — `archives/TOMO-GenAI-DEV/ledger.js`
- تم — `archives/TOMO-GenAI-DEV/queue.mjs`
- تم — `archives/TOMO-GenAI-DEV/returns.js`
- تم — `archives/TOMO-GenAI-DEV/storefront/desk.html`
- تم — `archives/TOMO-GenAI-DEV/storefront/ops.js`
- مكرر مطابق • `fix/src/rider.js` — `archives/TOMO-Rider-DEV/src/rider.js`
- نسخة سابقة — `archives/TOMO-Rider-DEV/src/web/desk.html`
- مكرر مطابق • `fix/src/web/ops.js` — `archives/TOMO-Rider-DEV/src/web/ops.js`
- مكرر مطابق • `fix/test-rider.mjs` — `archives/TOMO-Rider-DEV/test-rider.mjs`
- مكرر مطابق • `fix/tests/rider-ops.mjs` — `archives/TOMO-Rider-DEV/tests/rider-ops.mjs`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/ledger.js` — `archives/TOMO-WhatsApp-Local/ledger.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/returns.js` — `archives/TOMO-WhatsApp-Local/returns.js`
- نسخة سابقة — `archives/TOMO-WhatsApp-Local/storefront/desk.html`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/ops.js` — `archives/TOMO-WhatsApp-Local/storefront/ops.js`
- نسخة سابقة — `archives/TOMO-local-system-2026-12-16/TOMO/CASHIER-LOCAL.png`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/ledger.js` — `archives/TOMO-n8n-DEV/ledger.js`
- نسخة سابقة — `archives/TOMO-n8n-DEV/queue.mjs`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/returns.js` — `archives/TOMO-n8n-DEV/returns.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/desk.html` — `archives/TOMO-n8n-DEV/storefront/desk.html`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/ops.js` — `archives/TOMO-n8n-DEV/storefront/ops.js`
- تم — `fix/src/rider.js`
- تم — `fix/src/web/desk.html`
- تم — `fix/src/web/ops.js`
- تم — `fix/test-rider.mjs`
- تم — `fix/tests/rider-ops.mjs`
- مكرر مطابق • `fix/src/rider.js` — `lab/src/rider.js`
- نسخة سابقة — `lab/src/web/desk.html`
- مكرر مطابق • `fix/src/web/ops.js` — `lab/src/web/ops.js`
- مكرر مطابق • `fix/test-rider.mjs` — `lab/test-rider.mjs`
- مكرر مطابق • `fix/tests/rider-ops.mjs` — `lab/tests/rider-ops.mjs`

## 6. الموقع والتطبيقات والاختبارات والأصول والنسخ السابقة

- تم — `Avatar.jpg`
- تم — `Cover.jpg`
- تم — `animator`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/README.md`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/TEST-RESULTS.txt`
- ناتج بناء — `archives/Badr-Order-Simulator/badr-order-sim/dist/server/index.js`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/package.json`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/public/app.js`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Badr-Order-Simulator/badr-order-sim/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Badr-Order-Simulator/badr-order-sim/public/style.css`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/scripts/build.mjs`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/scripts/local.mjs`
- تم — `archives/Badr-Order-Simulator/badr-order-sim/scripts/test-simulator.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs` — `archives/Badr-Order-Simulator/badr-order-sim/server/accounts.mjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/recipe-source.mjs` — `archives/Badr-Order-Simulator/badr-order-sim/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Badr-Order-Simulator/badr-order-sim/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/.openai/hosting.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/README.md`
- ناتج بناء — `archives/Gazar-connected-v3/Gazar-connected/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-connected-v3/Gazar-connected/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-connected-v3/Gazar-connected/public/market.jpg`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/scripts/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/scripts/test.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/scripts/ui-check.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-connected-v3/Gazar-connected/server/catalog.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/.openai/hosting.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/README.md`
- ناتج بناء — `archives/Gazar-v4/Gazar-v4/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-v4/Gazar-v4/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-v4/Gazar-v4/public/market.jpg`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/scripts/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/scripts/test.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/scripts/ui-check.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v4/Gazar-v4/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-v4/Gazar-v4/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/.openai/hosting.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/README.md`
- ناتج بناء — `archives/Gazar-v5/Gazar-v5/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-v5/Gazar-v5/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-v5/Gazar-v5/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-v5/Gazar-v5/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/scripts/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/scripts/test.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/scripts/ui-check.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v5/Gazar-v5/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-v5/Gazar-v5/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/.openai/hosting.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/README.md`
- ناتج بناء — `archives/Gazar-v6/Gazar-v6/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-v6/Gazar-v6/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-v6/Gazar-v6/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-v6/Gazar-v6/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/scripts/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/scripts/test.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/scripts/ui-check.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v6/Gazar-v6/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-v6/Gazar-v6/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/.openai/hosting.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/README.md`
- ناتج بناء — `archives/Gazar-v7/Gazar-v7/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-v7/Gazar-v7/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/public/app.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html` — `archives/Gazar-v7/Gazar-v7/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-v7/Gazar-v7/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-v7/Gazar-v7/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/scripts/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/scripts/test.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs` — `archives/Gazar-v7/Gazar-v7/scripts/ui-check.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v7/Gazar-v7/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-v7/Gazar-v7/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v8/Gazar-v8/.gitignore`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v8/Gazar-v8/.openai/hosting.json`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/README.md` — `archives/Gazar-v8/Gazar-v8/README.md`
- ناتج بناء — `archives/Gazar-v8/Gazar-v8/dist/server/index.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/package.json` — `archives/Gazar-v8/Gazar-v8/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v8/Gazar-v8/public/app.js`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/index.html` — `archives/Gazar-v8/Gazar-v8/public/index.html`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg` — `archives/Gazar-v8/Gazar-v8/public/market.jpg`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css` — `archives/Gazar-v8/Gazar-v8/public/style.css`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v8/Gazar-v8/scripts/build.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/local.mjs` — `archives/Gazar-v8/Gazar-v8/scripts/local.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/Gazar-v8/Gazar-v8/scripts/test.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/scripts/ui-check.mjs` — `archives/Gazar-v8/Gazar-v8/scripts/ui-check.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs` — `archives/Gazar-v8/Gazar-v8/server/accounts.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/catalog.mjs` — `archives/Gazar-v8/Gazar-v8/server/catalog.mjs`
- مكرر مطابق • `archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs` — `archives/Gazar-v8/Gazar-v8/server/provider-signature.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/README.md`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/badr.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package-lock.json` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/package-lock.json`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package.json` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/public/app.js`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/public/index.html` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/public/index.html`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/server.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-a.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-a.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-all.sh` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-all.sh`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-b.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-b.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-badr.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-badr.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-c.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-c.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-d.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-d.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-e-final.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-e-final.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-ui.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test-ui.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test.cjs` — `archives/TOMO-Badr-Catalog-2026-12-19/TOMO/test.cjs`
- مكرر مطابق • `fix/START.txt` — `archives/TOMO-Badr-Local/START.txt`
- مكرر مطابق • `fix/check.mjs` — `archives/TOMO-Badr-Local/check.mjs`
- ناتج بناء — `archives/TOMO-Badr-Local/dist/server/index.js`
- مكرر مطابق • `fix/fixture-wa.mjs` — `archives/TOMO-Badr-Local/fixture-wa.mjs`
- مكرر مطابق • `fix/gates.mjs` — `archives/TOMO-Badr-Local/gates.mjs`
- مكرر مطابق • `fix/local.mjs` — `archives/TOMO-Badr-Local/local.mjs`
- مكرر مطابق • `fix/package-local.json` — `archives/TOMO-Badr-Local/package.json`
- مكرر مطابق • `fix/scripts/compile.mjs` — `archives/TOMO-Badr-Local/scripts/compile.mjs`
- مكرر مطابق • `fix/src/commands.js` — `archives/TOMO-Badr-Local/src/commands.js`
- مكرر مطابق • `fix/src/hub.mjs` — `archives/TOMO-Badr-Local/src/hub.mjs`
- مكرر مطابق • `fix/src/routes.js` — `archives/TOMO-Badr-Local/src/routes.js`
- مكرر مطابق • `fix/src/web/LICENSE` — `archives/TOMO-Badr-Local/src/web/LICENSE`
- مكرر مطابق • `fix/src/web/avatar1.jpg` — `archives/TOMO-Badr-Local/src/web/avatar1.jpg`
- مكرر مطابق • `fix/src/web/egypt.js` — `archives/TOMO-Badr-Local/src/web/egypt.js`
- مكرر مطابق • `fix/src/web/font.woff2` — `archives/TOMO-Badr-Local/src/web/font.woff2`
- مكرر مطابق • `fix/src/web/index.html` — `archives/TOMO-Badr-Local/src/web/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `archives/TOMO-Badr-Local/src/web/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `archives/TOMO-Badr-Local/src/web/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `archives/TOMO-Badr-Local/src/web/menu.js`
- مكرر مطابق • `fix/src/web/offers.js` — `archives/TOMO-Badr-Local/src/web/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `archives/TOMO-Badr-Local/src/web/pages.css`
- مكرر مطابق • `fix/src/web/pages.js` — `archives/TOMO-Badr-Local/src/web/pages.js`
- مكرر مطابق • `fix/src/web/pilot.js` — `archives/TOMO-Badr-Local/src/web/pilot.js`
- مكرر مطابق • `fix/src/web/session.js` — `archives/TOMO-Badr-Local/src/web/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `archives/TOMO-Badr-Local/src/web/souk.webp`
- مكرر مطابق • `fix/src/web/staff.html` — `archives/TOMO-Badr-Local/src/web/staff.html`
- مكرر مطابق • `fix/src/web/staff.js` — `archives/TOMO-Badr-Local/src/web/staff.js`
- مكرر مطابق • `fix/src/web/street.webp` — `archives/TOMO-Badr-Local/src/web/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `archives/TOMO-Badr-Local/src/web/tomo.js`
- مكرر مطابق • `fix/ui.mjs` — `archives/TOMO-Badr-Local/ui.mjs`
- تم — `archives/TOMO-GenAI-DEV/README.md`
- تم — `archives/TOMO-GenAI-DEV/assemble.py`
- تم — `archives/TOMO-GenAI-DEV/browser.cjs`
- تم — `archives/TOMO-GenAI-DEV/build.mjs`
- تم — `archives/TOMO-GenAI-DEV/checks.mjs`
- تم — `archives/TOMO-GenAI-DEV/flow.py`
- تم — `archives/TOMO-GenAI-DEV/hub.mjs`
- تم — `archives/TOMO-GenAI-DEV/journey.mjs`
- تم — `archives/TOMO-GenAI-DEV/probe.cjs`
- تم — `archives/TOMO-GenAI-DEV/run.sh`
- تم — `archives/TOMO-GenAI-DEV/server.mjs`
- مكرر مطابق • `fix/src/web/egypt.js` — `archives/TOMO-GenAI-DEV/storefront/egypt.js`
- تم — `archives/TOMO-GenAI-DEV/storefront/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `archives/TOMO-GenAI-DEV/storefront/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `archives/TOMO-GenAI-DEV/storefront/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `archives/TOMO-GenAI-DEV/storefront/menu.js`
- تم — `archives/TOMO-GenAI-DEV/storefront/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `archives/TOMO-GenAI-DEV/storefront/pages.css`
- تم — `archives/TOMO-GenAI-DEV/storefront/pages.js`
- تم — `archives/TOMO-GenAI-DEV/storefront/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `archives/TOMO-GenAI-DEV/storefront/souk.webp`
- مكرر مطابق • `fix/src/web/street.webp` — `archives/TOMO-GenAI-DEV/storefront/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `archives/TOMO-GenAI-DEV/storefront/tomo.js`
- تم — `archives/TOMO-GenAI-DEV/verify.mjs`
- تم — `archives/TOMO-Mobile-System/TOMO/README.md`
- تم — `archives/TOMO-Mobile-System/TOMO/TOMO-Mobile.html`
- تم — `archives/TOMO-Mobile-System/TOMO/TOMO-Preview.png`
- مكرر مطابق • `fix/src/web/LICENSE` — `archives/TOMO-Mobile-System/TOMO/art/LICENSE`
- تم — `archives/TOMO-Mobile-System/TOMO/art/bunny.webp`
- مكرر مطابق • `fix/src/web/font.woff2` — `archives/TOMO-Mobile-System/TOMO/art/font`
- تم — `archives/TOMO-Mobile-System/TOMO/art/food.webp`
- تم — `archives/TOMO-Mobile-System/TOMO/art/pair.webp`
- تم — `archives/TOMO-Mobile-System/TOMO/badr.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/build-shop.mjs`
- تم — `archives/TOMO-Mobile-System/TOMO/package-lock.json`
- تم — `archives/TOMO-Mobile-System/TOMO/package.json`
- تم — `archives/TOMO-Mobile-System/TOMO/public/app.js`
- تم — `archives/TOMO-Mobile-System/TOMO/public/index.html`
- تم — `archives/TOMO-Mobile-System/TOMO/public/shop.html`
- تم — `archives/TOMO-Mobile-System/TOMO/server.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/shop.template`
- تم — `archives/TOMO-Mobile-System/TOMO/test-a.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-all.sh`
- تم — `archives/TOMO-Mobile-System/TOMO/test-b.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-badr.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-c.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-d.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-e-final.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-mobile.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test-ui.cjs`
- تم — `archives/TOMO-Mobile-System/TOMO/test.cjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/README.md`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package-lock.json` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/package-lock.json`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package.json` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/public/index.html`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/server.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-a.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-a.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-all.sh` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-all.sh`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-b.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-b.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-c.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-c.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-d.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-d.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-e-final.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-e-final.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-ui.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test-ui.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test.cjs` — `archives/TOMO-Recipe-Cart-2026-12-19/TOMO/test.cjs`
- مكرر مطابق • `fix/.openai/hosting.json` — `archives/TOMO-Rider-DEV/.openai/hosting.json`
- مكرر مطابق • `fix/README.md` — `archives/TOMO-Rider-DEV/README.md`
- مكرر مطابق • `fix/combine.py` — `archives/TOMO-Rider-DEV/combine.py`
- مكرر مطابق • `fix/combined.ts` — `archives/TOMO-Rider-DEV/combined.ts`
- مكرر مطابق • `fix/package.json` — `archives/TOMO-Rider-DEV/package.json`
- مكرر مطابق • `fix/scripts/build.sh` — `archives/TOMO-Rider-DEV/scripts/build.sh`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Rider-DEV/scripts/compile.mjs`
- مكرر مطابق • `fix/scripts/validate-artifact.mjs` — `archives/TOMO-Rider-DEV/scripts/validate-artifact.mjs`
- مكرر مطابق • `fix/src/commands.js` — `archives/TOMO-Rider-DEV/src/commands.js`
- مكرر مطابق • `fix/src/fixture.js` — `archives/TOMO-Rider-DEV/src/fixture.js`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Rider-DEV/src/hub.mjs`
- مكرر مطابق • `fix/src/parse-node.js` — `archives/TOMO-Rider-DEV/src/parse-node.js`
- مكرر مطابق • `fix/src/rehearsal.js` — `archives/TOMO-Rider-DEV/src/rehearsal.js`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Rider-DEV/src/routes.js`
- مكرر مطابق • `fix/src/web/LICENSE` — `archives/TOMO-Rider-DEV/src/web/LICENSE`
- مكرر مطابق • `fix/src/web/avatar1.jpg` — `archives/TOMO-Rider-DEV/src/web/avatar1.jpg`
- مكرر مطابق • `fix/src/web/egypt.js` — `archives/TOMO-Rider-DEV/src/web/egypt.js`
- مكرر مطابق • `fix/src/web/font.woff2` — `archives/TOMO-Rider-DEV/src/web/font.woff2`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/index.html` — `archives/TOMO-Rider-DEV/src/web/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `archives/TOMO-Rider-DEV/src/web/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `archives/TOMO-Rider-DEV/src/web/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `archives/TOMO-Rider-DEV/src/web/menu.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/offers.js` — `archives/TOMO-Rider-DEV/src/web/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `archives/TOMO-Rider-DEV/src/web/pages.css`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Rider-DEV/src/web/pages.js`
- مكرر مطابق • `fix/src/web/session.js` — `archives/TOMO-Rider-DEV/src/web/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `archives/TOMO-Rider-DEV/src/web/souk.webp`
- مكرر مطابق • `fix/src/web/staff.html` — `archives/TOMO-Rider-DEV/src/web/staff.html`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-Rider-DEV/src/web/staff.js`
- مكرر مطابق • `fix/src/web/street.webp` — `archives/TOMO-Rider-DEV/src/web/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `archives/TOMO-Rider-DEV/src/web/tomo.js`
- مكرر مطابق • `fix/test.sh` — `archives/TOMO-Rider-DEV/test.sh`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-WhatsApp-Local/README.md`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/browser.cjs` — `archives/TOMO-WhatsApp-Local/browser.cjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-WhatsApp-Local/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-WhatsApp-Local/hub.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-WhatsApp-Local/server.mjs`
- مكرر مطابق • `fix/src/web/egypt.js` — `archives/TOMO-WhatsApp-Local/storefront/egypt.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/index.html` — `archives/TOMO-WhatsApp-Local/storefront/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `archives/TOMO-WhatsApp-Local/storefront/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `archives/TOMO-WhatsApp-Local/storefront/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `archives/TOMO-WhatsApp-Local/storefront/menu.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/offers.js` — `archives/TOMO-WhatsApp-Local/storefront/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `archives/TOMO-WhatsApp-Local/storefront/pages.css`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/pages.js` — `archives/TOMO-WhatsApp-Local/storefront/pages.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/session.js` — `archives/TOMO-WhatsApp-Local/storefront/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `archives/TOMO-WhatsApp-Local/storefront/souk.webp`
- مكرر مطابق • `fix/src/web/street.webp` — `archives/TOMO-WhatsApp-Local/storefront/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `archives/TOMO-WhatsApp-Local/storefront/tomo.js`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-WhatsApp-Local/verify.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/README.md`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-A-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-ALL-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-B-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-BROWSER-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-C-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-D-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-E-FINAL-results.txt`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-RECONCILIATION.md`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/TOMO-WORKFLOW-results.txt`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package-lock.json` — `archives/TOMO-local-system-2026-12-16/TOMO/package-lock.json`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/package.json` — `archives/TOMO-local-system-2026-12-16/TOMO/package.json`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/public/app.js`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/public/index.html`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/server.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-a.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test-a.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-all.sh` — `archives/TOMO-local-system-2026-12-16/TOMO/test-all.sh`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-b.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test-b.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-c.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test-c.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-d.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test-d.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test-e-final.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test-e-final.cjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-local-system-2026-12-16/TOMO/test-ui.cjs`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/test.cjs` — `archives/TOMO-local-system-2026-12-16/TOMO/test.cjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/README.md`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/browser.cjs` — `archives/TOMO-n8n-DEV/browser.cjs`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/build.mjs` — `archives/TOMO-n8n-DEV/build.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/draft.py`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/draft.ts`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/flow.py`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/hub.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/journey.mjs`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/remote-locked.ts`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/run.sh`
- نسخة سابقة أو خامة إنتاج — `archives/TOMO-n8n-DEV/server.mjs`
- مكرر مطابق • `fix/src/web/egypt.js` — `archives/TOMO-n8n-DEV/storefront/egypt.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/index.html` — `archives/TOMO-n8n-DEV/storefront/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `archives/TOMO-n8n-DEV/storefront/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `archives/TOMO-n8n-DEV/storefront/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `archives/TOMO-n8n-DEV/storefront/menu.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/offers.js` — `archives/TOMO-n8n-DEV/storefront/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `archives/TOMO-n8n-DEV/storefront/pages.css`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/pages.js` — `archives/TOMO-n8n-DEV/storefront/pages.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/session.js` — `archives/TOMO-n8n-DEV/storefront/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `archives/TOMO-n8n-DEV/storefront/souk.webp`
- مكرر مطابق • `fix/src/web/street.webp` — `archives/TOMO-n8n-DEV/storefront/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `archives/TOMO-n8n-DEV/storefront/tomo.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/verify.mjs` — `archives/TOMO-n8n-DEV/verify.mjs`
- نسخة سابقة أو خامة إنتاج — `art.png`
- تم — `assemble.js`
- نسخة سابقة أو خامة إنتاج — `bed0.wav`
- نسخة سابقة أو خامة إنتاج — `bed1.wav`
- نسخة سابقة أو خامة إنتاج — `bed2.wav`
- تم — `board`
- تم — `brand.cjs`
- تم — `build.py`
- تم — `buildboard.py`
- تم — `camp.tpl`
- تم — `campaign.py`
- تم — `captions.txt`
- تم — `cards.cjs`
- تم — `check.cjs`
- نسخة سابقة أو خامة إنتاج — `chosen.mp3`
- مكرر مطابق • `captions.txt` — `days`
- مكرر مطابق • `Avatar.jpg` — `draft/Avatar.jpg`
- مكرر مطابق • `Cover.jpg` — `draft/Cover.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Post1.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Post2.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Post3.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Story1.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Story2.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Story3.jpg`
- نسخة سابقة أو خامة إنتاج — `draft/Story4.jpg`
- مكرر مطابق • `media/TOMO-Opening.mp4` — `draft/TOMO-Opening.mp4`
- نسخة سابقة أو خامة إنتاج — `draft/Tomo.txt`
- تم — `draw.html`
- تم — `extra`
- تم — `finalcopy/P1.jpg`
- تم — `finalcopy/P2.jpg`
- تم — `finalcopy/P3.jpg`
- تم — `finalcopy/R1.mp4`
- تم — `finalcopy/R2.mp4`
- تم — `finalcopy/R3.mp4`
- تم — `finalcopy/R4.mp4`
- تم — `finalcopy/R5.mp4`
- تم — `finalcopy/S1.jpg`
- تم — `finalcopy/S2.jpg`
- تم — `finalcopy/S3.jpg`
- تم — `finalcopy/S4.jpg`
- تم — `finalcopy/S5.jpg`
- تم — `finalcopy/Tomo-AR.srt`
- تم — `fix/.openai/hosting.json`
- تم — `fix/README.md`
- تم — `fix/README.txt`
- تم — `fix/START.txt`
- تم — `fix/check.mjs`
- تم — `fix/combine.py`
- تم — `fix/combined.ts`
- مكرر مطابق • `fix/.openai/hosting.json` — `fix/dist/.openai/hosting.json`
- ناتج بناء — `fix/dist/server/index.js`
- تم — `fix/fixture-wa.mjs`
- تم — `fix/gates.mjs`
- تم — `fix/local.mjs`
- تم — `fix/package-local.json`
- تم — `fix/package.json`
- تم — `fix/patch.py`
- تم — `fix/report.py`
- تم — `fix/scripts/build.sh`
- تم — `fix/scripts/compile.mjs`
- تم — `fix/scripts/validate-artifact.mjs`
- تم — `fix/src/commands.js`
- تم — `fix/src/fixture.js`
- تم — `fix/src/hub.mjs`
- تم — `fix/src/parse-node.js`
- تم — `fix/src/rehearsal.js`
- تم — `fix/src/routes.js`
- تم — `fix/src/web/LICENSE`
- تم — `fix/src/web/avatar1.jpg`
- تم — `fix/src/web/egypt.js`
- تم — `fix/src/web/font.woff2`
- تم — `fix/src/web/index.html`
- تم — `fix/src/web/lunch.webp`
- تم — `fix/src/web/market.css`
- تم — `fix/src/web/menu.js`
- تم — `fix/src/web/offers.js`
- تم — `fix/src/web/pages.css`
- تم — `fix/src/web/pages.js`
- تم — `fix/src/web/pilot.js`
- تم — `fix/src/web/session.js`
- تم — `fix/src/web/souk.webp`
- تم — `fix/src/web/staff.html`
- تم — `fix/src/web/staff.js`
- تم — `fix/src/web/street.webp`
- تم — `fix/src/web/tomo.js`
- تم — `fix/test.sh`
- تم — `fix/ui.mjs`
- ناتج بناء — `fix/worker/index.js`
- نسخة سابقة أو خامة إنتاج — `fresh0.mp3`
- نسخة سابقة أو خامة إنتاج — `fresh1.mp3`
- تم — `gazar-brand/Gazar-Daftar-el-Souq.html`
- تم — `gazar-brand/Gazar-mobile-basket.jpg`
- تم — `gazar-brand/Gazar-mobile-before-after.jpg`
- نسخة سابقة أو خامة إنتاج — `gazar-brand/Gazar-private-demo.html`
- تم — `gazar-brand/Gazar-savings-coins.mp3`
- نسخة سابقة أو خامة إنتاج — `gazar-brand/Gazar-storefront-before-after.html`
- نسخة سابقة أو خامة إنتاج — `gazar-brand/Gazar-storefront-prototype.html`
- تم — `gazar-brand/Gazar_Messages_AR.txt`
- تم — `gazar-brand/Gazar_Policies_AR.md`
- تم — `gazar-brand/Gazar_Status_AR.md`
- تم — `gazar-brand/Gazar_Validation_AR.md`
- نسخة سابقة أو خامة إنتاج — `generated_images/exec-5175b853-c268-432a-b94e-61d4f0045e60.png`
- نسخة سابقة أو خامة إنتاج — `generated_images/exec-b17dbf87-ae43-403d-b681-15d742dec1c1.png`
- نسخة سابقة أو خامة إنتاج — `generated_images/exec-b21c9743-a297-4e68-8e96-d284c0684caf.png`
- نسخة سابقة أو خامة إنتاج — `generated_images/exec-e4da982f-1bcd-4efa-9f0f-d467c9113f3c.png`
- تم — `growth.py`
- تم — `growth.tpl`
- تم — `hq.py`
- تم — `kit/README.txt`
- تم — `kit/TOMO-Preview.jpg`
- مكرر مطابق • `fix/src/web/avatar1.jpg` — `kit/art/avatar1.jpg`
- تم — `kit/art/cover1.jpg`
- تم — `kit/art/deal1.jpg`
- تم — `kit/art/deal2.jpg`
- تم — `kit/art/deal3.jpg`
- تم — `kit/art/hl1.jpg`
- تم — `kit/art/hl2.jpg`
- تم — `kit/art/hl3.jpg`
- تم — `kit/art/hl4.jpg`
- تم — `kit/art/hl5.jpg`
- تم — `kit/art/hl6.jpg`
- تم — `kit/art/post1.jpg`
- تم — `kit/art/post2.jpg`
- تم — `kit/art/post3.jpg`
- تم — `kit/art/post4.jpg`
- تم — `kit/art/post5.jpg`
- تم — `kit/art/post6.jpg`
- تم — `kit/art/post7.jpg`
- تم — `kit/art/post8.jpg`
- تم — `kit/art/post9.jpg`
- تم — `kit/art/story1.jpg`
- تم — `kit/art/story10.jpg`
- تم — `kit/art/story2.jpg`
- تم — `kit/art/story3.jpg`
- تم — `kit/art/story4.jpg`
- تم — `kit/art/story5.jpg`
- تم — `kit/art/story6.jpg`
- تم — `kit/art/story7.jpg`
- تم — `kit/art/story8.jpg`
- تم — `kit/art/story9.jpg`
- تم — `kit/index.html`
- تم — `kit/mock.html`
- مكرر مطابق • `fix/src/web/LICENSE` — `kit/source/LICENSE`
- مكرر مطابق • `fix/src/web/font.woff2` — `kit/source/font.woff2`
- تم — `kit/source/logo.png`
- تم — `kit/source/lunch.png`
- تم — `kit/source/market.png`
- تم — `kit/source/poses.png`
- تم — `kit/source/render.cjs`
- تم — `kit/source/studio.html`
- مكرر مطابق • `fix/.openai/hosting.json` — `lab/.openai/hosting.json`
- مكرر مطابق • `fix/README.md` — `lab/README.md`
- مكرر مطابق • `fix/README.txt` — `lab/README.txt`
- نسخة سابقة أو خامة إنتاج — `lab/check.mjs`
- مكرر مطابق • `fix/combine.py` — `lab/combine.py`
- مكرر مطابق • `fix/combined.ts` — `lab/combined.ts`
- مكرر مطابق • `fix/.openai/hosting.json` — `lab/dist/.openai/hosting.json`
- ناتج بناء — `lab/dist/server/index.js`
- نسخة سابقة أو خامة إنتاج — `lab/gates.mjs`
- مكرر مطابق • `fix/package.json` — `lab/package.json`
- مكرر مطابق • `fix/report.py` — `lab/report.py`
- مكرر مطابق • `fix/scripts/build.sh` — `lab/scripts/build.sh`
- نسخة سابقة أو خامة إنتاج — `lab/scripts/compile.mjs`
- مكرر مطابق • `fix/scripts/validate-artifact.mjs` — `lab/scripts/validate-artifact.mjs`
- مكرر مطابق • `fix/src/commands.js` — `lab/src/commands.js`
- مكرر مطابق • `fix/src/fixture.js` — `lab/src/fixture.js`
- نسخة سابقة أو خامة إنتاج — `lab/src/hub.mjs`
- مكرر مطابق • `fix/src/parse-node.js` — `lab/src/parse-node.js`
- مكرر مطابق • `fix/src/rehearsal.js` — `lab/src/rehearsal.js`
- نسخة سابقة أو خامة إنتاج — `lab/src/routes.js`
- مكرر مطابق • `fix/src/web/LICENSE` — `lab/src/web/LICENSE`
- مكرر مطابق • `fix/src/web/avatar1.jpg` — `lab/src/web/avatar1.jpg`
- مكرر مطابق • `fix/src/web/egypt.js` — `lab/src/web/egypt.js`
- مكرر مطابق • `fix/src/web/font.woff2` — `lab/src/web/font.woff2`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/index.html` — `lab/src/web/index.html`
- مكرر مطابق • `fix/src/web/lunch.webp` — `lab/src/web/lunch.webp`
- مكرر مطابق • `fix/src/web/market.css` — `lab/src/web/market.css`
- مكرر مطابق • `fix/src/web/menu.js` — `lab/src/web/menu.js`
- مكرر مطابق • `archives/TOMO-GenAI-DEV/storefront/offers.js` — `lab/src/web/offers.js`
- مكرر مطابق • `fix/src/web/pages.css` — `lab/src/web/pages.css`
- نسخة سابقة أو خامة إنتاج — `lab/src/web/pages.js`
- مكرر مطابق • `fix/src/web/session.js` — `lab/src/web/session.js`
- مكرر مطابق • `fix/src/web/souk.webp` — `lab/src/web/souk.webp`
- مكرر مطابق • `fix/src/web/staff.html` — `lab/src/web/staff.html`
- نسخة سابقة أو خامة إنتاج — `lab/src/web/staff.js`
- مكرر مطابق • `fix/src/web/street.webp` — `lab/src/web/street.webp`
- مكرر مطابق • `fix/src/web/tomo.js` — `lab/src/web/tomo.js`
- مكرر مطابق • `fix/test.sh` — `lab/test.sh`
- نسخة سابقة أو خامة إنتاج — `lab/ui.mjs`
- نسخة سابقة أو خامة إنتاج — `lab/worker/index.js`
- تم — `launch.cjs`
- تم — `make1000.py`
- تم — `media/TOMO-Facebook.jpg`
- مستبعد: يحتاج مراجعة ميدو — `media/TOMO-Instagram.jpg`
- تم — `media/TOMO-Opening.mp4`
- مكرر مطابق • `kit/TOMO-Preview.jpg` — `media/TOMO-Preview.jpg`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/TOMO-Preview.png` — `media/TOMO-Preview.png`
- تم — `media/TOMO-Social.jpg`
- تم — `media/Tomo-01.mp4`
- تم — `media/Tomo-02.mp4`
- تم — `media/Tomo-03.mp4`
- تم — `media/Tomo-5s.mp4`
- تم — `media/Tomo-Badr-20.mp4`
- مكرر مطابق • `finalcopy/R5.mp4` — `media/Tomo-Choice.mp4`
- نسخة سابقة أو خامة إنتاج — `media/Tomo-Egypt-20.mp4`
- نسخة سابقة أو خامة إنتاج — `media/Tomo-Egypt-5.mp4`
- تم — `media/Tomo-Market.jpg`
- تم — `media/Tomo-Market.mp4`
- مكرر مطابق • `finalcopy/R2.mp4` — `media/Tomo-Masry.mp4`
- تم — `media/Tomo-Pick.jpg`
- تم — `media/Tomo-Pick.mp4`
- مكرر مطابق • `finalcopy/R1.mp4` — `media/Tomo-Sound.mp4`
- نسخة سابقة أو خامة إنتاج — `media/Tomo-Test-5.mp4`
- مكرر مطابق • `finalcopy/R4.mp4` — `media/Tomo-Weight.mp4`
- تم — `metrics.tpl`
- مكرر مطابق • `finalcopy/R1.mp4` — `mix/R1.mp4`
- نسخة سابقة أو خامة إنتاج — `mix/R2.mp4`
- مكرر مطابق • `finalcopy/R3.mp4` — `mix/R3.mp4`
- تم — `motion.cjs`
- تم — `new.cjs`
- مكرر مطابق • `Avatar.jpg` — `old/Avatar.jpg`
- مكرر مطابق • `Cover.jpg` — `old/Cover.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Post1.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Post2.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Post3.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Story1.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Story2.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Story3.jpg`
- نسخة سابقة أو خامة إنتاج — `old/Story4.jpg`
- مكرر مطابق • `media/TOMO-Opening.mp4` — `old/TOMO-Opening.mp4`
- نسخة سابقة أو خامة إنتاج — `old/Tomo.txt`
- تم — `peak.py`
- تم — `plan`
- نسخة سابقة أو خامة إنتاج — `previews/TOMO-Badr.html`
- تم — `previews/TOMO-Growth.html`
- مكرر مطابق • `archives/TOMO-Mobile-System/TOMO/TOMO-Mobile.html` — `previews/TOMO-Mobile.html`
- نسخة سابقة أو خامة إنتاج — `previews/Tomo-10.html`
- تم — `previews/Tomo-1000.html`
- نسخة سابقة أو خامة إنتاج — `previews/Tomo-30.html`
- تم — `previews/Tomo-Badr-V2.html`
- تم — `previews/Tomo-HQ.html`
- تم — `previews/Tomo-Pick.html`
- تم — `previews/Tomo-Review.html`
- تم — `publish_local.py`
- تم — `qa.cjs`
- تم — `qa.py`
- مكرر مطابق • `media/Tomo-01.mp4` — `raw/Tomo-01.mp4`
- مكرر مطابق • `media/Tomo-02.mp4` — `raw/Tomo-02.mp4`
- مكرر مطابق • `media/Tomo-03.mp4` — `raw/Tomo-03.mp4`
- مكرر مطابق • `previews/Tomo-1000.html` — `raw/Tomo-1000.html`
- مكرر مطابق • `media/Tomo-Market.mp4` — `raw/Tomo-Market.mp4`
- تم — `reel.cjs`
- نسخة سابقة أو خامة إنتاج — `reel.part`
- مكرر مطابق • `finalcopy/P1.jpg` — `release/P1.jpg`
- مكرر مطابق • `finalcopy/P2.jpg` — `release/P2.jpg`
- مكرر مطابق • `finalcopy/P3.jpg` — `release/P3.jpg`
- نسخة سابقة أو خامة إنتاج — `release/R1.mp4`
- نسخة سابقة أو خامة إنتاج — `release/R2.mp4`
- نسخة سابقة أو خامة إنتاج — `release/R3.mp4`
- مكرر مطابق • `finalcopy/S1.jpg` — `release/S1.jpg`
- مكرر مطابق • `finalcopy/S2.jpg` — `release/S2.jpg`
- مكرر مطابق • `finalcopy/S3.jpg` — `release/S3.jpg`
- مكرر مطابق • `finalcopy/S4.jpg` — `release/S4.jpg`
- مكرر مطابق • `finalcopy/S5.jpg` — `release/S5.jpg`
- تم — `render.py`
- تم — `revised`
- تم — `s0.json`
- تم — `s1.json`
- تم — `score.py`
- نسخة سابقة أو خامة إنتاج — `second/scene1.mp4`
- نسخة سابقة أو خامة إنتاج — `second/scene2.mp4`
- نسخة سابقة أو خامة إنتاج — `second/scene3.mp4`
- تم — `show.cjs`
- تم — `sources.json`
- تم — `speech.json`
- نسخة سابقة أو خامة إنتاج — `spot/bed0.wav`
- تم — `spot/cuts`
- تم — `spot/cuts2`
- تم — `spot/draw.cjs`
- تم — `spot/edraw.cjs`
- تم — `spot/egylist`
- تم — `spot/egypt.sh`
- تم — `spot/export`
- تم — `spot/export2`
- تم — `spot/lip.py`
- تم — `spot/list`
- تم — `spot/music.py`
- تم — `spot/overlay`
- صفحة تحقق خارجية محفوظة — `spot/pg`
- تم — `spot/preview`
- تم — `spot/sources.txt`
- تم — `spot/speech.json`
- تم — `spot/v2.sh`
- تم — `spot/vo0.mp3`
- تم — `spot/vo1.mp3`
- مكرر مطابق • `previews/TOMO-Growth.html` — `src/TOMO-Growth.html`
- مكرر مطابق • `media/TOMO-Social.jpg` — `src/TOMO-Social.jpg`
- نسخة سابقة أو خامة إنتاج — `src/Tomo-10.html`
- مكرر مطابق • `previews/Tomo-1000.html` — `src/Tomo-1000.html`
- مكرر مطابق • `previews/Tomo-HQ.html` — `src/Tomo-HQ.html`
- تم — `still.py`
- نسخة سابقة أو خامة إنتاج — `take0.mp3`
- نسخة سابقة أو خامة إنتاج — `take1.mp3`
- تم — `ten.py`
- تم — `testHQ.cjs`
- تم — `testgrowth.cjs`
- تم — `testv2.py`
- تم — `updated`
- تم — `verify.py`
- مكرر مطابق • `media/Tomo-01.mp4` — `week/Tomo-01.mp4`
- نسخة سابقة أو خامة إنتاج — `week/Tomo-01.mp4.jpg`
- مكرر مطابق • `media/Tomo-02.mp4` — `week/Tomo-02.mp4`
- نسخة سابقة أو خامة إنتاج — `week/Tomo-02.mp4.jpg`
- مكرر مطابق • `media/Tomo-03.mp4` — `week/Tomo-03.mp4`
- نسخة سابقة أو خامة إنتاج — `week/Tomo-03.mp4.jpg`
- مكرر مطابق • `media/Tomo-5s.mp4` — `week/Tomo-5s.mp4`
- نسخة سابقة أو خامة إنتاج — `week/Tomo-5s.mp4.jpg`
- مكرر مطابق • `previews/Tomo-HQ.html` — `week/Tomo-HQ.html`
- مكرر مطابق • `media/Tomo-Market.mp4` — `week/Tomo-Market.mp4`
- نسخة سابقة أو خامة إنتاج — `week/Tomo-Market.mp4.jpg`
- نسخة سابقة أو خامة إنتاج — `week/story0.png`
- نسخة سابقة أو خامة إنتاج — `week/story1.png`
- نسخة سابقة أو خامة إنتاج — `week/story2.png`
- نسخة سابقة أو خامة إنتاج — `week/story3.png`
- نسخة سابقة أو خامة إنتاج — `week/story4.png`
- نسخة سابقة أو خامة إنتاج — `week/story5.png`
- نسخة سابقة أو خامة إنتاج — `week/story6.png`
- نسخة سابقة أو خامة إنتاج — `week/story7.png`

### ملفات إضافية للجزء 6

- تم — `gazar-brand/Gazar-Customer-Journey.html`
- تم — `gazar-brand/Gazar-storefront-revised.html`
- تم — `assets/78243e6c7d4f4072876e.webp`
- تم — `assets/dc2d5670c29d9ebd1204.png`
- تم — `assets/7247a18e3e55f059cee1.png`
- تم — `assets/97347c37a4c2fd5f3c4d.png`
- تم — `assets/e5efb61269405f08cb71.png`
- تم — `assets/2a58647522b651dae61d.png`
- تم — `assets/1c79012a5472f2514ad9.png`
- تم — `assets/aef503a80ce9efb61c3f.png`
- تم — `assets/d42909050203fbdd5bc6.mp4`
- تم — `assets/1610dee50b1a13e26f77.png`

## 7. التسليم والاستبعادات

- مستبعد • سجل تاريخي يسبق المراجعة، والحالة الحالية موثقة هنا — `EXCLUSIONS.md`
- تم — `TOMO_HANDOFF.md`


### الملفات المشتركة عند التشغيل المحلي

لا تنسخ ملفات المجلدات القديمة بالكامل. لاستعادة التبعيات المتطابقة محليًا فقط، نفّذ الأوامر الآتية من جذر نسخة العمل. بعض التطبيقات تحتاج كذلك إلى تقديم الصور من مساراتها المشتركة عند تقييد جذر خادم الويب.

```sh
mkdir -p 'archives/TOMO-GenAI-DEV'
cp -n 'fix/src/model.mjs' 'archives/TOMO-GenAI-DEV/model.mjs'
mkdir -p 'archives/TOMO-GenAI-DEV'
cp -n 'fix/src/parser.cjs' 'archives/TOMO-GenAI-DEV/parser.cjs'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/chat.js' 'archives/TOMO-GenAI-DEV/storefront/chat.js'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/drizzle'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0000_staging.sql' 'archives/Badr-Order-Simulator/badr-order-sim/drizzle/0000_staging.sql'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/drizzle'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/drizzle/0001_accounts.sql' 'archives/Badr-Order-Simulator/badr-order-sim/drizzle/0001_accounts.sql'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/public'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/public/market.jpg' 'archives/Badr-Order-Simulator/badr-order-sim/public/market.jpg'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/public'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/public/style.css' 'archives/Badr-Order-Simulator/badr-order-sim/public/style.css'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/server'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/server/accounts.mjs' 'archives/Badr-Order-Simulator/badr-order-sim/server/accounts.mjs'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/server'
cp -n 'archives/TOMO-Mobile-System/TOMO/recipe-source.mjs' 'archives/Badr-Order-Simulator/badr-order-sim/server/catalog.mjs'
mkdir -p 'archives/Badr-Order-Simulator/badr-order-sim/server'
cp -n 'archives/Gazar-accounting-local-v3/Gazar-accounting/server/provider-signature.mjs' 'archives/Badr-Order-Simulator/badr-order-sim/server/provider-signature.mjs'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/egypt.js' 'archives/TOMO-GenAI-DEV/storefront/egypt.js'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/lunch.webp' 'archives/TOMO-GenAI-DEV/storefront/lunch.webp'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/market.css' 'archives/TOMO-GenAI-DEV/storefront/market.css'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/menu.js' 'archives/TOMO-GenAI-DEV/storefront/menu.js'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/pages.css' 'archives/TOMO-GenAI-DEV/storefront/pages.css'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/souk.webp' 'archives/TOMO-GenAI-DEV/storefront/souk.webp'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/street.webp' 'archives/TOMO-GenAI-DEV/storefront/street.webp'
mkdir -p 'archives/TOMO-GenAI-DEV/storefront'
cp -n 'fix/src/web/tomo.js' 'archives/TOMO-GenAI-DEV/storefront/tomo.js'
mkdir -p 'archives/TOMO-Mobile-System/TOMO/art'
cp -n 'fix/src/web/LICENSE' 'archives/TOMO-Mobile-System/TOMO/art/LICENSE'
mkdir -p 'archives/TOMO-Mobile-System/TOMO/art'
cp -n 'fix/src/web/font.woff2' 'archives/TOMO-Mobile-System/TOMO/art/font'
mkdir -p 'kit/art'
cp -n 'fix/src/web/avatar1.jpg' 'kit/art/avatar1.jpg'
mkdir -p 'kit/source'
cp -n 'fix/src/web/LICENSE' 'kit/source/LICENSE'
mkdir -p 'kit/source'
cp -n 'fix/src/web/font.woff2' 'kit/source/font.woff2'
mkdir -p fix/worker
```
