const nativeFetch=window.fetch.bind(window)
const liveBus=typeof BroadcastChannel==='function'?new BroadcastChannel('tomo-dev-changes'):null
window.fetch=async(url,opt={})=>{
 if(!String(url).startsWith('/api/'))throw Error('غير متاح')
 const r=await nativeFetch(url,{...opt,headers:{...opt.headers,'X-Session':ticket}})
 if(r.ok&&opt.method==='POST')liveBus?.postMessage('update')
 return r
}
if(liveBus)liveBus.onmessage=()=>window.dispatchEvent(new Event('fresh'))
