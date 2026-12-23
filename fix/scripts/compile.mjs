import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const source=p=>readFileSync('src/'+p,'utf8').replace(/^import .*|^export \{.*|^if\(typeof module.*/gm,'').replaceAll('export function','function').replaceAll('export const','const')
const assets={}
for(const p of readdirSync('src/web')){
 const ext=p.split('.').pop(),type={woff2:'font/woff2',webp:'image/webp',jpg:'image/jpeg',html:'text/html',css:'text/css',js:'text/javascript'}[ext]
 if(type)assets[p]=[type,readFileSync('src/web/'+p,type.startsWith('text')?'utf8':'base64')]
}
writeFileSync('worker/index.js',['const assets='+JSON.stringify(assets),source('web/pilot.js'),source('engine.mjs'),source('model.mjs'),source('parser.cjs'),'const parse=parseLiba,randomUUID=()=>crypto.randomUUID(),randomBytes=n=>crypto.randomUUID().replaceAll("-","").slice(0,2*n)',source('conversation.mjs'),source('commands.js'),source('rider.js'),source('hub.mjs'),source('routes.js')].join('\n'))
