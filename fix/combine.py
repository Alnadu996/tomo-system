import json
from pathlib import Path
j=json.load(open('TOMO-Rider.json')); local=json.load(open('TOMO-Rider-Local.json'))
nodes=j['nodes']; start=nodes[0]; demo=nodes[1:]
lock=dict(type='n8n-nodes-base.code',typeVersion=2,name='Mode • offline on shared host',parameters=dict(mode='runOnceForAllItems',language='javaScript',jsCode="// Safe rehearsal by default. Only the separate local harness uses the loopback adapter.\nreturn [{json:{mode:'offline'}}];"))
gate=dict(type='n8n-nodes-base.if',typeVersion=2.2,name='Isolated local bridge enabled?',parameters={'conditions':{'options':{'caseSensitive':True,'typeValidation':'strict','version':2,'leftValue':''},'conditions':[{'leftValue':'={{ $json.mode }}','rightValue':'isolated-local','operator':{'type':'string','operation':'equals'}}],'combinator':'and'}})
bridge=local['nodes'][1:];bridge[1]['name']='Validate rider • local queue'
allnodes=[start,lock,gate]+demo+bridge
def edge(n):return [{'node':n['name'],'type':'main','index':0}]
conn={}
for chain in [[start,lock,gate],demo,bridge]:
 for a,b in zip(chain,chain[1:]):conn[a['name']]={'main':[edge(b)]}
conn[gate['name']]={'main':[edge(bridge[0]),edge(demo[0])]}
sdk="import {workflow,node,trigger,expr,ifElse} from '@n8n/workflow-sdk';\n"
for i,n in enumerate(allnodes):
 n['id']='rider-'+str(i)
 n['position']=[(i if i<7 else i-4)*300,0 if i<3 else 150 if i<7 else -150]
 x=dict(version=n['typeVersion'],config=dict(name=n['name'],parameters=n['parameters']))
 if i!=2:x['type']=n['type']
 z=json.dumps(x,ensure_ascii=False).replace('"={{ $json.mode }}"',"expr('{{ $json.mode }}')").replace('"={{ JSON.stringify($json) }}"',"expr('{{ JSON.stringify($json) }}')")
 sdk+='const n'+str(i)+' = '+('trigger' if i==0 else 'ifElse' if i==2 else 'node')+'('+z+');\n'
sdk+="export default workflow('TomoRiderDEV001', 'TOMO | Rider Assistant • WhatsApp • DEV').add(n0).to(n1).to(n2.onTrue(n7.to(n8).to(n9)).onFalse(n3.to(n4).to(n5).to(n6)));"
Path('combined.ts').write_text(sdk)
j.update(nodes=allnodes,connections=conn,id='TomoRiderDEV001')
Path('TOMO-Rider-DEV.json').write_text(json.dumps(j,ensure_ascii=False,indent=2))
