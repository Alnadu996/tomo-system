import {readFileSync as read,writeFileSync as write} from 'node:fs'
const html=read('storefront/index.html','utf8'),offers=read('storefront/offers.js','utf8')
const rules=[...html.split('\n').filter(x=>/^(let list=|const fmt=)/.test(x)),offers.slice(0,offers.indexOf('let state;')),offers.slice(offers.indexOf('function inventory'),offers.indexOf('inventory();')),offers.slice(offers.indexOf('const pairs='))].join('\n')
write('engine.mjs',read('worker.js','utf8').replace('/*RULES*/',()=>rules+"\n"+read("ledger.js","utf8")+"\n"+read('returns.js','utf8')))
const menu=read('storefront/menu.js','utf8'),recipes=html.split('\n').find(l=>l.startsWith('const connected=false,recipes='))
write('model.mjs',read('storefront/egypt.js','utf8')+'\n'+recipes+'\n'+menu+'\nexport {kitchen,classifyEgyptian}\n')
