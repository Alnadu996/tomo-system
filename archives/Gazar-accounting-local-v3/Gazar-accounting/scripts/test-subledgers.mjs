import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({check:(ok,msg,status)=>{if(!ok)throw Error(msg);},Date});
vm.runInContext(readFileSync('server/ledger.mjs','utf8'),context);
const st={orders:[],products:[{id:'potato'}]};let seq=0;
function atomic(fn){const copy=structuredClone(st);fn(copy);Object.assign(st,copy);}
function doc(kind,args){atomic(d=>context.ledgerAction(d,'cashier',{kind,eventId:'E'+(++seq),...args}));}
function collect(order,courier){atomic(d=>context.automaticPost(d,{id:order,op:'cash',received:30000,verified:true,proof:'PROOF-'+order,courier,eventId:'C'+order},'cashier'));}
function bal(k){return context.ledgerBalance(st.finance.journal,k);}
doc('purchase',{ref:'LOT1',item:'potato',quantity:20000,amount:40000,supplier:'S1'});
for(const [id,r] of [['ORDER1','R1'],['ORDER2','R2']]){
 const o={id,state:'تم التسليم',final:300,delivery:30,collected:true,lines:[{id:'potato',qty:10}]};st.orders.push(o);context.automaticPost(st,{id,op:'advance',eventId:id},'cashier');
 collect(id,r);doc('cost',{id,ref:'COST'+id,pack:1000,rider:3500,courier:r,supplier:'S2'});
}
doc('reverse',{ref:'REVERSE2',original:'COSTORDER2'});assert.equal(st.finance.lots[0].remaining,10000);assert.equal(st.finance.lots[0].value,20000);assert.equal(bal('cogs'),20000);
assert.throws(()=>doc('reverse',{ref:'REVERSE3',original:'COSTORDER2'}));
doc('cost',{id:'ORDER2',ref:'CORRECT2',pack:900,rider:3500,courier:'R2',supplier:'S2'});assert.equal(bal('cogs'),40000);
assert.throws(()=>doc('remit',{id:'ORDER1',ref:'BADRID',courier:'R2',amount:26500,retained:3500}));
assert.throws(()=>doc('settleSupplier',{ref:'BADCASH',original:'LOT1',supplier:'S1',amount:100,account:'till'}));
doc('remit',{id:'ORDER1',ref:'REM1',courier:'R1',amount:26500,retained:3500});assert.equal(bal('courierCash'),30000);
assert.throws(()=>doc('settleSupplier',{ref:'BADBANK',original:'LOT1',supplier:'S1',amount:100,account:'bank'}));
assert.throws(()=>doc('settleSupplier',{ref:'BADSUP',original:'LOT1',supplier:'S2',amount:100,account:'till'}));
doc('settleSupplier',{ref:'SET1',original:'LOT1',supplier:'S1',amount:10000,account:'till'});assert.equal(bal('till'),16500);
assert.throws(()=>doc('settleSupplier',{ref:'SET1',original:'LOT1',supplier:'S1',amount:10000,account:'till'}));assert.equal(bal('till'),16500);
doc('remit',{id:'ORDER2',ref:'REM2',courier:'R2',amount:30000,retained:0});assert.equal(bal('till'),46500);
assert.throws(()=>doc('settleSupplier',{ref:'OVER',original:'LOT1',supplier:'S1',amount:30001,account:'till'}));
doc('settleSupplier',{ref:'SET2',original:'LOT1',supplier:'S1',amount:30000,account:'till'});assert.equal(bal('cogs'),40000);
assert.throws(()=>doc('reverse',{ref:'INVALID',original:'CORRECT2'}));
doc('reverse',{ref:'UNDOSET',original:'SET2'});assert.equal(bal('till'),46500);
delete st.finance.journal.find(e=>e.ref==='doc:LOT1').details.supplier;
doc('settleSupplier',{ref:'LEGACY',original:'LOT1',supplier:'مورد قديم غير معيّن',amount:100,account:'till'});
doc('payRider',{id:'ORDER2',ref:'PAYR2',courier:'R2',amount:3500,account:'till'});assert.equal(bal('riderDue'),0);
assert.throws(()=>doc('payRider',{id:'ORDER2',ref:'AGAIN',courier:'R2',amount:1,account:'till'}));
delete st.finance.journal.find(e=>e.ref==='cash:ORDER1').details.courier;
assert.throws(()=>doc('remit',{id:'ORDER1',ref:'MIG',courier:'invented',amount:1,retained:0}));
console.log('PASS two couriers, partial and gross remittance, independent sources, partial invoice settlements, overpayment, reversals, legacy supplier and original purchase cost');
