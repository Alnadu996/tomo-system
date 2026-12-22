// Exercise shipped screen handlers using an isolated DOM harness for each HTTP session.
// Browser layout and native print dialogs require a browser separately.
import vm from 'node:vm';
import assert from 'node:assert/strict';
export async function uiCheck(base,sessions){
 const src=await (await fetch(base+'/app.js')).text();
 function client(cookie){
  const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',events:{},addEventListener(k,fn){this.events[k]=fn;},insertAdjacentHTML(_,html){this.innerHTML+=html;},scrollIntoView(){}});return nodes.get(id);};
  const location={value:'',get hash(){return this.value;},set hash(v){this.value=v.startsWith('#')?v:'#'+v;}},root=get('#app'),document={getElementById:id=>get('#'+id),querySelector:get};
  const context=vm.createContext({document,location,window:{addEventListener(){},print(){get('#paper').printed=true;}},crypto,Intl,Date,setTimeout,clearTimeout,setInterval(){},confirm:()=>true,FormData:class{constructor(f){this.values=f.values;}[Symbol.iterator](){return Object.entries(this.values)[Symbol.iterator]();}getAll(k){return [].concat(this.values[k]||[]);}},fetch:(url,init={})=>fetch(base+url,{...init,headers:{...init.headers,cookie,origin:base}})});
  const feedback={frames:[],sounds:[],trays:[],reduced:false,clock:0,responseMode:'normal'};
  context.window.matchMedia=()=>({matches:feedback.reduced});
  context.window.requestAnimationFrame=fn=>feedback.frames.push(fn);
  document.createElement=()=>({style:{},children:[],setAttribute(){},append(node){this.children.push(node);},remove(){}});
  get('#saved-order').querySelector=()=>({prepend:el=>feedback.trays.push(el)});
  context.window.AudioContext=class{state='running';currentTime=0;resume(){return Promise.resolve();}close(){return Promise.resolve();}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},start(){feedback.sounds.push(feedback.clock);},stop(){}};}};
  const upstream=context.fetch;context.fetch=async(url,init)=>{
   if(init?.body&&JSON.parse(init.body).op==='confirm'&&feedback.responseMode!=='normal'){
    if(feedback.responseMode==='failure')return new Response(JSON.stringify({error:'رفض التأكيد'}),{status:409});
    if(feedback.responseMode==='lost'){feedback.responseMode='normal';await upstream(url,init);throw vm.runInContext('new TypeError()',context);}
   }
   return upstream(url,init);
  };
  vm.runInContext(src,context);
  return {feedback,get saved(){return get('#saved-order').innerHTML;},sound(enabled){root.events.change({target:{checked:enabled,dataset:{orderSound:''}}});},animate(){for(let ms=0;ms<=800;ms+=10){feedback.clock=ms;const frames=feedback.frames.splice(0);frames.forEach(fn=>fn(ms));}},get html(){return root.innerHTML;},async ready(){await vm.runInContext('refresh(true)',context);},route(hash){location.hash='#'+hash;vm.runInContext('render()',context);},
   async click(data){const key=Object.keys(data)[0].replace(/[A-Z]/g,x=>'-'+x.toLowerCase());assert.ok(root.innerHTML.includes('data-'+key),'missing button '+key);await root.events.click({target:{closest:()=>({dataset:data})}});},
   async submit(id,values){assert.ok(root.innerHTML.includes('id="'+id+'"'));await root.events.submit({preventDefault(){},target:{id,values,dataset:{}}});},
   async update(){await vm.runInContext('refresh(true)',context);},get printed(){return get('#paper').printed;}};
 }
 const web=client(sessions.web),wa=client(sessions.wa),cash=client(sessions.staff);await Promise.all([web.ready(),wa.ready(),cash.ready()]);
 web.route('shop');await web.click({add:'carrot'});web.route('checkout');assert.match(web.html,/مراجعة الطلب/);await web.click({confirm:''});
 const id=web.html.match(/طلب <bdi>(GZ-[A-Z0-9-]+)<\/bdi>/)[1];await cash.update();cash.route('admin');assert.ok(cash.html.includes(id));await cash.click({advance:id});
 wa.route('chat');await wa.click({waStatus:''});assert.ok(wa.html.includes(id)&&wa.html.includes('مؤكد'));
 await wa.submit('chat',{message:'١ كيلو خيار'});assert.match(wa.html,/مراجعة الطلب/);await wa.click({confirm:''});const waID=wa.html.match(/طلب <bdi>(GZ-[A-Z0-9-]+)<\/bdi>/)[1];assert.notEqual(id,waID);await web.update();web.route('track');assert.ok(web.html.includes(waID));
 await cash.update();cash.route('admin');await cash.click({print:id});cash.route('invoice');assert.ok(cash.html.includes(id)&&cash.html.includes('رسوم التوصيل'));await cash.click({printNow:''});assert.equal(cash.printed,true);
 await wa.update();wa.route('cook');assert.match(wa.html,/صينية بطاطس/);assert.match(wa.html,/سلطة بلدي/);
 await wa.submit('recipe',{servings:'4',pantry:['onion','فراخ']});assert.match(wa.html,/مراجعة الطلب/);assert.match(wa.html,/بطاطس/);assert.match(wa.html,/مكونات غير متاحة/);
 assert.ok(!wa.html.includes('<strong>بصل أحمر</strong>'));assert.match(wa.html,/aria-pressed="false">اشكر الطيّار/);
 await wa.click({tip:''});assert.match(wa.html,/إزالة «اشكر الطيّار»/);await wa.click({tip:''});assert.match(wa.html,/aria-pressed="false">اشكر الطيّار/);await wa.click({tip:''});
 await wa.click({confirm:''});const recipeID=wa.html.match(/طلب <bdi>(GZ-[A-Z0-9-]+)<\/bdi>/)[1];await cash.update();cash.route('admin');assert.ok(cash.html.includes(recipeID)&&cash.html.includes('مدام سميحة، ست البيت • صينية بطاطس'));await cash.click({advance:recipeID});wa.route('chat');await wa.click({waStatus:''});assert.ok(wa.html.includes(recipeID));
 await wa.click({support:''});assert.match(wa.html,/طلب المساعدة عند الكاشير/);await cash.update();assert.match(cash.html,/تمت المراجعة/);
 await cash.click({requestReview:recipeID});await web.update();web.route('track');assert.match(web.html,/تنبيهات طلباتك/);assert.match(web.html,/الكاشير محتاج تأكيد/);await web.click({reviewed:recipeID});await wa.update();wa.route('chat');await wa.click({inbox:''});assert.ok(wa.html.includes('تنبيهات طلباتك')&&wa.html.includes(recipeID));
 const fx=client(sessions.web);await fx.ready();fx.route('shop');await fx.click({add:'lettuce'});fx.route('checkout');fx.sound(true);fx.feedback.responseMode='failure';await fx.click({confirm:''});assert.equal(fx.saved,'');assert.equal(fx.feedback.trays.length,0);
 fx.feedback.responseMode='lost';await fx.click({confirm:''});assert.equal(fx.saved,'');assert.equal(fx.feedback.trays.length,0);assert.equal(fx.feedback.sounds.length,0);
 fx.route('shop');await fx.click({add:'lettuce'});fx.route('checkout');await fx.click({confirm:''});const fixed=fx.saved;assert.match(fixed,/المبلغ عند الاستلام/);assert.match(fixed,/٤٧ ج.م/);assert.match(fixed,/طلبك اتحفظ/);
 fx.animate();assert.equal(fx.saved,fixed);assert.equal(fx.feedback.trays[0].children.length,3);assert.deepEqual(fx.feedback.sounds,[350,350,470,470,590,590]);await fx.update();fx.route('shop');fx.route('track');fx.animate();assert.equal(fx.feedback.trays.length,1);
 const reload=client(sessions.web);await reload.ready();assert.equal(reload.saved,'');assert.equal(reload.feedback.frames.length,0);
 fx.sound(false);fx.route('shop');await fx.click({add:'lettuce'});fx.route('checkout');await fx.click({confirm:''});fx.animate();assert.equal(fx.feedback.trays.length,2);assert.equal(fx.feedback.sounds.length,6);
 fx.sound(true);fx.feedback.reduced=true;fx.route('shop');await fx.click({add:'lettuce'});fx.route('checkout');await fx.click({confirm:''});assert.match(fx.saved,/٤٧ ج.م/);assert.equal(fx.feedback.frames.length,0);assert.equal(fx.feedback.trays.length,2);assert.equal(fx.feedback.sounds.length,6);
 await web.update();web.route('shop');await web.click({add:'carrot'});web.route('checkout');await web.submit('coupon',{code:'GAZAR10'});assert.match(web.html,/خصم الأصناف المؤهلة: ٢٫٤ ج.م/);await web.click({removeCoupon:''});assert.match(web.html,/خصم الأصناف المؤهلة: ٠ ج.م/);await web.submit('coupon',{code:'GAZAR10'});await web.click({confirm:''});
 const couponId=web.html.match(/طلب <bdi>(GZ-[A-Z0-9-]+)<\/bdi>/)[1];await cash.update();cash.route('admin');await cash.click({print:couponId});cash.route('invoice');assert.match(cash.html,/خصم GAZAR10/);assert.match(cash.html,/٢٫٤ ج.م/);
 return {feedback:'three coin landings at 350/470/590 ms; amount static; mute, reduced motion, failure, duplicate, history and reload passed',recipeID,webUI:id,whatsappUI:waID,receiptHandler:true};
}
