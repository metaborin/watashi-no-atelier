// 実際の配布版で限定品の試着・受け取り・週替わり・保存を確認。
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const {G,Shop,S,Daily,Weekly:W}=require('../scripts/load.cjs');
const {url,errors,earn,setup}=require('./mission-browser.cjs');
const open=(b,w,h,date='2026-12-18',timer=false)=>setup(b,w,h,date,timer,'week');
const add=(start,n)=>new Date((Daily.ordinal(start)+n)*86400000).toISOString().slice(0,10);
function fill(s,start){
  earn(s,start,5,'国語');earn(s,add(start,1),2,'算数');earn(s,add(start,1),1,'社会');earn(s,add(start,3),2,'理科');
}
async function story(b){
  const {p,target,state,click,shot,answer}=await open(b,390,844);
  await p.goto(url+'#weekly');
  a.equal(await p.locator('.week-ratio').innerText(),'0 / 3');
  await click('weekShow');await click('weekMove','-1');
  await click('weekTry','spacesuit');a.equal(await target('weekAsk').count(),0);
  await click('weekCollection');a.equal(await p.locator('.set-choice').count(),12);
  await click('weekSelect',0);await click('start');await click('hint');
  for(let i=0;i<4;i++){await answer();if(i!==3)await click('next')}
  await p.locator('.week-alert').waitFor();await shot('story');
  const before=await state();
  a.equal(W.status(before,'2026-12-18').available,1);a.equal(before.room.dress,'violet');
  await click('weekly');await click('weekTry','moonbunny');
  await click('weekAsk','moonbunny');await click('close');
  a.deepEqual(await state(),before);
  await click('weekAsk','moonbunny');await shot('ask',false);
  await target('weekClaim','moonbunny').evaluate(el=>{el.click();el.click()});
  await p.locator('.week-received[open]').waitFor();await shot('receipt',false);
  await p.locator('.week-received [data-do=weekBack]').tap();
  await p.locator('.feedback.yay').waitFor();
  const after=await state();
  a.deepEqual(after.weekly.claimed,['moonbunny']);a.equal(after.room.dress,'moonbunny');
  a.deepEqual(before.runs,after.runs);a.deepEqual(Shop.wallet(after),Shop.wallet(before));
  await click('next');await click('claim');await click('home');
  await click('dress');await click('equip','violet');await click('equip','moonbunny');
  await click('home');await p.reload();await click('weekTry','pinkloop');
  a.equal(await target('weekAsk').count(),0);
  a.deepEqual((await state()).weekly.claimed,['moonbunny']);await p.close();
  console.log('Phone: 4 real story answers, preview, cancellation, repeated click, return, story prize, wardrobe and reload OK');
}
async function practice(b){
  const {p,state,click,load,shot,answer}=await open(b,1024,768);
  const seed=G.initial();earn(seed,'2026-12-14',4,'国語');earn(seed,'2026-12-16',4,'理科');earn(seed,'2026-12-16',1,'社会');
  await load(seed);await click('weekly');await click('weekSubject','算数');
  await click('unit','3-m-times');await click('studyBegin','next-5');
  await click('hint');await answer();await shot('triple');
  const s=await state(),d=W.status(s,'2026-12-18');
  a.equal(d.medals,1);a.equal(d.available,3);
  a.match(await p.locator('.week-alert').innerText(),/金メダル/);
  await click('weekly');await shot('perfect');
  a.equal(await p.locator('.week-task.achieved').count(),3);
  await click('weekTry','pinkloop');await click('weekAsk','pinkloop');await click('weekClaim','pinkloop');
  await click('close');await click('weekBack');
  a.deepEqual((await state()).study,s.study);
  a.equal((await state()).room.hairstyle,'pinkloop');
  await click('next');
  for(let i=0;i<4;i++){await answer();await click('next')}
  await click('weekly');await click('weekBack');await p.locator('.study-done').waitFor();
  await click('home');await click('album');await click('weekly');
  await click('weekHistory');a.equal(await p.locator('.week-history article').count(),1);
  await click('close');await click('weekBack');
  await click('decorate');await click('equip','teatime');
  a.ok(await p.locator('.week-hidden').count());
  await click('weekAsk','teatime');await click('weekClaim','teatime');
  await click('close');await click('weekBack');await click('undo');
  a.ok((await state()).room.furniture.table);a.equal((await state()).room.furniture.teatime,undefined);
  await click('equip','teatime');await click('rotate');await click('undo');await click('equip','teatime');await click('remove');
  await click('home');await click('dress');await click('equip','moonbunny');
  await click('weekAsk','moonbunny');await click('weekClaim','moonbunny');await click('close');
  await click('weekTry','set');await click('weekUse','set');await click('home');
  const final=await state();a.equal(final.room.dress,'moonbunny');a.equal(final.room.hairstyle,'pinkloop');
  a.ok(final.room.furniture.teatime);
  a.equal(final.weekly.claimed.length,3);
  a.equal(G.giftInfo(final).correct,14);a.equal(G.giftInfo(final).available,2);
  await p.close();console.log('Three goals on one answer, subject link, practice and results return, album, editor, undo and whole outfit OK');
}
async function rollover(b){
  const {p,state,click,load,shot}=await open(b,1160,830,'2027-01-03',true);
  const seed=G.initial();fill(seed,'2026-12-28');await load(seed);
  await click('daily');await click('weekly');
  a.match(await p.locator('.week-title>span').innerText(),/12月28日 〜 1月3日/);
  await click('weekCollection');await click('weekSelect',1);await click('weekTry','jelly');await click('weekAsk','jelly');
  await p.clock.fastForward(6*60*1000);
  a.equal(await p.locator('dialog[open]').count(),0);a.equal(await p.locator('.week-ratio').innerText(),'0 / 3');
  a.match(await p.locator('.week-title>span').innerText(),/1月4日 〜 1月10日/);
  a.deepEqual(await state(),seed);
  await click('weekAsk','jelly');await click('weekClaim','jelly');await click('close');
  await click('weekHistory');await shot('rollover',false);
  a.equal(await p.locator('.week-history article').count(),1);
  await click('close');await click('weekBack');
  a.equal(await p.locator('time').getAttribute('datetime'),'2027-01-04');
  await click('home');await click('parent');await shot('parent',false);await click('parentTab','data');
  const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const saved=fs.readFileSync(await dl.path()),before=await state();
  a.equal(W.status(before,'2027-01-04').available,2);
  const other=await open(b,360,763,'2027-01-04');
  await other.click('parent');await other.click('parentTab','data');other.p.once('dialog',d=>d.accept());
  await other.p.locator('#take-in').setInputFiles({name:'weekly.json',mimeType:'application/json',buffer:saved});
  await other.p.locator('#overlay').waitFor({state:'hidden'});await other.p.reload();
  a.deepEqual(await other.state(),before);
  await other.click('weekly');a.ok(await other.p.locator('.week-shelf h2').innerText().then(t=>t.includes('2こ')));
  await other.p.close();await p.close();
  console.log('Tokyo Monday midnight across New Year, retained entitlement, cancelled pending award, JSON export to new phone OK');
}

async function stale(b){
  const context=await b.newContext({offline:true,viewport:{width:1080,height:800},timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
  const {p,load,click,state}=await setup(b,1080,800,'2026-12-18',false,'week',context);
  const s=G.initial();earn(s,'2026-12-18',10,'算数');await load(s);
  const other=await p.context().newPage(); require('./open-first-slot.cjs')(other);other.setDefaultTimeout(10000);
  other.on('pageerror',e=>errors.push(e.stack));
  await other.clock.setFixedTime(new Date('2026-12-18T12:00:00+09:00'));
  await other.goto(url+'#weekly');
  await click('weekly');await click('weekTry','moonbunny');await click('weekAsk','moonbunny');
  const tap=act=>other.locator('[data-do="'+act+'"][data-id="pinkloop"]').click();
  await tap('weekTry');await tap('weekAsk');await tap('weekClaim');
  await p.locator('dialog[open]').waitFor({state:'hidden'});
  a.equal(await p.locator('[data-do=weekAsk]').count(),0);
  a.deepEqual((await state()).weekly.claimed,['pinkloop']);
  await context.close();
  console.log('A second tab taking the last item safely closes a stale confirmation OK');
}
async function all(b){
  const {p,state,click,load,shot}=await open(b,1280,850);
  const s=G.initial();
  for(let i=0;i<12;i++)fill(s,add('2026-09-28',i*7));
  const wallet=Shop.wallet(s);
  await load(s);await click('weekly');
  for(const [n,set] of W.sets.entries()){
    if(n)await click('weekMove','1');
    a.equal(await p.locator('.week-switch h3').innerText(),set.title);
    for(const id of set.ids){
      await click('weekTry',id);await click('weekAsk',id);await click('weekClaim',id);
      await click('close');
      const current=await state();
      a.equal(current.weekly.claimed.at(-1),id);
      a.equal(G.owned(current,id),true);
      a.deepEqual(Shop.wallet(current),wallet);
      if(G.kind(id)==='furniture')a.ok(current.room.furniture[id]);
      else a.equal(current.room[G.kind(id)],id);
    }
  }
  a.equal(await p.locator('[data-do=weekAsk]').count(),0);
  a.deepEqual((await state()).weekly.claimed,W.ids);
  await click('weekCollection');await shot('all',false);
  a.equal(await p.locator('.set-choice.collected').count(),12);
  await click('close');await click('weekBack');await p.reload();
  const copy=await state();a.equal(W.status(copy,'2026-12-18').available,0);
  a.equal(copy.room.hairstyle,'silver');a.equal(copy.room.dress,'spacesuit');
  await click('dress');
  for(const id of W.categories.dress)await click('equip',id);
  await click('section','hairstyle');
  for(const id of W.categories.hairstyle)await click('equip',id);
  await click('home');await click('decorate');
  for(const id of W.categories.furniture){
    await click('equip',id);await click('rotate');await click('undo');
    a.ok((await state()).room.furniture[id]);
    await click('equip',id);await click('remove');
  }
  await p.close();console.log('Claimed and used all 36 limited items, 12 complete sets, no stars spent, furniture controls OK');
}
async function layouts(b){
  const {p,load,shot}=await open(b,1280,850);
  const s=G.initial();fill(s,'2026-12-07');
  earn(s,'2026-12-15',2,'国語');earn(s,'2026-12-17',3,'理科');earn(s,'2026-12-18',2,'算数');
  for(const id of ['silver','rocket','lilylamp'])a.ok(W.claim(s,id));
  s.study.subject='算数';s.room.hair='none';await load(s);
  const press=(act,id)=>p.locator('button[data-do="'+act+'"]'+(id===undefined?'':'[data-id="'+id+'"]')+':visible').first().evaluate(el=>el.click());
  async function check(label){
    const bad=await p.evaluate(()=>{
      const list=[],width=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>width+1)list.push(['page',document.documentElement.scrollWidth,width]);
      const elements=document.querySelectorAll('.mission-links button,.day-summary strong,.week-summary strong,.week-title,.week-section-head,.week-panel,.week-task,.week-item,.weekly-page button,.week-title span,.week-items,.set-choice,.week-grid,.week-action,.week-confirm button,.week-strip b,.week-history article,.to-week,.header');
      for(const el of elements){
        if(!el.getClientRects().length)continue;
        const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>width+1||r.width<2||el.scrollWidth>el.clientWidth+3)
          list.push([el.className||el.tagName,Math.round(r.left),Math.round(r.width),el.scrollWidth]);
      }
      for(const el of document.querySelectorAll('.week-item i>.sprite,dialog[open] .set-mini i:last-child>.sprite,.week-scene .object>.sprite,.week-scene .face-layer,.week-scene .outfit-layer')){
        const r=el.getBoundingClientRect();
        if(r.width<2||r.height<2||getComputedStyle(el).backgroundImage==='none')list.push(['sprite',el.className]);
      }
      return list;
    });
    if(bad.length)errors.push([label,bad.slice(0,3)]);
  }
  for(const [w,h] of [[320,568],[360,720],[375,812],[390,844],[430,932],[540,820],[565,835],[566,873],[680,760],[681,740],[760,820],[820,1180],[840,965],[841,980],[900,720],[1024,768],[1061,810],[1101,756],[1280,850],[1440,900]]){
    await p.setViewportSize({width:w,height:h});await check('home '+w);
    if([320,390,1280].includes(w))await shot('home-'+w);
    await press('study');await check('portal '+w);await press('weekly');await check('week '+w);
    if([320,390,841,1280].includes(w))await shot('board-'+w);
    await press('weekCollection');await check('collection '+w);
    if([320,390,1280].includes(w))await shot('collection-'+w,false);
    await press('weekSelect',8);await press('weekTry','grape');await check('try '+w);
    await press('weekAsk','grape');await check('confirmation '+w);await press('close');
    await press('weekBack');await press('daily');await check('daily '+w);await press('home');
  }
  await p.close();console.log('Checked home, tasks, previews, set selection, confirmation and study links at 20 viewport sizes');
}
(async()=>{
  const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[story(b),practice(b),rollover(b),stale(b),all(b),layouts(b)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(String(r.reason.stack));
    if(errors.length){console.error('Weekly UI failures',errors.length,JSON.stringify(errors.slice(0,15)));process.exitCode=1}
    else console.log('Weekly checks passed, no external requests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
