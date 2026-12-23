const row={rev:1,payload:JSON.stringify({...transact(),drafts:[],inbox:[],outbox:[],audit:[]})}
function call(actor,m,wa=false){
 const v=run(row,actor,m,wa)
 if(v.next){row.payload=v.next;row.rev=v.rev}
 return v
}
const items={'tomato-firm':1000,cucumber:4250}
const draft={key:'TOMO-R-1',addr:{name:'بيت تجريبي',text:'مدينة بدر • عنوان وهمي'},items,method:'cod',gratuity:500}
const price=call('home',{...draft,action:'draft'}).draft.payload.price
const id=call('home',{...draft,action:'place',price}).data.orders[0].id
const step=(actor,action,p={})=>call(actor,{id,action,...p})
step('prep','begin')
step('prep','weigh',{items})
step('prep','dispatch',{rider:'أحمد',pack:500,freight:2000,overhead:300})
const history=[]
const record=(event,reply)=>{
 const cashier=call('cash').data,admin=call('manager').data,o=admin.orders[0]
 const sum=k=>admin.finance.journal.flatMap(j=>j.lines).reduce((n,[account,amount])=>n+(account===k?amount:0),0)
 if(sum('courierCash')!==cashier.custody)throw Error('Custody mismatch')
 history.push({event,reply,status:o.status,paid:o.paid,custody:cashier.custody/100,drawer:sum('drawer')/100,due:sum('due')/100,tip:-sum('tipsDue')/100})
}
record('التجهيز','الطلب جاهز لأحمد، بانتظار الاستلام')
for(const {json:e} of $input.all()){
 const r=call(e.actor,{text:e.text,messageId:e.messageId},true).rider
 if(r.action!==e.cmd.action)throw Error('Command mismatch')
 record(e.text,r.reply)
 // Only this isolated fixture models independent cashier button clicks.
 if(r.action==='claim'&&r.code==='ok'&&!r.replayed){
  const claim=call('cash').data.orders[0].ops.claim
  step('cash','collect',{ref:claim,amount:price.total})
  record('الكاشير التجريبي','اعتمد إقرار التحصيل')
 }
 if(r.action==='handover'&&r.code==='ok'&&!r.replayed){
  step('cash','settle',{ref:'TEST-DEPOSIT-01',amount:price.total})
  record('الكاشير التجريبي','استلم المبلغ واعتمد التوريد')
 }
}
const admin=call('manager').data
return [{json:{id,mode:'synthetic only',total:price.total/100,history,inventory:admin.stock.cucumber,entries:admin.finance.journal.filter(j=>j.order===id).map(j=>j.kind)}}]
