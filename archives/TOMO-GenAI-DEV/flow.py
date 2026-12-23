import json
nodes=[]
def add(title,t,v,params):
 i=len(nodes)
 nodes.append(dict(id=f'tomo-step-{i}',name=title,type='n8n-nodes-base.'+t,typeVersion=v,position=[i*300,0],parameters=params))
add('Run private batch','manualTrigger',1,{})
for name,endpoint in [('Read verified inbox','pending'),('Egyptian Qwen • verify quantities','understand'),('Apply to cart and ledger','apply')]:
 url='http://127.0.0.1:18787/local/tomo/'+endpoint
 if endpoint!='pending':url='='+url+'?seq={{ $json.seq }}'
 add(name,'httpRequest',4.2,dict(method='POST',url=url,sendHeaders=True,headerParameters={'parameters':[dict(name='X-Tomo-Fixture',value='synthetic-only')]},options={'timeout':90000,'batching':{'batch':{'batchSize':1,'batchInterval':5}}}))
connections={n['name']:{'main':[[dict(node=m['name'],type='main',index=0)]]} for n,m in zip(nodes,nodes[1:])}
json.dump(dict(id='TomoBadrQwenDev1',name='TOMO | Egyptian WhatsApp • isolated queue',active=False,nodes=nodes,connections=connections,settings={'executionOrder':'v1','saveDataSuccessExecution':'none','saveDataErrorExecution':'none'}),open('TOMO-Qwen.json','w'),ensure_ascii=False,indent=2)
