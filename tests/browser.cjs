// 実画面の回帰テスト。ローカルファイルを独立した一時ブラウザーで開く。
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
const C=new Function(fs.readFileSync(path.join(root,'src','questions.js'),'utf8')+';return Curriculum')();
const errors=[];
const folder=path.join(root,'tmp','play');
fs.mkdirSync(folder,{recursive:true});
const shot=(p,name)=>p.screenshot({path:path.join(folder,name+'.png'),fullPage:true});
async function page(browser,w,h,touch=false){
  const p=await browser.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:'reduce',hasTouch:touch}); require('./open-first-slot.cjs')(p);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  p.setDefaultTimeout(5000);
  await p.goto(url);
  return p;
}
function controls(p,fast=false){
  const target=(action,id)=>p.locator('[data-do="'+action+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).first();
  const click=(a,id)=>fast?target(a,id).evaluate(el=>{if(el.disabled)throw Error(el.outerHTML.slice(0,120));el.click()}):target(a,id).click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('watashi.ato1.slot1')));
  return {target,click,state};
}
async function check(p,label){
  const report=await p.evaluate(()=>{
    const bad=[];
    const w=document.documentElement.clientWidth;
    if(document.documentElement.scrollWidth>w+1)bad.push('body too wide');
    for(const el of document.querySelectorAll('.sprite, .option, .item, .key, .primary, .tab, .history, .pin')){
      const {x,y,right,width,height}=el.getBoundingClientRect();
      if(getComputedStyle(el).display==='none'||el.closest('dialog:not([open])')||!el.getClientRects().length)continue;
      if(width<3||height<3||x< -1||right>w+1)bad.push([el.className,x,y,width,height]);
      if(el.matches('.pin')){
        const b=el.closest('.scene').getBoundingClientRect();
        if(y+1<b.y)bad.push(['head cropped',el.className,b.y-y]);
      }
    }
    return bad;
  });
  if(report.length)errors.push({label,report});
}
async function playAll(browser,w){
  const p=await page(browser,w,w<600?812:850,w<600),{click,state}=controls(p,true);
  await check(p,'home'+w);
  for(let round=0;round<2;round++){
    for(const story of C.stories){
      await click('book');await click('grade',story.grade);await click('read',story.id);
      for(const [i,pair] of story.pairs.entries()){
        const q=round?pair.review:pair.base;
        const k=story.id+'-'+round+'-'+i+'-'+w;
        await check(p,'Q'+k);
        if(w<500&&round===0&&['garden-0-2','stars-0-1','ribbon-0-0','light-0-1'].includes(story.id+'-'+round+'-'+i))await shot(p,k);
        if(q.choices)await click('answer',q.choices.indexOf(q.answer));
        else {for(const n of q.answer)await click('digit',n);await click('check')}
        assert.equal(await p.locator('.feedback.yay').count(),1,k);
        await check(p,'A'+k);
        await click('next');
      }
      const chosen=story.prizes[round];
      await click('preview',chosen);await check(p,'prize '+chosen+' '+w);
      if(!round&&['flower','photo','stars','concert'].includes(story.id)&&w>600)await shot(p,chosen);
      await click('claim');
      assert.ok((await state()).gifts.includes(chosen));
      await click('home');
    }
  }
  await p.reload();
  const saved=await state();
  assert.equal(saved.gifts.length,20);assert.equal(saved.log.length,80);
  assert.ok(saved.log.every(x=>x.status==='solo'));
  await shot(p,'complete-'+w);
  await click('dress');await check(p,'dress ALL '+w);
  await click('section','hair');await check(p,'hair ALL '+w);
  for(const id of ['hat','tiara','beret','bow']){await click('equip',id);await check(p,'hair '+id+' '+w);if(w<500&&id==='hat')await shot(p,'hat-mobile')}
  await click('home');await click('decorate');await check(p,'furniture ALL '+w);
  await click('section','decoration');await click('equip','none');await click('home');
  assert.equal((await state()).room.decoration,false);
  console.log(w+'px: all 80 questions, 20 prizes and reload OK');
  await p.close()
}
async function userFlow(browser){
  const p=await page(browser,1280,800),{click,state,target}=controls(p);
  await click('dress');await click('equip','berry');await click('section','hair');await click('equip','daisy');
  await click('undo');assert.equal((await state()).room.hair,'pink');
  await click('equip','bow');await click('home');await p.reload();
  assert.equal((await state()).room.dress,'berry');
  await click('decorate');
  const rect=await p.locator('.scene').boundingBox();
  const drag=await p.locator('[data-prop="chair"]').boundingBox();
  await p.mouse.move(drag.x+drag.width/2,drag.y+drag.height/2);
  await p.mouse.down();await p.mouse.move(rect.x+rect.width*.52,drag.y+drag.height/2+18,{steps:10});await p.mouse.up();
  const moved=(await state()).room.furniture.chair;
  assert.ok(moved[0]<55&&moved[0]>50,JSON.stringify(moved));
  await click('undo');assert.equal((await state()).room.furniture.chair[0],88.7);
  const originalRoom=(await state()).room;
  await click('rotate');assert.equal((await state()).room.furniture.table[0],15);
  await click('rotate');assert.deepEqual((await state()).room,originalRoom);
  await click('equip','cat');await click('remove');assert.equal((await state()).room.furniture.cat,undefined);
  await click('undo');assert.ok((await state()).room.furniture.cat);
  await click('section','mat');await click('equip','peach');
  await click('section','theme');
  await click('equip','garden');await shot(p,'theme-garden');
  await click('equip','night');await click('home');await p.reload();
  assert.equal((await state()).room.theme,'night');await shot(p,'theme-night');
  await click('book');await click('read','snack');await click('reading');
  assert.equal(await p.locator('ruby').count(),0);
  await click('reading');await click('answer','0');
  assert.ok(await p.locator('.again').count());
  await p.reload();await click('start');
  assert.ok(await p.locator('.hint').count());
  await click('answer',1);await click('next');await click('skip');await click('skipOk');await click('next');
  await click('pack');await click('digit',3);await click('home');
  await click('book');await click('grade',4);await click('read','stars');await click('home');
  await p.reload();await click('book');await click('grade',3);await click('read','snack');
  assert.equal(await p.locator('.bag').count(),1);assert.equal(await p.locator('output').textContent(),'3');
  await click('check');await click('digit',4);await click('check');await click('next');await click('explain');await click('next');
  await click('preview','garland');await click('claim');await click('home');
  const old=await state();assert.equal(old.room.decoration,true);
  assert.deepEqual(old.log.map(m=>m.status),['explain','help','skip','help']);
  await click('parent');await click('parentTab','settings');
  assert.equal(await p.locator('[data-topic="snack1"]').isChecked(),false);
  await p.locator('[data-topic="snack1"]').check();
  await p.locator('[data-track="算数"]').selectOption('4');
  await click('parentTab','data');
  const [download]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const exportPath=await download.path(),expected=await state();
  await click('close');await click('dress');await click('equip','mint');await click('home');
  await click('parent');await click('parentTab','data');
  await p.locator('#take-in').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await p.locator('.import-msg:not(:empty)').waitFor();
  assert.equal((await state()).room.dress,'mint');
  p.once('dialog',d=>d.accept());
  await p.locator('#take-in').setInputFiles({name:'記録.json',mimeType:'application/json',buffer:fs.readFileSync(exportPath)});
  await p.locator('#overlay').waitFor({state:'hidden'});
  assert.deepEqual((await state()).room,expected.room);
  assert.equal((await state()).tracks['算数'],4);
  await click('start');assert.ok((await state()).runs.flower.tasks.some(x=>x.id==='stars2'));
  console.log('pointer drag, dressing, storage, help, skips, parallel stories, export/import and settings OK');
  await p.close();
}
async function viewports(browser){
  const p=await page(browser,1024,768);
  const {click}=controls(p,true);
  for(const [width,height] of [[320,568],[390,844],[600,920],[768,1024],[820,1180],[834,1112],[1024,768],[1280,720],[1440,900]]){
    await p.setViewportSize({width,height});
    await check(p,'home '+width);
    if([390,768,1280,1440].includes(width))await shot(p,'home-'+width);
    const overlap=await p.evaluate(()=>{
      const a=document.querySelector('.story-switch').getBoundingClientRect(),b=document.querySelector('.girl').getBoundingClientRect();
      return a.top<b.top+b.height*.22&&a.right>b.left+b.width*.22;
    });
    if(overlap)errors.push('Story menu over face '+width);
    await click('dress');await check(p,'wardrobe '+width);
    await click('section','hair');await check(p,'hair '+width);
    await click('home');await click('decorate');await check(p,'edit '+width);
    await click('section','theme');await check(p,'swatch '+width);await click('home');
    await click('album');await check(p,'album '+width);await click('close');
    await click('book');await click('grade',4);await check(p,'book '+width);await click('close');
    await click('parent');await click('parentTab','settings');await check(p,'parent '+width);
    await click('close');
    if(width===1440){await click('start');await shot(p,'first-final');await click('home')}
  }
  await p.close();
  console.log('320 to 1440px: phone, tablet & desktop layouts checked');
}
async function buttonEdge(browser){
  const p=await page(browser,1050,840),{click,target}=controls(p);
  await click('start');await click('answer',1);
  const next=target('next'),box=await next.boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height-1);
  const stable=await next.evaluate(async el=>{
    const tops=[];
    for(let i=0;i<8;i++){
      await new Promise(requestAnimationFrame);
      tops.push(el.getBoundingClientRect().top);
    }
    return Math.max(...tops)-Math.min(...tops)<.5;
  });
  assert.ok(stable,'ポインターがボタンの下端にあっても位置が変わらない');
  await click('next');await p.close();
}
async function touchFlow(browser){
  const p=await page(browser,375,750,true),{state,target}=controls(p);
  await target('decorate').tap();await target('equip','cat').tap();
  const scene=await p.locator('.scene').boundingBox();
  await p.touchscreen.tap(scene.x+scene.width*.47,scene.y+scene.height*.7);
  const x=(await state()).room.furniture.cat[0];
  assert.ok(x>46&&x<48,'tap to place '+x);
  await target('home').tap();await target('start').tap();await target('hint').tap();await target('answer',1).tap();
  assert.equal((await state()).log[0].status,'help');
  console.log('touch selection, furniture and hints OK');
  await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
 try{
   const results=await Promise.allSettled([playAll(browser,360),playAll(browser,1280),userFlow(browser),touchFlow(browser),viewports(browser),buttonEdge(browser)]);
   for(const r of results)if(r.status==='rejected'){errors.push(String(r.reason));console.error(r.reason)}
   if(errors.length){console.error('Errors',errors.length,JSON.stringify(errors.slice(0,20)));process.exitCode=1}
   else console.log('No script or layout errors, no network requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
