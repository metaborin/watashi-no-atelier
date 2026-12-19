// 端末の時計や保存データに触れず、一時ブラウザの配布版で学習から受け取りまで確認。
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const {G,Shop,Weekly,Monthly:M}=require('../scripts/load.cjs');
const {url,errors,earn,setup}=require('./mission-browser.cjs');
const open=(b,w,h,date='2026-12-18',timer=false)=>setup(b,w,h,date,timer,'month');
const pad=n=>String(n).padStart(2,'0');
function fill(s,key){
  for(let i=0;i<7;i++)earn(s,key+'-'+pad(i+1),5,['国語','算数','理科','社会'][i%4]);
}
async function sevenDays(b){
  const {p,click,target,state,shot,answer}=await open(b,390,844,'2026-12-12',true);
  await p.goto(url+'#monthly');
  a.equal(await p.locator('.month-task.achieved').count(),0);
  await click('seasonShow');await click('seasonMove','1');await click('seasonTry','plum');
  a.equal(await target('seasonAsk').count(),0);
  await click('seasonBack');
  const claimed=[];
  for(let i=0;i<7;i++){
    if(i)await p.clock.fastForward(86400000);
    await click('daily');await click('dailyStart');
    for(let j=0;j<(i===6?1:5);j++){
      if(i===0&&j===0)await click('hint');
      await answer();
      const award=(i===3&&j===4?'santa':i===5&&j===4?'evergreen':i===6?'xmastree':'');
      a.equal(await p.locator('.season-alert').count(),award?1:0);
      if(award){
        const before=await state();
        if(i===6)await shot('seventh-day');
        await click('monthly');
        a.equal(await p.locator('.month-task.achieved').count(),claimed.length+1);
        if(i===6)await shot('perfect-phone');
        await click('seasonTry',award);await click('seasonAsk',award);
        if(i===3){
          await click('close');a.deepEqual(await state(),before);
          await click('seasonAsk',award);
          await target('seasonClaim',award).evaluate(el=>{el.click();el.click()});
        }else await click('seasonClaim',award);
        await p.locator('.season-received[open]').waitFor();
        if(i===6)await shot('receipt',false);
        await click('seasonBack');await p.locator('.feedback.yay').waitFor();
        const after=await state();claimed.push(award);
        a.deepEqual(after.monthly.claimed,claimed);
        a.deepEqual(after.study,before.study);a.deepEqual(Shop.wallet(after),Shop.wallet(before));
        a.deepEqual(after.weekly,before.weekly);
      }
      await click('next');
    }
    if(i<6)await p.locator('.study-done').waitFor();
    await click('home');
  }
  await p.reload();a.equal(await p.locator('.week-item.mine').count(),3);
  const s=await state(),d=M.status(s,'2026-12-18');
  a.equal(d.month.correct,31);a.equal(d.month.days,7);a.equal(d.stickers,1);a.equal(d.available,0);
  a.equal(s.room.dress,'santa');a.equal(s.room.hairstyle,'evergreen');a.ok(s.room.furniture.xmastree);
  a.ok(Weekly.status(s,'2026-12-18').available>0);
  await click('seasonHistory');a.equal(await p.locator('.season-stamp.won').count(),1);
  await p.close();console.log('Phone: 31 real questions on 7 days, all goals and Christmas set, cancellation, double tap, return and reload OK');
}
async function newYear(b){
  const {p,load,state,click,shot,target}=await open(b,1120,845,'2026-12-31',true);
  const seed=G.initial();fill(seed,'2025-04');fill(seed,'2026-12');await load(seed);
  await click('monthly');await click('seasonTry','santa');await click('seasonAsk','santa');
  await p.clock.fastForward(6*60*1000);
  a.equal(await p.locator('dialog[open]').count(),0);a.deepEqual(await state(),seed);
  a.match(await p.locator('.week-title>span').innerText(),/1月1日 〜 1月31日/);
  a.equal(await p.locator('.week-ratio').innerText(),'0 / 3');
  await click('seasonAsk','santa');await click('seasonClaim','santa');await click('close');
  await click('seasonSelect',0);await click('seasonTry','plum');
  a.equal(await target('seasonAsk').count(),0);
  await click('seasonHistory');
  await click('seasonYear','2026');await shot('previous-year',false);
  a.equal(await p.locator('.season-stamp.won').count(),1);
  await click('seasonYear','2025');await click('seasonSelect',3);
  await click('seasonTry','swing');await click('seasonAsk','swing');await click('seasonClaim','swing');
  await click('close');await click('seasonBack');
  await click('parent');await click('parentTab','data');
  const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const data=fs.readFileSync(await dl.path()),before=await state();
  const fresh=await open(b,375,812,'2027-01-01');
  await fresh.click('parent');await fresh.click('parentTab','data');fresh.p.once('dialog',d=>d.accept());
  await fresh.p.locator('#take-in').setInputFiles({name:'seasons.json',mimeType:'application/json',buffer:data});
  await fresh.p.locator('#overlay').waitFor({state:'hidden'});await fresh.p.reload();
  a.deepEqual(await fresh.state(),before);
  const d=M.status(before,'2027-01-01');
  a.equal(d.seasons[0].available,0);a.equal(d.seasons[3].available,2);a.equal(d.seasons[11].available,2);
  a.equal(d.stickers,2);
  await fresh.click('monthly');await fresh.click('seasonSelect',3);
  await fresh.p.close();await p.close();
  console.log('Open across New Year, unclaimed awards stay with their months, album navigation, transfer to new phone OK');
}
async function story(b){
  const {p,click,load,state,shot,answer}=await open(b,1024,768,'2028-02-29');
  const s=G.initial();
  for(const [date,n,sub] of [[1,4,'国語'],[6,5,'理科'],[9,6,'社会'],[14,5,'算数'],[21,4,'算数'],[25,5,'理科']])
    earn(s,'2028-02-'+pad(date),n,sub);
  await load(s);await click('monthly');
  a.match(await p.locator('.week-title>span').innerText(),/2月29日/);
  await click('start');await click('hint');await answer();
  await p.locator('.season-alert').waitFor();await shot('triple');
  const before=await state();a.equal(M.status(before,'2028-02-29').available,3);
  await click('monthly');await click('seasonTry','icicle');await click('seasonAsk','icicle');await click('seasonClaim','icicle');
  await click('seasonBack');await p.locator('.feedback.yay').waitFor();
  a.deepEqual((await state()).runs,before.runs);await click('next');await click('home');
  await click('album');await click('monthly');await click('seasonBack');await click('dress');
  await click('equip','flake');await click('seasonAsk','flake');await click('seasonClaim','flake');
  await click('seasonBack');await click('undo');
  a.ok(G.owned(await state(),'flake'));a.notEqual((await state()).room.dress,'flake');
  await click('equip','flake');await click('home');await click('decorate');await click('equip','igloo');
  a.ok(await p.locator('.week-hidden').count());
  await click('seasonAsk','igloo');await click('seasonClaim','igloo');await click('seasonBack');
  await click('rotate');await click('undo');await click('equip','igloo');await click('remove');await click('home');
  a.ok(!(await state()).room.furniture.igloo);
  await click('monthly');await click('seasonUse','set');await p.reload();
  const after=await state();
  a.equal(after.room.dress,'flake');a.equal(after.room.hairstyle,'icicle');a.ok(after.room.furniture.igloo);
  a.deepEqual(Shop.wallet(before),Shop.wallet(after));a.deepEqual(before.weekly,after.weekly);
  await p.close();console.log('Leap day, 3 goals on 1 story answer, return, album, editor, undo and whole-set use OK');
}
async function midnight(b){
  const {p,load,state,click,answer,shot}=await open(b,360,780,'2027-01-31',true);
  const s=G.initial();earn(s,'2027-01-10',29,'国語');await load(s);
  await click('monthly');await click('weekSubject','算数');
  await click('unit','3-m-times');await click('studyBegin','next-5');await answer();
  await p.clock.fastForward(6*60*1000);
  await click('monthly');
  a.equal(await p.locator('.week-switch h3').innerText(),'お正月');
  a.match(await p.locator('.week-title>span').innerText(),/2月28日/);
  a.equal(await p.locator('.week-ratio').innerText(),'0 / 3');
  await click('seasonBack');await click('next');
  for(let j=0;j<4;j++){await answer();await click('next')}
  await click('monthly');await shot('carryover');
  a.equal(await p.locator('.week-switch h3').innerText(),'雪まつり');
  a.equal(M.status(await state(),'2027-02-01').month.correct,4);
  await p.locator('.week-shortcut[data-do="seasonCollection"]').tap();
  a.equal(await p.locator('.set-choice.pending').count(),1);
  await click('seasonSelect',0);await click('seasonTry','plum');
  await click('seasonAsk','plum');await click('seasonClaim','plum');await click('seasonBack');
  await p.locator('.study-done').waitFor();
  a.deepEqual((await state()).monthly.claimed,['plum']);
  await p.close();console.log('Phone: subject link, January alert across midnight, February results, prior month shortcut and claim OK');
}
async function allItems(b){
  const {p,state,load,click,shot}=await open(b,1280,850,'2026-12-31');
  const s=G.initial();for(let i=1;i<=12;i++)fill(s,'2026-'+pad(i));
  await load(s);await click('monthly');await click('seasonHistory');
  a.equal(await p.locator('.season-stamp.won').count(),12);await shot('all-stickers',false);
  await click('seasonSelect',0);
  const wallet=Shop.wallet(s);
  for(const [n,set] of M.sets.entries()){
    if(n)await click('seasonMove','1');
    a.equal(await p.locator('.week-switch h3').innerText(),set.title);
    for(const id of set.ids){
      await click('seasonTry',id);await click('seasonAsk',id);await click('seasonClaim',id);await click('close');
      const current=await state();
      a.equal(current.monthly.claimed.at(-1),id);
      a.equal(G.owned(current,id),true);a.deepEqual(Shop.wallet(current),wallet);
      if(G.kind(id)==='furniture')a.ok(current.room.furniture[id]);
      else a.equal(current.room[G.kind(id)],id);
    }
  }
  a.deepEqual((await state()).monthly.claimed,M.ids);
  await click('seasonCollection');await shot('all-sets',false);
  a.equal(await p.locator('.set-choice.collected').count(),12);
  await click('close');await click('seasonBack');await p.reload();
  a.equal(M.status(await state(),'2026-12-31').available,0);
  await click('dress');
  for(const id of M.categories.dress)await click('equip',id);
  await click('section','hairstyle');
  for(const id of M.categories.hairstyle)await click('equip',id);
  await click('home');await click('decorate');
  for(const id of M.categories.furniture){
    await click('equip',id);await click('rotate');await click('undo');
    a.ok((await state()).room.furniture[id]);
    await click('equip',id);await click('remove');
  }
  // お話・単元・週の分もそろうと、ずかんの数が３けたになる。
  const full=await state();
  full.gifts=Object.keys(G.rewards);
  for(const id of G.prizes)a.ok(G.claimStudy(full,id));
  for(const id of Weekly.ids)a.ok(Weekly.claim(full,id));
  await p.setViewportSize({width:320,height:568});await load(full);
  a.equal(await p.locator('.count b').innerText(),'118');
  a.ok(await p.locator('.header').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await p.close();
  console.log('Every seasonal item and sticker, 12 collections, room arrangement, undo, reload, no stars spent OK');
}
async function tabs(b){
  const context=await b.newContext({offline:true,viewport:{width:1050,height:830},timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
  const {p,load,state,click}=await setup(b,1050,830,'2026-12-18',false,'month',context);
  const s=G.initial();earn(s,'2026-12-10',30,'算数');await load(s);
  const other=await context.newPage(); require('./open-first-slot.cjs')(other);other.setDefaultTimeout(10000);
  other.on('pageerror',e=>errors.push(e.stack));
  await other.goto(url+'#monthly');
  await click('monthly');await click('seasonTry','santa');await click('seasonAsk','santa');
  const tap=act=>other.locator('[data-do="'+act+'"][data-id="evergreen"]').click();
  await tap('seasonTry');await tap('seasonAsk');await tap('seasonClaim');
  await p.locator('dialog[open]').waitFor({state:'hidden'});
  a.equal(await p.locator('[data-do=seasonAsk]').count(),0);
  a.deepEqual((await state()).monthly.claimed,['evergreen']);
  await context.close();console.log('Stale seasonal claim closed after another tab uses the same award OK');
}
async function layouts(b){
  const {p,load,shot,target}=await open(b,1280,850);
  const s=G.initial();
  for(const i of [2,4,7,9,11]){
    fill(s,'2026-'+pad(i));
    if(i!==11)for(const id of M.sets[i-1].ids)a.ok(M.claim(s,id));
  }
  for(const [d,n,sub] of [[2,4,'国語'],[5,4,'算数'],[6,4,'社会'],[8,3,'理科'],[9,2,'算数'],[16,4,'国語'],[17,1,'社会'],[18,1,'理科']])
    earn(s,'2026-12-'+pad(d),n,sub);
  s.study.subject='算数';s.room.hair='none';await load(s);
  const press=(act,id)=>target(act,id).evaluate(el=>el.click());
  async function check(label){
    const bad=await p.evaluate(()=>{
      const list=[],width=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>width+1)list.push(['page',document.documentElement.scrollWidth,width]);
      const elements=document.querySelectorAll('.mission-links,.mission-entry,.mission-copy strong,.header,.week-title,.season-plan,.month-task,.monthly-page button,.week-panel,.week-section-head,.week-goal,.week-action,.week-items,.season-stamp,.set-choice,.season-year,.week-confirm .confirm,.other-season,.month-dates');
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
    await press('monthly');await check('month '+w);
    if([320,390,841,1280].includes(w))await shot('board-'+w);
    await press('seasonHistory');await check('album '+w);
    if([320,390,1280].includes(w))await shot('album-'+w,false);
    await press('close');await press('seasonCollection');await check('collection '+w);
    if([320,390,1280].includes(w))await shot('collection-'+w,false);
    await press('seasonSelect',10);await press('seasonTry','autumnseat');await check('try '+w);
    await press('seasonAsk','autumnseat');await check('confirmation '+w);await press('close');
    await press('seasonBack');await press('study');await check('portal '+w);
    await press('monthly');await press('seasonBack');await press('home');
  }
  await p.close();console.log('Monthly home, tasks, album, previews, set selection, confirmation and study links at 20 viewport sizes OK');
}
(async()=>{
  const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[story(b),sevenDays(b),newYear(b),midnight(b),tabs(b),allItems(b),layouts(b)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(String(r.reason.stack));
    if(errors.length){console.error('Monthly UI failures',errors.length,JSON.stringify(errors.slice(0,15)));process.exitCode=1}
    else console.log('Monthly checks passed, no external requests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
