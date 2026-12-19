// 配布用HTMLを実際に操作し、星の獲得・おためし・受取・再開・模様替えを確認する。
const {chromium}=require('playwright');
const a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {G,L,S}=require('../scripts/load.cjs');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'tmp','play');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
const errors=[];
fs.mkdirSync(folder,{recursive:true});
const saveKey='watashi.ato1.slot1';
const seed=()=>{
  const s=G.initial();s.study.subject='国語';
  const r=S.begin(s.study,'3-kanji-read','all');
  for(const t of r.tasks){
    t.value=G.question(t).answer;G.respond(s,t);S.advance(s.study);
  }
  a.equal(G.giftInfo(s).available,G.prizes.length);
  return s;
};
async function setup(browser,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<800,offline:true,reducedMotion:'reduce',acceptDownloads:true}); require('./open-first-slot.cjs')(p);
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  p.setDefaultTimeout(6000);
  await p.goto(url);
  const target=(action,id)=>p.locator(`[data-do="${action}"]`+(id===undefined?'':`[data-id="${id}"]`)+':visible').first();
  const click=(a,id)=>target(a,id).click();
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
  const load=async s=>{await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[saveKey,s]);await p.reload()};
  const shot=(name,fullPage=true)=>p.screenshot({path:path.join(folder,name+'.png'),fullPage});
  const correct=async()=>{
    const {study}=await state(),r=S.active(study),q=L.bank[r.tasks[r.pos].qid];
    if(q.choices){
      if(await target('openChoices').count())await click('openChoices');
      await click('answer',q.choices.indexOf(q.answer));
    }else{
      for(const d of q.answer)await click('digit',d);
      await click('check');
    }
    await p.locator('.feedback.yay .star-gain').waitFor();
  };
  return {p,target,click,state,load,shot,correct};
}
async function checkPage(p,label){
  const bad=await p.evaluate(()=>{
    const report=[];
    if(document.documentElement.scrollWidth>innerWidth+1)report.push('window');
    for(const el of document.querySelectorAll('#app button,#app .item i>.sprite,#app .face-layer,#app .pin,#app .try-bar,dialog[open] .gift-meter')){
      if(!el.getClientRects().length)continue;
      const r=el.getBoundingClientRect();
      if(r.left< -1||r.right>innerWidth+1||r.width<3||r.height<3)report.push([el.className,'out of view',r.left,r.width]);
      if(el.matches('.item,.try-bar,.gift-link,.tabs button,.primary')&&el.scrollWidth>el.clientWidth+4)report.push([el.textContent,'overflow',el.scrollWidth,el.clientWidth]);
      if(el.matches('.pin,.face-layer')){
        const box=el.closest('.scene').getBoundingClientRect();
        if(r.top<box.top-1||r.right>box.right+1||r.left<box.left-1)report.push([el.className,'crop',box.top-r.top]);
      }
    }
    return report;
  });
  if(bad.length)errors.push({label,bad:bad.slice(0,5)});
}
async function practice(browser,width,height){
  const {p,target,click,state,shot,correct}=await setup(browser,width,height);
  await click('dress');await click('equip','overalls');await click('section','hairstyle');await click('equip','pony');
  await click('section','hair');await click('equip','daisy');await click('home');
  const original=await state();
  await click('dress');await click('equip','mermaid');
  a.equal(await target('claimStudy').count(),0);
  await checkPage(p,'locked dress '+width);
  await click('giftTab','furniture');await click('tryGift','bed');
  a.ok((await p.locator('.away-note').innerText()).includes('おやつの机'));
  await p.keyboard.press('Escape');a.ok(await p.locator('.closet .item[data-id="overalls"].selected').count());
  a.deepEqual((await state()).room,original.room);
  await click('home');await click('study');await click('subject','国語');
  await click('unit','3-j-word');await click('studyBegin','next-5');
  for(let i=0;i<5;i++){
    if(!i)await click('hint');
    await correct();a.equal(G.giftInfo(await state()).correct,i+1);
    if(i===4){
      await checkPage(p,'5th answer '+width);await shot('star-'+width);
      await click('gifts');await click('tryGift','apple');
      a.equal((await state()).room.dress,'overalls');
      await click('giftBack');a.equal(await p.locator('.feedback.yay').count(),1);
    }
    await click('next');
  }
  await checkPage(p,'score '+width);await shot('earned-'+width);
  a.equal(G.giftInfo(await state()).available,1);
  await click('gifts');await click('tryGift','mermaid');await checkPage(p,'dress '+width);await shot('prize-dress-'+width);
  await click('giftTab','hairstyle');await click('tryGift','braids');await checkPage(p,'hair '+width);await shot('prize-hair-'+width);
  await click('giftTab','furniture');await click('tryGift','bed');await checkPage(p,'bed '+width);await shot('prize-room-'+width);
  a.deepEqual((await state()).room,original.room);
  await click('giftTab','hairstyle');await click('tryGift','braids');
  await click('claimStudy');a.equal((await state()).room.hairstyle,'braids');a.equal((await state()).room.hair,'daisy');
  await checkPage(p,'claim '+width);await shot('gift-done-'+width);
  await click('giftBack');a.ok(await target('endReview').count());
  await click('morePractice');await correct();await click('next');
  a.equal(G.giftInfo(await state()).available,1);a.ok((await p.locator('.gift-news').innerText()).includes('クリア'));
  await shot('earned-bonus-'+width);
  await p.reload();a.equal((await state()).room.hairstyle,'braids');
  a.equal(await p.locator('.count.has-gifts').count(),1);
  await click('album');await checkPage(p,'album '+width);await click('gifts');
  await click('giftTab','furniture');await click('tryGift','bed');await click('claimStudy');await click('editGift');
  a.equal((await state()).room.furniture.table,undefined);a.ok((await state()).room.furniture.bed);
  await click('rotate');await click('undo');a.deepEqual((await state()).room.furniture.bed,[74,94]);
  await click('equip','bed');await click('remove');a.equal((await state()).room.furniture.bed,undefined);
  await click('undo');await click('home');await p.reload();
  a.equal(G.giftInfo(await state()).available,0);a.deepEqual((await state()).studyGifts,['braids','bed']);
  a.equal(await p.locator('.doll.cut-braids .face-layer').count(),1);
  a.equal(await p.locator('.doll .pin-daisy').count(),1);
  await click('parent');await click('parentTab','data');
  const [file]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const saved=G.restore(fs.readFileSync(await file.path(),'utf8'));
  a.deepEqual(saved,await state());await click('close');
  await p.close();
  console.log(width,'px: real answers, preview, two claims, bonus, undo and export');
}
async function smallPhone(browser){
  const {p,load,target,correct,state,shot}=await setup(browser,320,568);
  const tap=(act,id)=>target(act,id).tap();
  await p.goto(url+'#gifts');
  await p.locator('.gift-picker').waitFor();await tap('giftTab','furniture');await tap('tryGift','kitchen');
  a.equal(await target('claimStudy').count(),0);
  await tap('study');await tap('unit','3-m-remain');await tap('studyBegin','next-5');
  for(let i=0;i<5;i++){await correct();if(i!==4)await tap('next')}
  await tap('gifts');await tap('tryGift','petal');await shot('petal-320',false);
  a.ok(await p.locator('.try-bar').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await tap('claimStudy');a.deepEqual((await state()).studyGifts,['petal']);
  await tap('giftBack');await tap('next');await p.locator('.study-done').waitFor();
  await tap('home');await tap('dress');await tap('equip','baker');
  await tap('giftBack');a.equal((await state()).room.dress,'petal');
  const s=seed();await load(s);await tap('giftTab','furniture');await tap('tryGift','kitchen');
  await tap('claimStudy');await tap('editGift');await tap('equip','kitchen');await tap('remove');
  a.equal((await state()).room.furniture.kitchen,undefined);
  await p.close();console.log('320px: direct gift link, touch, mid-practice claim and last shelf row');
}
async function collect(browser){
  const {p,target,click,state,load,shot,correct}=await setup(browser,1320,875);
  const legacy=seed();
  delete legacy.room.hairstyle;delete legacy.studyGifts;
  await load(legacy);await click('study');await click('gifts');
  a.ok((await p.locator('.gift-balance').innerText()).includes('23'));
  for(const [i,id] of G.prizes.entries()){
    a.equal(await target('tryGift',id).count(),1);
    await click('tryGift',id);await click('claimStudy');
    const s=await state();
    a.deepEqual(s.studyGifts,G.prizes.slice(0,i+1));
    a.equal(G.giftInfo(s).available,G.prizes.length-i-1);
    if(i<G.prizes.length-1)await click('moreGifts');
  }
  await shot('trophy-award');await click('gifts','trophy');await click('wearGift');
  await click('home');await p.reload();
  a.equal(await p.locator('.trophy-plate').innerText(),'200');
  await click('study');await click('unit','3-kanji-read');await click('studyBegin','next-5');await correct();await click('home');
  a.equal(await p.locator('.trophy-plate').innerText(),'201');
  await click('dress');await click('equip','sakura');
  await click('section','hairstyle');await click('equip','buns');await shot('closet-hair');
  await click('section','hair');await click('equip','bow');await click('home');await click('decorate');
  for(const id of Object.keys(G.pieces)){
    if(!G.owned(await state(),id))continue;
    await click('equip',id);
    await click('rotate');await click('undo');
    a.ok((await state()).room.furniture[id]);
    await click('equip',id);await click('remove');
  }
  for(const id of ['bed','trophy','easel'])await click('equip',id);
  const pos=await p.locator('[data-prop="bed"]').boundingBox();
  await p.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await p.mouse.down();
  await p.mouse.move(pos.x+pos.width/2+25,pos.y+pos.height/2-23,{steps:7});await p.mouse.up();
  const moved=(await state()).room.furniture.bed;
  a.ok(moved[0]>74&&moved[1]<94);await click('undo');
  await click('home');await p.reload();await shot('new-home');
  a.deepEqual((await state()).room.furniture.bed,[74,94]);
  a.equal((await state()).room.hairstyle,'buns');
  await p.close();console.log('Legacy credit, all 23 prizes, trophy update, drag and furniture controls');
}
async function sizes(browser){
  const {p,load,shot}=await setup(browser,1100,850);
  const s=seed();G.claimStudy(s,'buns');s.room.dress='overalls';
  await load(s);
  const click=(act,id)=>p.evaluate(([act,id])=>{
    const b=document.querySelector('#app button[data-do="'+act+'"]'+(id?'[data-id="'+id+'"]':''));
    if(!b||b.disabled)throw Error('Missing '+act+' '+id);b.click();
  },[act,id]);
  for(const [w,h] of [[320,568],[360,720],[375,810],[390,844],[600,860],[680,800],[720,1024],[820,1100],[835,1112],[1000,720],[1024,768],[1280,720],[1440,900]]){
    await p.setViewportSize({width:w,height:h});await checkPage(p,'home '+w);
    await click('study');await checkPage(p,'study '+w);
    await click('gifts');
    for(const id of ['raincoat','straight','kitchen','trophy']){
      await click('giftTab',G.kind(id));await click('tryGift',id);await checkPage(p,id+' '+w);
    }
    await click('giftBack');await click('home');await click('dress');await click('section','hairstyle');
    await checkPage(p,'salon '+w);
    if([320,390,1280].includes(w))await shot('salon-'+w);
    await click('home');
  }
  await p.close();console.log('Picker, tabs and room at 13 phone, tablet and computer sizes');
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[practice(browser,390,844),practice(browser,1280,850),smallPhone(browser),collect(browser),sizes(browser)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(r.reason.stack);
    if(errors.length){console.error('Rewards UI failures:',errors.length,JSON.stringify(errors.slice(0,10)));process.exitCode=1}
    else console.log('Reward browser checks passed, no external requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
