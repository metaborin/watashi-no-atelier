// 配布用は１ファイル。通信も外部ライブラリも不要。
import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {unitIndex} from './units.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const file='わたしのアトリエ.html';
const source=path=>read(path.split('?')[0],'utf8');
const pending=new Set(readdirSync('assets').filter(name=>name.endsWith('.webp')).map(name=>'assets/'+name));
function inlineStyle(_,path){
  const css=source(path).replace(/url\((assets\/[a-z0-9]+\.webp)\)/g,(_,asset)=>{
    pending.delete(asset);
    return 'url(data:image/webp;base64,'+read(asset).toString('base64')+')';
  });
  return '<style>\n'+css+'\n</style>';
}
const html=source('index.html')
  .replace(/<!-- pwa-only -->[\s\S]*?<!-- \/pwa-only -->\n/g,'')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,inlineStyle)
  .replace(/<script src="([^"]+)"><\/script>/g,(_,path)=>'<script>\n'+source(path).replace(/<\/script/gi,'<\\/script')+'\n</script>');
if(html.includes('src="src/')||html.includes('rel="stylesheet"')||html.includes('url(assets/')||pending.size)throw Error('Missing resources '+[...pending].join(', '));
write('docs/units.md',unitIndex());
if(process.argv.includes('--publish')){
  const bytes=Buffer.from(html), split=Math.ceil(bytes.length/2);
  // Edge and Chrome can restore the exact original HTML. Each upload fits GitHub's browser limit.
  const parts=['atelier-offline-v12-a.bin','atelier-offline-v12-b.bin'];
  write(parts[0],bytes.subarray(0,split));write(parts[1],bytes.subarray(split));
  write(file,source('scripts/offline-launcher.html').replace('__PARTS__',JSON.stringify(parts)).replace('__SIZE__',String(bytes.length)));
}else write(file,html);
console.log(file,Buffer.byteLength(html),'bytes');

const app=source('index.html');
const iconUrls=JSON.parse(source('manifest.webmanifest')).icons.map(({src})=>src);
const paths=[...new Set(['./','index.html','manifest.webmanifest','icons/atelier-192.png','icons/atelier-512.png',
  ...[...app.matchAll(/(?:href|src)="((?:[a-z-]+\.css|src\/[^"]+)(?:\?[^"]*)?)"/g)].map(([,path])=>path),
  ...readdirSync('assets').filter(name=>name.endsWith('.webp')).sort().map(name=>'assets/'+name),
  ...iconUrls])];
const hash=createHash('sha256');
for (const path of paths.filter(path=>path!=='./')) hash.update(path).update(read(path.split('?')[0]));
const worker=source('scripts/sw-template.js');
write('sw.js',worker.replace('__VERSION__',hash.update(worker).digest('hex').slice(0,16)).replace('__FILES__',JSON.stringify(paths)));
