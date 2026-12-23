import fs from 'node:fs'
import {recipes} from './recipe-source.mjs'
let s=fs.readFileSync('shop.template','utf8').replace('@recipes@',JSON.stringify(recipes));
for(const file of ['food','pair','bunny','font'])s=s.replace('@'+file+'@',fs.readFileSync('art/'+file+(file==='font'?'':'.webp')).toString('base64'))
fs.writeFileSync('public/shop.html',s.replace('@mode@','true'))
fs.writeFileSync('TOMO-Mobile.html',s.replace('@mode@','false'))
