const all=()=>import('./recipe-source.mjs').then(x=>x.recipes);
const sku=(id,item)=>item==='tomato'?(id==='salad'?'tomato-firm':'tomato-soft'):item;
async function suggest(dish,servings,have){
 if(!Number.isInteger(servings)||servings<1||servings>12||!Array.isArray(have)||have.some(x=>typeof x!=='string'))return null;
 const r=(await all()).find(r=>r.id===dish);if(!r)return null;
 const items=Object.entries(r.items).filter(([k])=>!have.includes(k)).map(([k,v])=>({sku:sku(r.id,k),qty:Math.round(v*servings*1000),unit:'g'}));
 return {dish:r.name,servings,items,pantry:r.pantry,steps:r.steps};
}
module.exports={all,suggest};
