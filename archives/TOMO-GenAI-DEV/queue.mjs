import {infer} from './infer.mjs'
import {DatabaseSync} from 'node:sqlite'
import {understand} from './conversation.mjs'
export function queue(path,hub){
 const db=new DatabaseSync(path)
 db.exec('CREATE TABLE IF NOT EXISTS wa_events(seq INTEGER PRIMARY KEY AUTOINCREMENT, mid TEXT UNIQUE NOT NULL, who TEXT, text TEXT, state TEXT DEFAULT "pending", label TEXT)'.replace('"pending"',"'pending'"))
 function accept(batch){
  db.exec('BEGIN IMMEDIATE')
  try{
   for(const [who,{messageId,text}] of batch){
    if(typeof messageId!=='string'||!messageId.trim()||messageId.length>200||typeof text!=='string'||!text.trim()||text.length>500)throw Error('invalid event')
    const row=db.prepare('SELECT * FROM wa_events WHERE mid=?').get(messageId)
    if(row&&(row.who!==who||row.text!==text))throw Error('event conflict')
    if(!row)db.prepare('INSERT INTO wa_events(mid,who,text) VALUES(?,?,?)').run(messageId,who,text)
   }
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 async function step(action,seq){
  if(action==='pending')return db.prepare("SELECT seq FROM wa_events WHERE state='pending' ORDER BY seq LIMIT 50").all()
  const event=db.prepare('SELECT * FROM wa_events WHERE seq=?').get(Number(seq))
  if(!event)throw Error('unknown event')
  if(event.state!=='pending')return {seq:event.seq,result:'already processed'}
  if(action==='understand'){
   if(event.label)return {seq:event.seq,intent:JSON.parse(event.label).intent}
   const proposal=await infer(event.text)
   const intent=proposal?'verified-or-clarify':understand(event.text)
   db.prepare('UPDATE wa_events SET label=? WHERE seq=?').run(JSON.stringify({intent,proposal}),event.seq)
   return {seq:event.seq,intent}
  }
  if(action!=='apply'||!event.label||event.seq!==(await step('pending'))[0]?.seq)throw Error('pending earlier message or missing inference')
  const {intent,proposal}=JSON.parse(event.label)
  const result=hub.run(event.who,{messageId:event.mid,text:event.text},true,intent,proposal)
  const state=result.rejected?'clarify':'handled'
  db.prepare('UPDATE wa_events SET state=? WHERE seq=?').run(state,event.seq)
  return {seq:event.seq,intent,result:state,replay:!!result.replay,outbound:'local_only'}
 }
 return {step,accept,close:()=>db.close()}
}
