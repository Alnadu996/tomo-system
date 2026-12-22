import {verifyPair} from './guard.mjs'
let waiting=Promise.resolve()
export function infer(text){
 if(!/كيلو/.test(text)||/^(العنوان|عنواني|مرتجع|موافق|الغاء|زود|ضيف|شيل|اربط|متابعة|الدفع|شكر) /.test(text))return Promise.resolve(null)
 const task=waiting.then(async()=>{
  let candidate=''
  try{candidate=await (await import('./qwen.mjs')).interpret(text)}catch{console.log('model unavailable')}
  const accepted=verifyPair(text,candidate)
  console.log('LLM',JSON.stringify({text,candidate,accepted}))
  return accepted?candidate:'[طلب محتاج توضيح]'
 })
 waiting=task.catch(()=>{})
 return task
}
