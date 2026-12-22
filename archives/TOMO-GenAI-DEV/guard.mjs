// Independent whitelist. Match pairs in order, refuse missing or extra tokens.
export function verifyPair(text,candidate){
 const clean=t=>t.replace(/[،,؟!.]/g,' ').replace(/\s+و(?=كيلو|تلات|[٠-٩])/g,' و ').trim().split(/\s+/)
 const weights={'اربعة كيلو وربع':4250,'٤ كيلو وربع':4250,'كيلو ونص':1500,'نص كيلو':500,'نصف كيلو':500,'كيلو واحد':1000,'كيلوين':2000,'اتنين كيلو':2000,'٢ كيلو':2000,'٣ كيلو':3000,'تلات كيلو':3000,'تلاتة كيلو':3000,'اربعة كيلو':4000,'٤ كيلو':4000,'كيلو':1000}
 const products={'طماطم ماسكة':'طماطم جامدة','طماطم للسلطة':'طماطم جامدة','طماطم جامدة':'طماطم جامدة','طماطم طرية':'طماطم طرية','طماطم للتسبيكة':'طماطم طرية','خيار بلدي':'خيار','بصل احمر':'بصل','بطاطس تحمير':'بطاطس','برتقان':'برتقال'}
 for(const p of ['موز','بصل','برتقال','بطاطس','جزر','كوسة','خيار'])products[p]=p
 const filler=new Set('بص يا معلم تومو ممكن تجيبلي عايز عايزة هاتلي محتاج لو سمحت معلش ياريت كمان ومعاهم و حطلي عندك بقى بعد اذنك من فضلك عاوز بس هات لنا انا احنا للبيت عاوزين'.split(' '))
 const src=clean(text),seen=[]
 function read(dict){
  for(const key of Object.keys(dict)){
   let words=key.split(' ')
   if(words.every((w,i)=>src[i]===w)){src.splice(0,words.length);return dict[key]}
  }
 }
 while(src.length){
  if(filler.has(src[0])){src.shift();continue}
  const w=read(weights),p=read(products)
  if(!w||!p)return false
  seen.push(w+' جرام '+p)
 }
 return !!seen.length&&typeof candidate==='string'&&candidate.split(/\s*[،,]\s*/).join('|')===seen.join('|')
}
