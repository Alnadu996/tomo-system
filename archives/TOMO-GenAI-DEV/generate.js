// Quantized GRU encoder-decoder. Output is a candidate cart command only.
function generate(text,model){
 const vocab=model.vocab,words=text.trim().replace(/[،,؟!.]/g,' ').replace(/\s+و(?=كيلو|تلات|[٠-٩])/g,' و ').split(/\s+/)
 if(words.length>22||words.some(t=>vocab.indexOf(t)<3))return ''
 const w={}
 for(const [k,t] of Object.entries(model)){
  if(!Array.isArray(t)||k==='vocab')continue
  w[k]=t[1].map(v=>v*t[0])
 }
 const linear=(x,W,b)=>b.map((n,i)=>{for(let j=0;j<x.length;j++)n+=W[i*x.length+j]*x[j];return n})
 const sig=x=>1/(1+Math.exp(-x))
 let h=Array(60).fill(0)
 function step(k,i){
  const f=(x,j)=>linear(x,w[k+'.weight_'+j+'_l0'],w[k+'.bias_'+j+'_l0'])
  const a=f(w['emb.weight'].slice(i*24,i*24+24),'ih'),b=f(h,'hh')
  h=h.map((s,j)=>{const z=sig(a[j+60]+b[j+60]);return s*z+(1-z)*Math.tanh(a[j+120]+b[j+120]*sig(a[j]+b[j]))})
 }
 for(let i=words.length;i<22;i++)step('enc',0)
 for(const word of words)step('enc',vocab.indexOf(word))
 let output=[],token=1
 for(let j=0;j<10;j++){
  step('dec',token)
  let logits=linear(h,w['out.weight'],w['out.bias'])
  token=logits.indexOf(Math.max(...logits))
  if(logits.reduce((n,v)=>n+Math.exp(v-logits[token]),0)>1.6)return ''
  if(token===2)return output.join(' ')
  output.push(vocab[token])
 }
 return ''
}
