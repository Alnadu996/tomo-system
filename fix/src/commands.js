// Only the verified adapter supplies the sender. No permissions from message content.
function command(body){
 let text=String(body||'').normalize('NFKC').trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,'.').replace(/[ً-ْـ]/g,'').replace(/\s+/g,' ')
 const suffix=text.match(/(?:^|\s)(?:#|طلب رقم |طلب |رقم )(\d{4,8})$/)
 let id=suffix?Number(suffix[1]):null
 if(suffix)text=text.slice(0,suffix.index).trim()
 const cases=new Map([['استلمت','pickup'],['استلمت الطلب','pickup'],['وصلت','arrive'],['تم التسليم','deliver'],['سلمت الطلب','deliver'],['العميل مش بيرد','unreachable'],['عندي مشكلة','issue'],['العميل رفض','refuse'],['لم يتم التحصيل','unpaid'],['طلباتي','orders'],['عهدتي','balance'],['وردت الفلوس','handover'],['خلصت الوردية','close']])
 const amt=text.match(/^(?:استلمت|حصلت|قبضت) (\d{1,6})(?:\.(\d{1,2}))? (?:جنيه|ج|كاش)$/)
 if(amt)return {action:'claim',amount:+amt[1]*100+Number((amt[2]||'').padEnd(2,'0')),id}
 return {action:cases.get(text)||'unknown',id}
}
