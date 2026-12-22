const fs=require('node:fs');
const base='n8n-nodes-base.';
const node=(id,name,type,typeVersion,pos,parameters)=>({id,name,type:base+type,typeVersion,position:pos,parameters});
const http=(id,name,url,pos,body)=>node(id,name,'httpRequest',4.2,pos,{method:'POST',url:'http://127.0.0.1:8787/api/relay/'+url,authentication:'none',sendHeaders:true,headerParameters:{parameters:[{name:'Authorization',value:"={{ 'Bearer ' + $env.LIBA_RELAY_TOKEN }}"}]},sendBody:true,specifyBody:'json',jsonBody:body,options:{timeout:10000}});
const graph=(manual)=>{
const trigger=manual?node('tomo-10','Manual local fixture','manualTrigger',1,[0,0],{}):{...node('tomo-00','Synthetic Webhook','webhook',2,[0,0],{httpMethod:'POST',path:'tomo-fixture-only',responseMode:'responseNode',options:{}}),webhookId:'39151d19-c503-47e4-a15c-22f342ae3015'};
const a=http('tomo-01','Persist inbox','accept',[220,0],manual?'={{ JSON.parse($env.LIBA_FIXTURE_JSON) }}':'={{ $json.body }}');
const respond=node('tomo-02','Acknowledge after commit','respondToWebhook',1.4,[440,0],{respondWith:'json',responseBody:"={{ {code:$json.code,id:$json.id ?? null} }}",options:{responseCode:'={{ Number($json.http) }}'}});
const gate=node('tomo-03','Only accepted fixture','code',2,[660,0],{jsCode:"const a=$('Persist inbox').first().json;return a.http===200?[{json:{id:a.id}}]:[];"});
const w=http('tomo-04','Apply rules and mock outbox','work',[880,0],'={{ {id:$json.id} }}');
const nodes=[trigger,a,...(manual?[]:[respond]),gate,w];
const connections=Object.fromEntries(nodes.slice(0,-1).map((n,i)=>[n.name,{main:[[{node:nodes[i+1].name,type:'main',index:0}]]}]));
return {id:manual?'TomoManualTest01':'TomoLocalDraft01',name:manual?'TOMO | offline manual acceptance':'TOMO | local synthetic WhatsApp draft',active:false,nodes,connections,settings:{executionOrder:'v1',saveDataSuccessExecution:'none',saveDataErrorExecution:'none',saveManualExecutions:false},pinData:{}};
};
for (const [name,manual] of [['workflow.json',false],['workflow.manual.json',true]])fs.writeFileSync(name,JSON.stringify(graph(manual),null,2)+'\n');
