// ブラウザと同じファイル・読み込み順で、目次の作成とテストに教材を渡す。
const fs=require('node:fs');
const path=require('node:path');
const load=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const scripts=Array.from(load('index.html').matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1].split('?')[0]);
const sources=scripts.slice(0,scripts.indexOf('src/game.js')+1);
sources.push('src/japan.js','src/diagrams.js');
module.exports=new Function(sources.map(load).join('\n')+'\nreturn {G:Game,C:Curriculum,L:Lessons,S:Study,Shop:StarShop,Daily,Weekly,Monthly,Annual,CrownShop,Regions,Japan,Diagrams};')();
