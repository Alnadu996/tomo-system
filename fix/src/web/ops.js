function reviewWeight(o){
 const q=o.ops?.pending
 if(!q)return ''
 return '<section class="box work"><h3>راجع الوزن قبل ما نخرج</h3>'+Object.entries(q.items).filter(([k,g])=>o.items[k]!==g).map(([k,g])=>'<p>'+by(k).name+' من '+wt(o.items[k])+' إلى '+wt(g)+'</p>').join('')+'الإجمالي السابق '+fmt(o.price.total)+invoice(q.price)+[true,false].map(b=>action(b?'موافق على الوزن والإجمالي الجديد':'رجّع للتجهيز','writeDemo({action:\'review\',id:'+o.id+',version:'+o.ops.version+',accept:'+b+'})',b?'main':'alt')).join('')+'</section>'
}
