import json,re
from pathlib import Path
def read(name):
 return re.sub('^import .*','',Path('src/'+name).read_text(),flags=re.M).replace('export const','const').replace('export function','function')
def node(title,code):
 return ('code',2,title,dict(mode='runOnceForAllItems',language='javaScript',jsCode=code))
def http(title,path):
 return ('httpRequest',4.2,title,dict(method='POST',url='http://127.0.0.1:18789/'+path,sendHeaders=True,headerParameters={'parameters':[dict(name='X-Tomo-Sandbox',value='fixtures-only')]},options={'timeout':10000,'batching':{'batch':{'batchSize':1,'batchInterval':20}}},**(dict(sendBody=True,contentType='json',specifyBody='json',jsonBody='={{ JSON.stringify($json) }}') if path=='apply' else {})))
def build(name,id,title,steps):
 nodes=[]
 for i,(typ,v,label,p) in enumerate([('manualTrigger',1,'Manual • DEV only',{})]+steps):
  nodes.append(dict(id='rider-'+str(i),name=label,type='n8n-nodes-base.'+typ,typeVersion=v,position=[i*290,0],parameters=p))
 connections={n['name']:{'main':[[dict(node=m['name'],type='main',index=0)]]} for n,m in zip(nodes,nodes[1:])}
 Path(name+'.json').write_text(json.dumps(dict(id=id,name=title,nodes=nodes,connections=connections,active=False,settings={'executionOrder':'v1'}),ensure_ascii=False,indent=2))
 code="import {workflow,node,trigger,expr} from '@n8n/workflow-sdk';\n"
 for i,n in enumerate(nodes):
  code+='const n'+str(i)+' = '+('node' if i else 'trigger')+'('+json.dumps(dict(type=n['type'],version=n['typeVersion'],config=dict(name=n['name'],parameters=n['parameters'])),ensure_ascii=False)+');\n'
 code+="export default workflow('"+id+"','"+title+"').add(n0)"+''.join('.to(n'+str(i)+')' for i in range(1,len(nodes)))+';'
 Path(name+'.ts').write_text(code)
parser=node('Rider identity and Egyptian commands',read('commands.js')+'\n'+read('parse-node.js'))
hub=read('hub.mjs')
hub=hub[:hub.index('  function incoming(')]+hub[hub.index('  if(input){if(wa&&role'):]
hub=hub.replace('else if(wa)incoming(input);','else if(wa)throw Error("rider only");')
code="const randomBytes=()=> 'testdraft1'\n"+'\n'.join([read('engine.mjs'),read('commands.js'),read('rider.js'),hub,read('rehearsal.js')])
test="""const x=$input.first().json
const end=x.history.at(-1)
if(end.custody!==0||end.due!==0||end.drawer!==x.total||x.entries.join(',')!=='invoice,cash,deposit'||!end.paid||x.history.find(t=>t.event==='وردت الفلوس')?.custody!==x.total)throw Error('Review settlement')
return [{json:{...x,verified:true}}]"""
build('TOMO-Rider','TomoRiderDemo001','TOMO | Rider Assistant • WhatsApp • DEV',[node('Synthetic Tomo WhatsApp messages',read('fixture.js')),parser,node('Tomo orders and cashier • isolated rehearsal',code),node('Reconcile dashboard and custody',test)])
build('TOMO-Rider-Local','TomoRiderLocal01','TOMO | Rider • isolated POS bridge',[http('Read signed Tomo inbox','pending'),parser,http('Apply to isolated POS and dashboard','apply')])
