// 日付を変えるのは一時ブラウザ内だけ。配布版のボーナス、日付変更、買い物、移行を確認する。
const {chromium}=require('playwright');
const a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {G,Shop,S,L,Daily}=require('../scripts/load.cjs');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'tmp','play');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
fs.mkdirSync(folder,{recursive:true});
const errors=[],storage='watashi.ato1',time=day=>new Date(day+'T12:00:00+09:00');
function earn(s,date,n,sub=Daily.status(s,date).focus){
  s.study.subject=sub;
  const u=S.list(s.study)[0];
  for(let i=0;i<n;i++){
    const t=S.begin(s.study,u.id,'from',1,u.questions[i%u.questions.length].id).tasks[0];
    t.value=G.question(t).answer;G.respond(s,t,'check',date);S.advance(s.study);
  }
}
async function setup(browser,width,height,date='2026-12-18',timer=false){
  const touch=width<=820;
  const p=await browser.newPage({offline:true,viewport:{width,height},timezoneId:'Asia/Tokyo',reducedMotion:'reduce',hasTouch:touch,acceptDownloads:true});
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
  p.setDefaultTimeout(10000);
  if(timer)await p.clock.install({time:new Date(date+'T23:55:00+09:00')});
  else await p.clock.setFixedTime(time(date));
  await p.goto(url);
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage);
  const load=async s=>{await p.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[storage,s]);await p.reload();
    a.equal(await p.locator('#storage-error').isVisible(),false)};
  const target=(act,id)=>p.locator(`button[data-do="${act}"]`+(id===undefined?'':`[data-id="${id}"]`)+':visible').first();
  const click=(act,id)=>touch?target(act,id).tap():target(act,id).click();
  const shot=(id,fullPage=true)=>p.screenshot({path:path.join(folder,'daily-'+id+'.png'),fullPage});
  const current=async()=>{
    const s=await state(),r=await p.locator('body[data-view="practice"]').count()?S.active(s.study):s.runs[s.selected];
    return G.question(r.tasks[r.pos]);
  };
  const answer=async()=>{
    const q=await current();
    if(q.choices){
      if(await target('openChoices').count())await click('openChoices');
      await click('answer',q.choices.indexOf(q.answer));
    }else{for(const d of q.answer)await click('digit',d);await click('check')}
    await p.locator('.feedback.yay').waitFor();
  };
  return {p,click,target,state,load,shot,answer};
}
async function mission(browser){
  const {p,click,state,answer,shot}=await setup(browser,390,844);
  await p.goto(url+'#daily');
  a.equal(await p.locator('.mission').count(),3);
  a.equal(await p.locator('.mission.complete').count(),0);
  await click('dailyStart');a.equal((await state()).study.subject,'算数');
  await click('hint');await answer();await shot('first-award');
  a.equal(Shop.wallet(await state()).balance,4);
  a.equal(await p.locator('.day-award').count(),1);
  await p.reload();await click('dailyStart');
  a.equal(await p.locator('.feedback.yay').count(),1);
  a.equal(Shop.wallet(await state()).balance,4);
  await click('next');
  for(let i=1;i<5;i++){
    await answer();
    a.equal(await p.locator('.day-award.all-clear').count(),i===4?1:0);
    await click('next');
  }
  await p.locator('.study-done').waitFor();await shot('result');
  const s=await state();a.equal(Shop.wallet(s).balance,10);a.equal(G.giftInfo(s).correct,5);
  a.equal(G.giftInfo(s).available,1);
  await click('daily');a.equal(await p.locator('.mission.complete').count(),3);
  a.equal(await p.locator('.stamped').count(),1);
  await click('shop');await click('tryProduct','panda');await click('checkout');await click('buy','panda');
  await click('shopBack');a.equal(await p.locator('.mission.complete').count(),3);
  await click('dailyBack');a.ok(await p.locator('.study-done').count());
  await click('home');await click('shop');await click('wallet');
  a.deepEqual(await p.locator('.star-sources .coin').allInnerTexts(),['5','5','0']);
  a.deepEqual(await p.locator('.checkout-sum .coin').allInnerTexts(),['10','10','0']);
  await click('close');await click('shopBack');
  await p.reload();a.equal(Shop.wallet(await state()).balance,0);
  a.equal((await state()).room.dress,'panda');await p.close();
  console.log('Real daily set, hints, mid-answer reload, 5+5 stars, purchase and return to results OK');
}
async function midnight(browser){
  const {p,click,state,load,answer,shot}=await setup(browser,1180,860,'2026-12-31',true);
  const s=G.initial();
  for(let i=26;i<=31;i++)earn(s,'2026-12-'+i,3);
  await load(s);await click('daily');
  a.equal(await p.locator('time').getAttribute('datetime'),'2026-12-31');
  a.equal(await p.locator('.stamped').count(),6);
  const old=Shop.wallet(await state()).balance;
  await p.clock.fastForward(6*60*1000);
  a.equal(await p.locator('time').getAttribute('datetime'),'2027-01-01');
  a.equal(await p.locator('.mission.complete').count(),0);
  a.ok((await p.locator('.run-title h2').innerText()).includes('きのうまで'));
  a.equal(Shop.wallet(await state()).balance,old);
  await click('dailyStart');await answer();
  a.ok((await p.locator('.day-award').innerText()).includes('7日れんぞく'));
  a.equal(Shop.wallet(await state()).balance,old+11);
  await click('home');await click('daily');await shot('new-year');
  a.equal(await p.locator('.stamped').count(),7);
  await click('monthMove','-1');a.ok((await p.locator('.month-top h2').innerText()).includes('12月'));
  await click('dayInfo','2026-12-26');
  a.ok((await p.locator('.calendar-detail p').innerText()).includes('12月26日'));
  await click('monthMove','1');await click('home');
  await p.clock.fastForward(48*60*60*1000);
  await click('daily');
  a.equal(await p.locator('time').getAttribute('datetime'),'2027-01-03');
  a.equal(await p.locator('.stamped').count(),0);a.ok((await p.locator('.run-title').innerText()).includes('7日'));
  a.equal(Shop.wallet(await state()).balance,old+11);
  await p.close();console.log('Open at Tokyo midnight, New Year, 7th bonus, monthly history, missed day OK');
}
async function goalAndStory(browser){
  const {p,state,load,click,shot,answer}=await setup(browser,1050,830,'2026-12-17');
  const legacy=G.initial();earn(legacy,'2026-12-10',4);delete legacy.daily;
  legacy.shop.goal='ink';await load(legacy);
  a.equal(await p.locator('.shop-door .coin').innerText(),'4');
  await click('start');await answer();await shot('story');
  const s=await state();
  a.equal(Shop.wallet(s).balance,7);a.equal(G.giftInfo(s).correct,4);
  await p.locator('.ready-goal').click();
  await click('checkout');await click('buy','ink');await click('shopBack');
  await p.locator('.feedback.yay').waitFor();await click('next');await click('explain');await click('next');await click('skip');await click('skipOk');
  await click('home');await click('daily');
  a.equal(Daily.status(await state(),'2026-12-17').correct,1);
  await click('home');await click('parent');await shot('parent',false);
  await click('parentTab','data');
  const [download]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const saved=fs.readFileSync(await download.path()),before=await state();
  a.deepEqual(G.restore(saved.toString()),before);
  const fresh=await setup(browser,390,844,'2026-12-17');
  await fresh.click('parent');await fresh.click('parentTab','data');fresh.p.once('dialog',d=>d.accept());
  await fresh.p.locator('#take-in').setInputFiles({name:'daily.json',mimeType:'application/json',buffer:saved});
  await fresh.p.locator('#overlay').waitFor({state:'hidden'});
  a.deepEqual(await fresh.state(),before);
  a.equal(await fresh.p.locator('.shop-door .coin').innerText(),'2');
  await fresh.p.close();await p.close();
  console.log('Old wallet, story-only missions, overshooting a goal, skip, explanation, export to a new browser OK');
}
async function week(browser){
  const {p,state,click,answer,load}=await setup(browser,375,812,'2026-12-18',true);
  const sample=G.initial();sample.study.grade=4;sample.study.size=10;await load(sample);
  const balances=[4,9,16,21,26,31,42,47];
  for(const [i,balance] of balances.entries()){
    if(i)await p.clock.fastForward(24*60*60*1000);
    await click('daily');
    const day='2026-12-'+(18+i);
    a.equal(await p.locator('time').getAttribute('datetime'),day);
    a.equal(await p.locator('.mission.complete').count(),0);
    await click('dailyStart');
    const current=(await state()).study;
    a.equal(current.size,10);a.equal(current.grade,4);
    a.equal(S.active(current).tasks.length,5);a.equal(S.active(current).pos,i<4?0:1);
    await answer();await click('next');await click('home');await p.reload();
    const s=await state();
    a.equal(Shop.wallet(s).balance,balance);a.equal(Daily.status(s,day).streak,i+1);
    a.equal(await p.locator('.day-summary em').innerText(),'2/3');
  }
  await click('daily');a.equal(await p.locator('.stamped').count(),1);
  a.deepEqual(await p.locator('.stamp-row small').allTextContents(),['8日','9日','10日','11日','12日','13日','14日']);
  await click('shop');await click('wallet');
  a.deepEqual(await p.locator('.star-sources .coin').allInnerTexts(),['8','24','15']);
  await p.close();console.log('8 days of real grade 4 practice, resume, daily rotation, 2nd week, 8+24+15 stars OK');
}
async function practiceAtMidnight(browser){
  const {p,state,click}=await setup(browser,360,780,'2028-02-28',true);
  await click('study');await click('unit','3-m-times');await click('studyBegin','next-5');
  const r=S.active((await state()).study);
  const q=G.question(r.tasks[0]);for(const n of q.answer)await click('digit',n);
  await p.clock.fastForward(6*60*1000);
  a.equal(await p.locator('.num-answer output').innerText(),q.answer);
  await click('check');await click('home');await click('daily');
  a.equal(await p.locator('time').getAttribute('datetime'),'2028-02-29');
  a.deepEqual(Object.keys((await state()).daily.days),['2028-02-29']);
  await p.close();console.log('Unfinished typed answer on leap day survives midnight OK');
}
async function paused(browser){
  const {p,click,state,load,target}=await setup(browser,760,1024);
  const s=G.initial(),started=S.begin(s.study,'','next',10);
  const blocked=L.bank[started.tasks[0].qid].unitId;
  s.study.paused=[blocked];await load(s);await click('daily');
  a.match(await target('dailyStart').innerText(),/算数の単元へ/);
  await click('dailyStart');await p.locator('.study-page').waitFor();
  a.deepEqual(S.active((await state()).study),started);
  await click('home');s.study.paused=S.list(G.initial().study).map(u=>u.id);
  await load(s);await click('daily');await click('dailyStart');
  a.equal((await state()).study.subject,'理科');
  await click('home');s.study.paused=L.units.filter(u=>u.grade===3).map(u=>u.id);
  await load(s);await click('daily');
  a.equal(await target('dailyStart').count(),0);
  a.match(await p.locator('.mission-explain').innerText(),/お休み中/);
  await p.close();console.log('Paused units, paused subject, whole grade paused: no overwrite or blocked questions OK');
}
async function screens(browser){
  const {p,load,shot}=await setup(browser,1280,850);
  const seed=G.initial();
  for(const i of [1,2,4,7,8,9,10,12,13,14,15,16,17,18])earn(seed,'2026-12-'+String(i).padStart(2,'0'),i%3===0?3:5);
  seed.study.subject='算数';
  for(const id of ['rainbow','lavender','unicorn']){
    a.ok(Shop.buy(seed,id));G.previewGift(seed.room,id);
  }
  seed.room.hair='daisy';seed.shop.goal='cloudbed';await load(seed);
  const press=act=>p.locator('#app button[data-do="'+act+'"]').first().evaluate(el=>el.click());
  async function check(label){
    const details=await p.evaluate(()=>{
      const bad=[],w=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>w+1)bad.push(['screen',w,document.documentElement.scrollWidth]);
      for(const el of document.querySelectorAll('.daily-entry,.daily-progress,.day-summary,.daily-columns,.mission h3,.stamp-row li,.calendar-day,.daily-page button,.shop-link,.day-title,.run-title,.day-meter,.mission-score,.day-card')){
        if(!el.getClientRects().length)continue;
        const rect=el.getBoundingClientRect();
        if(rect.width<2||rect.height<2||rect.left< -1||rect.right>w+1||el.scrollWidth>el.clientWidth+3)bad.push([el.className,rect.x,Math.round(rect.width),el.scrollWidth]);
      }
      return bad;
    });
    if(details.length)errors.push([label,details.slice(0,4)]);
  }
  for(const [width,height] of [[320,568],[360,720],[375,812],[390,844],[430,932],[540,820],[654,855],[680,760],[681,900],[768,1024],[820,1180],[821,980],[900,720],[1024,768],[1280,850],[1440,900]]){
    await p.setViewportSize({width,height});await check('home '+width);
    if([1280,390,320].includes(width))await shot('home-'+width);
    await press('daily');await check('daily '+width);
    if([1280,390,320,821].includes(width))await shot('board-'+width);
    await press('home');await press('study');await check('study '+width);await press('home');
  }
  await p.close();console.log('Home, daily calendar, lesson list and goals in 16 sizes OK');
}
(async()=>{
 const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
 try{
  const jobs=[mission(b),midnight(b),goalAndStory(b),practiceAtMidnight(b),week(b),paused(b),screens(b)];
  for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(String(r.reason.stack));
  if(errors.length){console.error('Daily UI failures',errors.length,JSON.stringify(errors.slice(0,15)));process.exitCode=1}
  else console.log('Daily checks passed, no external requests');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
