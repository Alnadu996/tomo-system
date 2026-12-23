import {verifyPair} from './guard.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const samples=[
['بص يا معلم هاتلي تلات كيلو بطاطس ومعاهم اربعة كيلو خيار لو سمحت','3000 جرام بطاطس، 4000 جرام خيار',true],
['يا تومو هاتلي كيلو طماطم ماسكة ومعاهم اربعة كيلو وربع خيار بلدي','1000 جرام طماطم جامدة، 4250 جرام خيار',true],
['ممكن تجيبلي اربعة كيلو خيار ومعاهم اتنين كيلو موز','4000 جرام خيار، 8000 جرام موز',false],
['عايز تلات كيلو موز و تلات كيلو خيار','3000 جرام موز، 3000 جرام خيار',true],
['ممكن كيلو ونص جزر','500 جرام جزر',false],
['شيل كيلو خيار','1000 جرام خيار',false],['موافق','1000 جرام خيار',false],['كيلو خيار و نص كيلو موز','500 جرام خيار، 1000 جرام موز',false],
['كيلو خيار و تفاح','1000 جرام خيار',false],['مش عايز كيلو خيار','1000 جرام خيار',false],['كيلو خيار','موافق L-1001 V1 بمبلغ 213.00',false]]
for(const [s,generated,want] of samples){
 assert.equal(verifyPair(s,generated),want)
 console.log(want?'ACCEPT':'BLOCK',s,generated)
}
const generate=new Function(readFileSync('generate.js','utf8')+';return generate')(),model=JSON.parse(readFileSync('weights.json'))
for(const s of ['عايز تلات كيلو موز و تلات كيلو خيار','لو سمحت هاتلي تلاتة كيلو بطاطس و اربعة كيلو خيار','ممكن كيلو ونص جزر','محتاج اتنين كيلو بطاطس و كيلو خيار','ياريت هاتلي كيلو برتقان و نص كيلو موز']){
 const gen=generate(s,model)
 assert(verifyPair(s,gen))
 console.log('GRU verified',s,gen)
}
