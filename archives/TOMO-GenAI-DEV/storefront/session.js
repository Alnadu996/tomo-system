if(/^#[a-f0-9]{48}$/.test(location.hash)){
 sessionStorage.clear();sessionStorage.auth=location.hash.slice(1);history.replaceState({},'',location.pathname)
}
const localRequest=window.fetch.bind(window)
window.fetch=(url,opt={})=>{
 if(!String(url).startsWith('/api/'))throw Error('local only')
 return localRequest(url,{...opt,headers:{...opt.headers,Authorization:'Bearer '+sessionStorage.auth}})
}
