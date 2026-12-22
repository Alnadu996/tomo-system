// Executes the shipped cashier screen and its event handlers, against real localhost HTTP.
import vm from 'node:vm';
import assert from 'node:assert/strict';
export async function cashierUI(base,cookie){
 const src=await (await fetch(base+'/app.js')).text();
 const nodes=new Map(),get=id=>{
  if(!nodes.has(id))nodes.set(id,{innerHTML:'',events:{},addEventListener(k,fn){this.events[k]=fn;},insertAdjacentHTML(_,html){this.innerHTML+=html;},querySelector:get,closest:()=>get('#app')});
  return nodes.get(id);
 };
 const location={hash:'#ledger'},root=get('#app'),document={getElementById:id=>get('#'+id),querySelector:get};
 const context=vm.createContext({document,location,window:{addEventListener(){}},crypto,Intl,Date,setTimeout:()=>0,clearTimeout(){},setInterval(){},confirm:()=>true,
  FormData:class{constructor(f){this.values=f.values;}[Symbol.iterator](){return Object.entries(this.values)[Symbol.iterator]();}},
  fetch:(url,init={})=>fetch(base+url,{...init,headers:{...init.headers,cookie,origin:base}})});
 vm.runInContext(src,context);
 await vm.runInContext('refresh(true)',context);
 return {get html(){return root.innerHTML;},get notice(){return get('#notice').textContent;},
  async change(name,value){await root.events.change({target:{name,value,dataset:{}}});},
  async submit(id,values){assert.ok(root.innerHTML.includes('id="'+id+'"'),id);await root.events.submit({preventDefault(){},target:{id,values,dataset:{}}});}
 };
}
