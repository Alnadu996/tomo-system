// Deliberately restricted Egyptian Arabic stand-in. Never calls an LLM.
// Input/output contract for plugging in a real structured parser is in README.
function parseLiba(e) {
  if (e.type !== 'customer') return {kind:'staff_fixture'};
  const raw=typeof e.text==='string'?e.text:'';
  if (raw.length>500) return {kind:'clarify'};
  const text=raw.normalize('NFKC')
    .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)>1770?c.charCodeAt(0)-1776:c.charCodeAt(0)-1632))
    .replace(/٫/g,'.').replace(/[\u064B-\u065F\u0640]/g,'').trim();
  const code=text.match(/^كود\s+(L-[a-z0-9_-]{1,80})\s+([A-Z0-9-]{3,25})$/i);
  if(code)return {kind:'choose_code',order_id:code[1],coupon:code[2].toUpperCase()};
  const tip=text.match(/^اشكر الطيار\s+(L-[a-z0-9_-]{1,80})\s+(5|10)$/i);
  if(tip)return {kind:'tip_request',order_id:tip[1],amount:Number(tip[2])*100};
  const pay=text.match(/^الدفع\s+(L-[a-z0-9_-]{1,80})\s+(كاش|انستاباي|إنستاباي|فودافون كاش)$/i);
  if(pay)return {kind:'payment_method',order_id:pay[1],method:pay[2]==='كاش'?'cod':pay[2]==='فودافون كاش'?'vodafone':'instapay'};
  const existing=text.match(/^عرض\s+(L-[a-z0-9_-]{1,80})$/i);
  if(existing)return {kind:'quote_existing',order_id:existing[1]};
  const ok=text.match(/^موافق\s+(L-[a-z0-9_-]{1,80})\s+V([1-9]\d{0,4})\s+بمبلغ\s+(\d{1,7})(?:\.(\d{1,2}))?(?:\s+جنيه)?$/i);
  if(ok) return {kind:'approve',order_id:ok[1],version:Number(ok[2]),total:Number(ok[3])*100+Number((ok[4]||'').padEnd(2,'0'))};
  const dict=[
    ['tomato-firm',/^(?:طماطم(?:\s*جامدة(?:\s*للسلطة)?|\s*للسلطة)|طماطم\s*سلطة)$/],
    ['tomato-soft',/^طماطم\s*(?:طرية|للتسبيك)$/],
    ['potato',/^بطاطس$/], ['onion',/^بصل(?: أحمر)?$/], ['zucchini',/^كوسة$/],
    ['orange',/^برتقال(?: بلدي)?$/],['banana',/^موز$/],['carrot',/^جزر$/],
    ['cucumber',/^خيار(?:\s*بلدي)?$/],
  ];
  const clean=text.replace(/^(?:(?:أنا|انا)\s+)?(?:عايز|عاوز|عايزة|محتاج)\s+/,'');
  const pieces=clean.split(/\s*[,،؛]\s*|\s+و(?=(?:\d|نص|نصف|كيلو))/);
  if (!pieces.length || pieces.length>12) return {kind:'clarify'};
  const items=[];
  for (const p of pieces) {
    const m=p.trim().replace(/^و(?=\s*(?:\d|نص|كيلو))/, '').trim().match(/^(?:(\d{1,5}(?:\.\d{1,3})?)\s*(كيلو(?:جرام)?|كجم|جرام|جم)\s+|(كيلو|نص كيلو|نصف كيلو)\s+)(.+)$/);
    if (!m) return {kind:'clarify'};
    const qty=m[3]?(m[3]==='كيلو'?1000:500):(/^(?:جرام|جم)$/.test(m[2])?Number(m[1]):Math.round(Number(m[1])*1000));
    const sku=dict.find(([,rx])=>rx.test(m[4].trim()))?.[0];
    if(!sku||!Number.isInteger(qty)||qty<1||qty>50000) return {kind:'clarify'};
    const old=items.find(r=>r.sku===sku);
    if(old){old.qty+=qty;if(old.qty>50000)return {kind:'clarify'};}
    else items.push({sku,unit:'g',qty});
  }
  return {kind:'quote',items};
}
if(typeof module!=='undefined')module.exports=parseLiba;
