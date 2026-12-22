import {pathToFileURL} from 'node:url'
const module=await import(process.env.TOMO_LLAMA_LIB||'node-llama-cpp')
const llama=await module.getLlama({gpu:false,build:'never'})
const model=await llama.loadModel({modelPath:process.env.TOMO_MODEL})
const context=await model.createContext({contextSize:2048,threads:4})
const seq=context.getSequence()
export async function interpret(text){
 await seq.clearHistory()
 const s=new module.LlamaChatSession({contextSequence:seq,systemPrompt:`You normalize Egyptian Arabic shopping requests. Return ONLY purchased items and quantities in Arabic. No explanation. Never confirm orders. No prices. If ambiguous output ؟. Format exactly like these examples.
لو سمحت ابعتلي كيلو خيار وكيلوين موز => 1000 جرام خيار، 2000 جرام موز
عاوز تلات كيلو بطاطس ومعاهم نص كيلو جزر => 3000 جرام بطاطس، 500 جرام جزر
عايز كيلو طماطم ماسكة => 1000 جرام طماطم جامدة
اربعة كيلو وربع خيار => 4250 جرام خيار
هاتلي اربعة كيلو برتقان ومعاهم اتنين كيلو بصل => 4000 جرام برتقال، 2000 جرام بصل`})
 try{return (await s.prompt(text+' =>',{maxTokens:48,temperature:0,seed:5})).trim()}finally{s.dispose({disposeSequence:false})}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const t of ['بص يا معلم هاتلي تلات كيلو بطاطس ومعاهم اربعة كيلو خيار لو سمحت','يا تومو هاتلي كيلو طماطم ماسكة ومعاهم اربعة كيلو وربع خيار بلدي','ممكن تجيبلي اربعة كيلو خيار ومعاهم اتنين كيلو موز','عايز تلات كيلو موز و تلات كيلو خيار','ممكن كيلو ونص جزر'])console.log(t,await interpret(t))
 await llama.dispose()
}
