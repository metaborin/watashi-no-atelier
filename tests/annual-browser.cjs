// 一時ブラウザで12種類目を獲得。日付・記録・ダウンロードはテスト環境だけで扱う。
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const {G,Shop,Monthly,Annual:A}=require('../scripts/load.cjs');
const {url,errors,earn,setup}=require('./mission-browser.cjs');
const open=(b,w,h,date='2026-12-18',timer=false)=>setup(b,w,h,date,timer,'annual');
const pad=i=>String(i).padStart(2,'0');
function seal(s,key){
  for(let i=1;i<=7;i++)earn(s,key+'-0'+i,5,['国語','算数','理科','社会'][(i-1)%4]);
}
function almost(prior=false){
  const s=G.initial();
  for(let i=1;i<12;i++)seal(s,(prior?'2025-':'2026-')+pad(i));
  if(prior)seal(s,'2026-01');
  for(let i=1;i<=6;i++)earn(s,'2026-12-0'+i,i===6?4:5,['社会','算数','理科','国語'][i%4]);
  s.room.hair='none';
  return s;
}
async function lastSticker(b){
  const {p,load,click,state,shot,answer,target}=await open(b,390,844,'2026-12-31',true);
  const s=almost();await load(s);
  await click('annual');
  a.equal(await p.locator('.year-month.won').count(),11);
  a.equal(await target('yearUse').count(),0);
  await click('yearShow');await click('yearTry','seasonclock');await click('yearTry','set');
  a.deepEqual(await state(),s);
  await click('monthly');await click('weekSubject','算数');
  await click('unit','3-m-times');await click('studyBegin','next-5');
  await click('hint');await answer();await shot('last-answer');
  a.equal(await p.locator('.year-alert').count(),1);
  a.equal(await p.locator('.season-alert').count(),1);
  const before=await state();a.deepEqual(before.room,s.room);
  a.equal(A.earned(before),3);a.equal(A.status(before).crowns,1);
  a.equal(Monthly.status(before,'2026-12-31').month.correct,30);
  a.deepEqual(before.monthly.claimed,[]);
  await click('annual');
  a.equal(await p.locator('.week-item.mine').count(),3);
  a.equal(await p.locator('.year-month.won').count(),12);
  await shot('phone');
  await click('yearTry','seasonclock');a.ok(await p.locator('.week-hidden').count());
  await click('yearTry','set');a.deepEqual(await state(),before);
  await click('yearUse','set');await p.locator('.feedback.yay').waitFor();
  const after=await state();
  a.deepEqual(after.study,before.study);a.deepEqual(Shop.wallet(after),Shop.wallet(before));
  a.deepEqual(after.weekly,before.weekly);a.deepEqual(after.monthly,before.monthly);
  a.equal(after.room.dress,'bloomgown');a.equal(after.room.hairstyle,'garlandbraid');
  a.ok(after.room.furniture.seasonclock);a.ok(!after.room.furniture.chair);
  await click('next');
  for(let i=0;i<4;i++){
    await answer();a.equal(await p.locator('.year-alert').count(),0);await click('next');
  }
  await click('annual');await click('yearBack');await p.locator('.study-done').waitFor();
  await click('home');await p.reload();
  a.equal(await p.locator('.count b').innerText(),'3');
  a.equal(await p.locator('.year-summary em').innerText(),'12/12');
  await click('annual');await p.clock.fastForward(6*60*1000);
  a.match(await p.locator('.year-month.current b').innerText(),/^1月$/);
  a.equal(await p.locator('.year-month.won').count(),12);
  await click('monthly');a.equal(await p.locator('.week-ratio').innerText(),'0 / 3');
  await click('seasonBack');await click('yearBack');
  await click('parent');a.match(await p.locator('dialog[open]').innerText(),/王冠 1個/);
  await click('parentTab','data');
  const [download]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const data=fs.readFileSync(await download.path()),saved=await state();
  const fresh=await open(b,1024,768,'2027-01-01');
  await fresh.click('parent');await fresh.click('parentTab','data');fresh.p.once('dialog',d=>d.accept());
  await fresh.p.locator('#take-in').setInputFiles({name:'annual.json',mimeType:'application/json',buffer:data});
  await fresh.p.locator('#overlay').waitFor({state:'hidden'});await fresh.p.reload();
  a.deepEqual(await fresh.state(),saved);
  await fresh.click('annual');a.equal(await fresh.p.locator('.week-item.mine').count(),3);
  await fresh.p.close();await p.close();
  console.log('Phone: 12th sticker, three automatic gifts, free set, same question, results, New Year and transfer OK');
}
async function repeated(b){
  const {p,load,state,click,shot,answer}=await open(b,1180,855);
  const s=almost(true);await load(s);
  a.equal(Monthly.ledger(s.daily).stickers,12);
  await click('annual');a.equal(await p.locator('.week-ratio').innerText(),'11 / 12');
  a.equal(await p.locator('.week-item.mine').count(),0);
  await click('yearRound',2);a.equal(await p.locator('.week-ratio').innerText(),'1 / 12');
  await click('yearBack');await click('start');await answer();
  await click('annual',1);await shot('round-one');
  a.equal(await p.locator('.week-ratio').innerText(),'12 / 12');
  await click('yearRound',2);a.equal(await p.locator('.week-ratio').innerText(),'1 / 12');
  await click('yearMonth',3);a.equal(await p.locator('.week-switch h3').innerText(),'さくらの道');
  await click('seasonBack');a.equal(await p.locator('.year-round b').innerText(),'2周目');
  await click('yearTry','garlandbraid');await click('yearUse','garlandbraid');
  await p.locator('.feedback.yay').waitFor();
  const after=await state();a.equal(after.room.dress,s.room.dress);
  a.equal(after.room.hairstyle,'garlandbraid');a.deepEqual(after.room.furniture,s.room.furniture);
  await click('next');await click('home');
  a.equal(await p.locator('.year-summary em').innerText(),'1/12');
  await click('album');await click('annual');await click('yearRound',1);await click('yearBack');
  await click('monthly');await click('seasonTry','evergreen');await click('seasonHistory');
  await click('annual');await click('yearBack');
  a.equal(await p.locator('.week-item.selected').getAttribute('data-id'),'evergreen');
  await click('seasonBack');
  await p.close();
  console.log('Duplicate months, 2nd round, 12th sticker by story, back to story, album and selected monthly item OK');
}
async function editor(b){
  const {p,state,load,click,target,shot}=await open(b,375,810);
  await p.goto(url+'#annual');
  a.equal(await p.locator('.week-ratio').innerText(),'0 / 12');
  await click('yearBack');await click('dress');
  const blank=await state();
  for(const [i,id] of A.ids.entries()){
    if(i===1)await click('section','hairstyle');
    if(i===2){await click('home');await click('decorate')}
    await click('equip',id);
    a.equal(await p.locator('.week-item.selected').getAttribute('data-id'),id);
    a.equal(await target('yearUse').count(),0);
    if(i===0){await click('monthly');await click('seasonBack')}
    await click('yearBack');
  }
  a.deepEqual(await state(),blank);
  const s=almost();earn(s,'2026-12-18',1,'社会');
  await load(s);await click('yearBack');await click('dress');
  await click('equip','bloomgown');await click('section','hairstyle');await click('equip','garlandbraid');
  await click('section','hair');await click('equip','bow');await click('undo');
  await click('home');await click('decorate');await click('equip','seasonclock');
  await click('rotate');await click('undo');
  await click('equip','seasonclock');await click('remove');
  a.ok(!(await state()).room.furniture.seasonclock);
  await click('undo');await click('home');await p.reload();
  const placed=await state();
  a.equal(placed.room.dress,'bloomgown');a.equal(placed.room.hairstyle,'garlandbraid');
  a.deepEqual(placed.room.furniture.seasonclock,G.pieces.seasonclock.slice(0,2));
  await click('yearTry','seasonclock');await click('yearUse','seasonclock');
  await click('decorate');await click('equip','seasonclock');
  const scene=await p.locator('.scene').boundingBox();
  // ほかの家具に触れると選択が変わるので、ねこの上の空いた場所をタップする。
  await p.touchscreen.tap(scene.x+scene.width*.14,scene.y+scene.height*.45);
  const moved=(await state()).room.furniture;
  a.ok(Math.abs(moved.seasonclock[0]-14)<1);
  a.deepEqual(moved.table,placed.room.furniture.table);
  await click('home');await shot('custom-room');
  await p.close();console.log('Annual link, locked previews, wardrobe, rearrange, move clock by touch, undo and reload OK');
}
async function sync(b){
  const context=await b.newContext({offline:true,viewport:{width:1050,height:835},timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
  const first=await setup(b,1050,835,'2026-12-18',false,'annual',context);
  const s=almost();await first.load(s);
  const other=await setup(b,1050,835,'2026-12-18',false,'annual',context);
  await other.click('annual');await other.click('yearTry','seasonclock');
  a.equal(await other.target('yearUse').count(),0);
  await first.click('start');await first.answer();
  await other.target('yearUse','seasonclock').waitFor();await other.click('yearUse','seasonclock');
  await first.p.locator('[data-view="home"] [data-prop="seasonclock"]').waitFor();
  const now=await first.state();
  a.equal(A.status(now).crowns,1);a.equal(Monthly.ledger(now.daily).stickers,12);
  a.equal(now.runs[now.selected].tasks[0].status,'solo');
  await context.close();console.log('Other tab receives all gifts without replacing the winning answer OK');
}
async function layouts(b){
  const {p,shot,target,load}=await open(b,1280,850);
  const s=almost();earn(s,'2026-12-18',1,'理科');
  s.room.hair='none';s.study.subject='算数';
  await load(s);
  const press=(act,id)=>target(act,id).evaluate(el=>el.click());
  async function check(label){
    const bad=await p.evaluate(()=>{
      const list=[],width=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>width+1)list.push(['page',document.documentElement.scrollWidth,width]);
      for(const el of document.querySelectorAll('.header,.mission-links,.mission-entry,.mission-copy strong,.annual-page button,.annual-page .week-title,.year-plan,.year-months,.week-section-head,.year-shelf,.year-reward-title,.week-action,.year-link')){
        if(!el.getClientRects().length)continue;
        const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>width+1||r.width<2||el.scrollWidth>el.clientWidth+2)
          list.push([el.className||el.tagName,Math.round(r.width),el.scrollWidth]);
      }
      for(const el of document.querySelectorAll('.annual-page .sheet-yearbook')){
        const r=el.getBoundingClientRect();
        if(r.width<2||r.height<2||getComputedStyle(el).backgroundImage==='none')list.push(['sprite',el.className]);
      }
      return list;
    });
    if(bad.length)errors.push([label,bad.slice(0,4)]);
  }
  for(const [width,height] of [[320,568],[341,630],[360,760],[370,800],[375,812],[390,844],[421,880],[550,800],[568,320],[640,760],[662,740],[681,850],[768,1024],[820,1180],[840,880],[841,845],[930,935],[980,820],[1024,768],[1060,870],[1100,845],[1170,940],[1280,850],[1440,900]]){
    await p.setViewportSize({width,height});await check('home '+width);
    await press('annual');await check('annual '+width);
    a.equal(await p.locator('.year-month.won').count(),12);
    if([320,390,841,1280].includes(width))await shot('board-'+width);
    await press('yearTry','bloomgown');await check('dress '+width);
    await press('yearTry','garlandbraid');await check('hair '+width);
    await press('yearTry','seasonclock');await check('clock '+width);
    await press('yearBack');await press('study');await check('study '+width);
    await press('annual');await press('yearBack');await press('home');
  }
  await press('annual');await press('yearUse','set');await p.reload();
  await p.setViewportSize({width:1280,height:850});await shot('home-1280');
  await p.close();console.log('Annual missions, 4 home and study buttons, 12 stamps, all special items at 24 widths OK');
}
(async()=>{
  const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[lastSticker(b),repeated(b),editor(b),sync(b),layouts(b)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(String(r.reason.stack));
    if(errors.length){console.error('Annual UI failures',errors.length,JSON.stringify(errors.slice(0,15)));process.exitCode=1}
    else console.log('Annual checks passed, no external requests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
