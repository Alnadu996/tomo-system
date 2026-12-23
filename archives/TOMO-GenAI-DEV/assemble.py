from pathlib import Path
import json
w=json.load(open('TOMO-Demo.json'))
a,b,c,d=w['nodes']
w['id']='TomoGenBadrDev01'
w['name']='TOMO | Badr • Egyptian generative ordering • DEV'
a['name']='Manual test • no sending'
b['name']='WhatsApp • synthetic messages'
b['parameters']['jsCode']=b['parameters']['jsCode'].replace("'عايز كيلو طماطم، و4.25 كيلو خيار','للسلطة'","'يا تومو هاتلي كيلو طماطم ماسكة ومعاهم اربعة كيلو وربع خيار بلدي'")
c['name']='Egyptian intent and kitchen'
d['name']='Cart • cashier • stock • custody'
code=Path('generate.js').read_text()+Path('guard.mjs').read_text().replace('export function','function')+'\nconst model='+Path('weights.json').read_text()+"""
const {messages,kitchen}=$input.first().json;
const normalized=messages.map(m=>{
 if(!/كيلو/.test(m.text)||/^(مرتجع|موافق|العنوان|عنواني|شكر|الدفع|متابعة|اربط|الغاء) /.test(m.text))return m
 const command=generate(m.text,model)
 const verified=verifyPair(m.text,command)
 return {...m,command:verified?command:null,verified}
})
return [{json:{messages:normalized,kitchen}}]
"""
node=dict(id='tomo-gru',name='Generate Egyptian cart • GRU and pair check',type='n8n-nodes-base.code',typeVersion=2,position=[870,0],parameters=dict(mode='runOnceForAllItems',language='javaScript',jsCode=code))
d['position']=[1160,0]
d['parameters']['jsCode']=d['parameters']['jsCode'].replace('({text,intent},i)=>{',"""({text,intent,command,verified},i)=>{
 if(verified===false)return {text,verified,replies:['مش متأكد من الكمية. اكتبها بالجرام مع اسم الصنف.']}""").replace("messageId:'fixture-'+i,text}","messageId:'fixture-'+i,text:command||text}").replace('return {text,intent,replies:v.replies}',"return {text,intent,command,verified,replies:v.replies}")
nodes=w['nodes']=[a,b,c,node,d]
w['connections']={n['name']:{'main':[[dict(node=m['name'],type='main',index=0)]]} for n,m in zip(nodes,nodes[1:])}
Path('TOMO-Generative.json').write_text(json.dumps(w,ensure_ascii=False))
sdk="import { workflow,node,trigger } from '@n8n/workflow-sdk';\n"
for i,n in enumerate(nodes):
 sdk+='const n'+str(i)+' = '+('node' if i else 'trigger')+'('+json.dumps(dict(type=n['type'],version=n['typeVersion'],config=dict(name=n['name'],parameters=n['parameters'])),ensure_ascii=False)+');\n'
sdk+="export default workflow('"+w['id']+"', '"+w['name']+"').add(n0).to(n1).to(n2).to(n3).to(n4);"
Path('generative.ts').write_text(sdk)
