// Offline WhatsApp-shaped fixtures only. Never expose as an HTTP handler.
const senders=new Map(['store','second','buyer3','buyer4','buyer5','buyer6','buyer7','buyer8','buyer9','buyer10','rider','rider-2'].map(k=>['TEST-'+k,k]))
export function receive(envelope,api){
 const changes=envelope?.entry?.[0]?.changes,v=changes?.[0]?.value,m=v?.messages?.[0]
 if(envelope?.object!=='whatsapp_business_account'||envelope.entry.length!==1||changes?.length!==1||changes[0].field!=='messages'||v?.metadata?.phone_number_id!=='TOMO-TEST'||v.messages?.length!==1||!senders.has(m?.from)||m.type!=='text'||!m.id||!m.text?.body)throw Error('Unsupported test envelope')
 return api(senders.get(m.from),{messageId:m.id,text:m.text.body},true)
}
export function fixture(text,account,messageId){
 return {object:'whatsapp_business_account',entry:[{changes:[{field:'messages',value:{metadata:{phone_number_id:'TOMO-TEST'},messages:[{type:'text',from:'TEST-'+account,id:messageId,text:{body:text}}]}}]}]}
}
