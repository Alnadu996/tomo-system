(()=>{
const face=`<svg class="rabbit" aria-hidden="true" viewBox="0 0 260 260" fill="#fff4d9" stroke="#103f22" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
<g class="jump"><g class="breath">
<path d="M64 260Q56 183 107 164H150Q194 175 197 260" fill="#ffeac0"/>
<path d="M76 260L88 182L98 177L105 198H151L157 177L171 183L186 260" fill="#09714a"/>
<path d="M89 244Q128 237 174 244M95 209L97 223" stroke="#fdb62b" stroke-width="3" stroke-dasharray="4 5"/>
<circle cx="98" cy="199" r="6" fill="#ffbf2f" stroke-width="3"/><circle cx="161" cy="199" r="6" fill="#ffbf2f" stroke-width="3"/>
<g transform="translate(130 222) rotate(25)" stroke-width="2"><path fill="#ff7a1d" d="M-9-3Q0-10 9-3Q6 11 0 17Q-6 11-9-3"/><path d="M0-5Q-18-17-5-14Q-1-31 4-14Q18-18 0-5" fill="#9ad731"/></g>
<g class="head"><g class="earL"><path d="M91 112C51 77 33 11 63 8C95 3 113 69 115 110Z"/><path stroke="none" fill="#ff997e" d="M95 100Q50 32 67 23Q83 18 104 97Z"/></g>
<g class="earR"><path d="M148 99C150 54 172 0 199 8C230 18 204 81 175 109Z"/><path fill="#ff997e" stroke="none" d="M158 98Q181 12 197 24Q211 35 170 99Z"/></g>
<path d="M107 86Q119 80 134 83Q126 74 129 71Q138 70 144 82Q149 69 155 74L153 84C184 88 213 114 210 143C208 178 169 191 129 191C75 191 49 172 50 143C50 112 76 90 107 86Z"/>
<path stroke="none" fill="#ffe5b6" d="M54 151Q106 210 206 151Q200 187 127 188Q68 187 54 151"/>
<g fill="#ff9678" stroke="none"><ellipse cx="79" cy="152" rx="17" ry="12"/><ellipse cx="181" cy="152" rx="17" ry="12"/></g>
<path stroke="#ec6844" stroke-width="2" d="M71 155l4-7m2 9 5-10m2 9 4-7m85 6 4-7m2 9 5-10m2 9 4-7"/>
<g class="look"><g class="blink" stroke="none" fill="#103f22"><ellipse cx="96" cy="133" rx="8" ry="11"/><ellipse cx="164" cy="133" rx="8" ry="11"/><g fill="white"><circle cx="99" cy="129" r="3"/><circle cx="167" cy="129" r="3"/></g></g></g>
<path class="joy" d="M86 137q9-17 19 0m48 0q10-17 20 0" fill="none"/>
<path fill="#ed734d" stroke="none" d="M121 143Q130 137 139 143Q130 157 121 143"/>
<path class="smile" d="M114 154Q129 175 146 154" fill="none"/>
<g class="mouth" stroke-width="3"><path d="M113 153Q131 160 147 153Q143 174 130 174Q117 174 113 153" fill="#62241b"/><path fill="#ff9488" stroke="none" d="M121 166Q131 160 139 166Q131 179 121 166"/></g>
<path stroke-width="3" d="M61 148l-25-7m24 15-23 3m161-11 25-7m-24 15 23 3"/>
</g>
<g class="armL"><path d="M84 189Q61 191 53 177C55 159 43 148 38 155C33 136 18 139 19 153Q3 145 7 166Q10 191 33 199Q76 249 88 214" /><path fill="#ffab8f" stroke="none" d="M17 174Q22 159 36 166Q51 180 34 186Q18 188 17 174"/></g>
<g class="armR"><path d="M175 190Q202 189 212 162Q247 146 243 185Q225 217 188 220Q174 220 175 190"/>
<g class="fruit"><path fill="#f64722" d="M221 133C178 113 180 179 221 179C263 178 266 114 221 133Z"/><path fill="#56a731" stroke-width="3" d="M220 135L197 130L214 128L205 116L221 124L230 112L228 126L245 124L233 133L244 141Z"/><path stroke="#ffdf9d" stroke-width="5" d="M199 149q2-7 7-7"/></g>
<path d="M208 185Q198 160 213 164Q231 169 241 155Q259 153 247 181Q241 194 221 196"/><path d="M220 174l-4-8m16 7-3-9" stroke-width="3"/>
</g>
</g></g></svg>`;
const hero=document.querySelector('.hero'),foot=document.querySelector('footer');
hero.insertAdjacentHTML('afterbegin','<button class="stage actor" aria-label="تومو يقترح أكلة" onclick="choose((dish+1)%3)">'+face+'</button>');
foot.insertAdjacentHTML('afterbegin','<button class="pal actor" aria-label="اقتراح من تومو" onclick="choose((dish+1)%3)">'+face+'</button>');
document.querySelector('dialog .top').insertAdjacentHTML('afterend','<section id="guide"><div class="actor">'+face+'</div><div id="words" role="status"></div></section>');
const guide=$('guide'),words=$('words');
let stop,speech,home;
const pose=(action,text='')=>{
 clearTimeout(stop);clearTimeout(speech);
 document.body.dataset.pose='';void hero.offsetWidth;
 document.body.dataset.pose=action;
 if(text)words.textContent=text;
 stop=setTimeout(()=>document.body.dataset.pose='',2000);
}
const watch=new IntersectionObserver(([entry])=>foot.classList.toggle('smallfriend',!entry.isIntersecting),{threshold:.28});watch.observe(hero);
const greet=['يا أهلاً! نبدأ بأكلة ولا بشروة البيت؟','في البيت خضار؟ علّم عليه وأنا أكمّل الناقص.'];
function hello(){
 clearTimeout(home);pose('wave');
 const title=document.querySelector('.copy b');title.textContent='يا أهلاً! أنا تومو';
 home=setTimeout(()=>title.textContent='أهلاً يا أهل بدر!',3400)
}
hello();
sheet.addEventListener('close',()=>{guide.className='';pose('nod')});
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const r=document.documentElement.style;r.setProperty('--tx',(e.clientX/innerWidth-.5)*9+'px');r.setProperty('--ty',(e.clientY/innerHeight-.5)*7+'px')
},{passive:true});
const originalShow=show;
show=(h,html)=>{
 const prev=$('heading').textContent,old=sheet.scrollTop,same=sheet.open&&prev===h;
 originalShow(h,html);guide.className='';
 if(h==='بالهنا والشفا!'){
  guide.className='yay';pose('cheer','تسلم إيدك! طلبك اتأكد وهنبدأ نجهّزه.');
  const colors=['#dc4725','#109457','#ffc528','#ed815b'];
  for(let i=0;i<18;i++){let bit=document.createElement('i');bit.className='confetti';bit.style.cssText='--x:'+((i%2?-1:1)*(40+Math.random()*110))+'px;--y:'+(-40-Math.random()*70)+'px;background:'+colors[i%4]+';animation-delay:'+Math.random()*.4+'s';guide.append(bit);setTimeout(()=>bit.remove(),2200)}
 }else if(h==='راجع طلبك'){
  pose('nod','بصّ على الوزن والإجمالي قبل ما تأكّد.');
  $('pay').onchange=e=>pose('nod',e.target.value==='cod'?'هتدفع كاش وقت الاستلام.':'الكاشير هيراجع التحويل بنفسه. مفيش دفع حقيقي هنا.');
 }else if(h==='تاكل إيه النهارده؟'){
  pose(plan.length?'think':'cheer',!plan.length?'الخضار كله عندك! مش محتاج تزود حاجة.':same?'حسبتها لـ '+people+' أفراد. الناقص بس هو اللي هيتضاف.':greet[1]);
 }else if(!sum())pose('wave','أنا معاك، نختار حاجة للغدا؟');
 else if(sum()<20000)pose('nod','فاضل '+fmt(20000-sum())+' على الحد الأدنى. تحب نكمّل الشروة؟');
 else pose('cheer','كده وصلنا للحد الأدنى. نراجع الشروة؟');
 if(same)sheet.scrollTop=old;
};
const change=adjust;
adjust=(k,d,exact)=>{const old=bag[k]||0,before=sum();change(k,d,exact);if(!sheet.open&&old!==bag[k])pose(sum()>=20000&&before<20000?'cheer':old<bag[k]?'wave':'nod')};
const add=addPlan;addPlan=()=>{const old=sum();add();if(sum()>old)pose('cheer','ضفت الناقص بس بـ '+fmt(sum()-old)+(sum()<20000?'، فاضل '+fmt(20000-sum())+' للحد الأدنى.':'، نراجع الشروة؟'))};
$('find').addEventListener('input',()=>pose('think'));
$('cats').addEventListener('click',()=>pose('nod'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!sheet.open)pose('wave')});
window.tomoActor={face,pose};
})();
