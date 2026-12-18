// 配布用は１ファイル。通信も外部ライブラリも不要。
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {unitIndex} from './units.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const file='わたしのアトリエ.html';
const css=read('style.css','utf8').replace(/url\((assets\/[a-z0-9]+\.webp)\)/g,(_,path)=>'url(data:image/webp;base64,'+read(path).toString('base64')+')');
const html=read('index.html','utf8')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css+'\n</style>')
  .replace('<link rel="stylesheet" href="study.css">',()=>'<style>\n'+read('study.css','utf8')+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>'<script>\n'+read(path,'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');
if(html.includes('src="src/')||html.includes('url(assets/')||html.match(/url\(data:image\/webp/g)?.length!==8)throw Error('Missing resources');
write('docs/units.md',unitIndex());
write(file,html);
console.log(file,Buffer.byteLength(html),'bytes');
