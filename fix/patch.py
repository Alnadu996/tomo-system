from pathlib import Path
def patch(name,*pairs):
 p=Path(name);s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
patch('src/routes.js',("const owner=req.headers.get('oai-authenticated-user-id')","""const owner=env.member,workspace='badr-local-v2'
 if(!Object.hasOwn(actors,owner))return json({},403)"""),("const actor=portals[path],token", """const actor=portals[path]==='home'&&actors[owner][0]==='customer'?owner:portals[path]
  if(owner!==actor)return json({},403)
  const token"""),("owner,JSON.stringify(init())","workspace,JSON.stringify(init())"),("-1,owner).first()","-1,workspace).first()"),("next,owner,row.rev","next,workspace,row.rev"),("if(!session)","if(!session||session.actor!==owner)"),("...transact(),drafts","...transact(),offers:[],drafts"))
patch('src/hub.mjs',("const rights=", """for(let n=3;n<=10;n++)actors['buyer'+n]=['customer','B'+n]
function covered(address){
 if(typeof address!=='string')return false
 const a=address.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).trim().replace(/[،,\\s]+/g,' ')
 return /^(?:مدينة )?بدر الحي (?:الأول|الاول|1) عمارة [1-9][0-9]{0,3}(?: شقة [1-9][0-9]{0,2})?$/.test(a)
}
const areaHint='نطاق التجربة فقط. مثال العنوان مدينة بدر الحي الأول عمارة 12'
const rights="""),("const a=m.action","""const a=m.action
   ensure(a!=='offer','العروض موقوفة للتجربة',403)"""),("ensure(typeof m.key", """ensure(covered(m.addr?.text),areaHint)
    ensure(!m.coupon,'التجربة بالسعر العادي بدون أكواد')
    ensure(typeof m.key"""),("ensure(parsed.kind==='quote','اكتب الكمية", "ensure(false,'ابدأ من جديد وحدد العنوان. اكتب الكمية"))
p=Path('src/hub.mjs');s=p.read_text();i=s.index("      mutate({action:'draft',key:randomBytes");j=s.index('     }\n     d.linked',i);p.write_text(s[:i]+s[j:])
p=Path('src/conversation.mjs');s=p.read_text();i=s.index('  ensure(/بدر');j=s.index('  invalidate();chat.addr',i);p.write_text((s[:i]+"""  if(!covered(addr[1])){
   invalidate();delete chat.addr;say(areaHint);return true
  }
"""+s[j:]).replace('مدينة بدر والحي والعمارة.', 'مدينة بدر الحي الأول عمارة 12.'))
for path in ['src/web/offers.js','src/engine.mjs']:
 p=Path(path);s=p.read_text();i=s.index('const live=');j=s.index('\n',i);s=s[:i]+'const live=()=>[];'+s[j:];i=s.index(' let off=0,pick=null;');j=s.index(' return {sub,fee',i);p.write_text(s[:i]+" const off=0,pick=null;\n"+s[j:])
patch('src/web/staff.js',("'بدر، الحي الأول'","'مدينة بدر الحي الأول عمارة 12'"))
p=Path('src/web/pages.js');s=p.read_text()
for prefix,repl in [('function refer()',"""function refer(){return head('دعوة صديق','me')+'<p>الدعوات موقوفة في تجربة السعر العادي.</p>'}"""),(' return `<div class="inset promo"',""" return '<div class=inset>تجربة بالسعر العادي • بدون خصومات</div>'""")]:
 i=s.index(prefix);j=s.index('\n',i);s=s[:i]+repl+s[j:]
p.write_text(s.replace('استخدم عنوان تجريبي في بدر.','مثال للتجربة فقط • مدينة بدر الحي الأول عمارة 12').replace('التوصيل داخل بدر','الحي الأول فقط • توصيل تجريبي ١٥ ج').replace('coupon:state.coupon',"coupon:''").replace('بنطبّق أكبر خصم مؤهل مرة واحدة','لا توجد خصومات'))
for f in ['check.mjs','ui.mjs','gates.mjs']:
 p=Path(f);s=p.read_text().replace('const tickets={}',"""const roles={store:'home',second:'neighbor',pos:'cash',admin:'manager',inventory:'stock',prep:'prep',rider:'rider','rider-2':'other'}
for(let n=3;n<=10;n++)roles['buyer'+n]='buyer'+n
const tickets={}""")
 i=s.index('for(const path of [');j=s.index(" const r=await app.fetch",i)
 s=s[:i]+"""for(const path of Object.keys(roles)){
 const url=path.startsWith('buyer')?'store':path
"""+s[j:]
 s=s.replace("invalid/'+path,{headers:{'oai-authenticated-user-id':'demo'}}),{DB}","invalid/'+url),{DB,member:roles[path]}").replace("),{DB})","),{DB,member:roles[path]})").replace("'oai-authenticated-user-id':'demo',","")
 p.write_text(s)
p=Path('check.mjs');s=p.read_text().replace("for(let offer of a.data.offers)a=await api('admin',{action:'offer',rev:a.rev,offer:{...offer,enabled:false}})","assert.deepEqual(a.data.offers,[])").replace("let seq=0","let seq=0,primary='store',alternate='second'").replace("path='second'","path=alternate").replace("confirm,'second'","confirm,alternate").replace("acts('store',","acts(primary,").replace("'مدينة بدر عنوان افتراضي '+key","'مدينة بدر الحي الأول عمارة 12'").replace("customer=site?'store':'second'","customer=i<3?(site?'store':'second'):'buyer'+i\n if(site)primary=customer;else alternate=customer").replace("report.stock=expected","primary='store';alternate='second'\nfor(let n=1;n<=10;n++)assert.deepEqual((await read(n===1?'store':n===2?'second':'buyer'+n)).orders.map(o=>o.id),[1000+n])\nreport.stock=expected")
p.write_text(s)
