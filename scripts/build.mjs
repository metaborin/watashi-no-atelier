// 配布用は１ファイル。通信も外部ライブラリも不要。
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {unitIndex} from './units.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const file='わたしのアトリエ.html';
const source=path=>read(path.split('?')[0],'utf8');
function inlineStyle(_,path){
  const css=source(path).replace(/url\((assets\/[a-z0-9]+\.webp)\)/g,(_,asset)=>'url(data:image/webp;base64,'+read(asset).toString('base64')+')');
  return '<style>\n'+css+'\n</style>';
}
const html=source('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,inlineStyle)
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>'<script>\n'+source(path).replace(/<\/script/gi,'<\\/script')+'\n</script>');
if(html.includes('src="src/')||html.includes('rel="stylesheet"')||html.includes('url(assets/')||html.match(/url\(data:image\/webp/g)?.length!==22)throw Error('Missing resources');
write('docs/units.md',unitIndex());
write(file,html);
console.log(file,Buffer.byteLength(html),'bytes');
