import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const assets={};
for(const [file,type] of [['index.html','text/html; charset=utf-8'],['app.js','text/javascript; charset=utf-8'],['market.jpg','image/jpeg'],['style.css','text/css; charset=utf-8']]){
 assets[file==='index.html'?'/':'/'+file]=[type,readFileSync('public/'+file).toString('base64')];
}
let source='const assets='+JSON.stringify(assets)+';\n';
for(const file of ['catalog','ledger','model','courier','accounts','worker'])source+=readFileSync('server/'+file+'.mjs','utf8').replace(/^import .*;$/gm,'').replace(/^export (const|function)/gm,'$1')+'\n';
mkdirSync('dist/server',{recursive:true});writeFileSync('dist/server/index.js',source);
