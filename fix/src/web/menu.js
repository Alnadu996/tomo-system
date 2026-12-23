function classifyEgyptian(text){
 const [labels,bias,weights]=intentModel,counts=new Map()
 for(const word of text.split(/[^ء-ي]+/).filter(Boolean)){
  const w=' '+word+' '
  for(let n=2;n<=4;n++)for(let j=0;j+n<=w.length;j++){
   const k=w.slice(j,j+n)
   if(weights[k])counts.set(k,(counts.get(k)||0)+1)
  }
 }
 let z=0,score=bias.map(()=>0)
 for(const [key,num] of counts){
  const v=weights[key],x=(1+Math.log(num))*v[0];z+=x*x
  score.forEach((_,i)=>score[i]+=v[i+1]*x)
 }
 const pred=score.map((s,i)=>[labels[i],bias[i]+s/Math.sqrt(z||1)]).sort((a,b)=>b[1]-a[1])
 return z&&pred[0][1]>1.1&&pred[0][1]-pred[1][1]>.38?pred[0][0]:''
}
const kitchen=recipes.concat([
 ['شوربة خضار',{potato:.12,carrot:.09,zucchini:.1,onion:.03},'مرقة، فلفل وملح','قطّع الخضار مكعبات صغيرة. شوّح البصل، زوّد المرقة والخضار وسيبه يستوي.','soup'],
 ['شوربة جزر بالبرتقال',{carrot:.2,orange:.12,onion:.025},'مرقة وزيت','سوّي الجزر والبصل في المرقة واضربهم، وبعدها زوّد عصير البرتقال.','soup'],
 ['سلطة خيار بالجزر',{cucumber:.16,carrot:.08},'ليمون ونعناع','ابشر الجزر وقطّع الخيار وقلّبهم مع الليمون والنعناع.','light'],
 ['سلطة فواكه',{banana:.16,orange:.2},'رشة قرفة حسب الرغبة','قطّع البرتقال والموز وقلّبهم مع شوية عصير من البرتقال.','fruit'],
 ['جزر بالبرتقال',{carrot:.12,orange:.25},'مياه باردة','ابشر الجزر واضربه مع عصير البرتقال وشوية مياه.','fruit'],
 ['بطاطس مهروسة',{potato:.3},'زيت وكمون وملح','اسلق البطاطس لحد ما تطرى واهرسها بالتوابل والزيت.','hot'],
 ['عجة كوسة',{zucchini:.2,onion:.04,carrot:.05},'بيض ودقيق وتوابل','ابشر الخضار وصفّيه، اخلطه بالبيض والدقيق وسوّيه في طاسة لحد ما يستوي بالكامل.','hot'],
 ['خضار مشوي',{zucchini:.15,carrot:.1,potato:.15,onion:.05},'زيت وزعتر','قطّع الخضار بحجم واحد، تبّله وافرده في صينية وحمّره في الفرن.','hot'],
 ['شكشوكة',{tomato:.25,onion:.05},'بيض وزيت وكمون','شوّح البصل وسبّك الطماطم، ضيف البيض وغطّي الطاسة لحد ما يستوي بالكامل.','hot'],
 ['شوربة بطاطس',{potato:.25,onion:.03},'مرقة وفلفل','شوّح البصل وضيف البطاطس والمرقة. لما تطرى، اهرسها وقدّمها.','soup'],
 ['سلطة برتقال بالجزر',{orange:.17,carrot:.1,cucumber:.08},'نعناع','قطّع البرتقال والخيار وابشر الجزر واخلطهم بالنعناع.','light'],
 ['موز بالبرتقال',{orange:.22,banana:.12},'تلج اختياري','اعصر البرتقال واضربه بالموز وقدّمه بارد.','fruit']
].map(([name,items,pantry,step,kind])=>({name,items,pantry:[pantry],steps:[step],kind})))
