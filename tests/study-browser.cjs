// 配布版をオフラインの一時ブラウザで開き、学年・教科・単元の選択から採点までを確認。
const {chromium}=require('playwright');
const a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {L,G}=require('../scripts/load.cjs');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'tmp','play');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
const errors=[];
fs.mkdirSync(folder,{recursive:true});
async function open(browser,w=390,h=844){
  const p=await browser.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:'reduce',hasTouch:w<800,acceptDownloads:true}); require('./open-first-slot.cjs')(p);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
  p.setDefaultTimeout(6500);
  await p.goto(url);
  const target=(act,id)=>p.locator(`button[data-do="${act}"]`+(id===undefined?'':`[data-id="${id}"]`)).first();
  const click=(act,id)=>target(act,id).click();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('watashi.ato1.slot1')));
  const shot=(name,fullPage=true)=>p.screenshot({path:path.join(folder,name+'.png'),fullPage});
  const choose=async(id,length='next-5')=>{
    const u=L.byId[id];
    await click('studyGrade',u.grade);await click('subject',u.subject);
    await click('unit',id);if(length)await click('studyBegin',length);
  };
  const current=async()=>{
    const s=(await state()).study,r=s.runs[s.current];return L.bank[r.tasks[r.pos].qid];
  };
  const correct=async()=>{
    const q=await current();
    if(q.choices){
      if(await target('openChoices').count())await click('openChoices');
      await click('answer',q.choices.indexOf(q.answer));
    }else{
      for(const d of q.answer)await click('digit',d);
      await click('check');
    }
    await target('next').waitFor();
  };
  return {p,click,target,choose,state,current,shot,correct};
}
async function checkLayouts(browser){
  const {p,click,shot}=await open(browser,1280,850);
  await click('study');
  for(const width of [320,360,390,600,681,768,820,900,1024,1280,1440]){
    const height=width<370?620:width<680?844:width<1000?1024:850;
    await p.setViewportSize({width,height});
    await click('home');
    const home=await p.evaluate(()=>{
      const bad=[];
      for(const b of document.querySelectorAll('.actions button')){
        const rect=b.getBoundingClientRect();
        if(b.scrollWidth>b.clientWidth+3)bad.push(b.textContent+' overflow');
        for(const x of b.querySelectorAll('b,small')){
          const r=x.getBoundingClientRect();
          if(r.left<rect.left||r.right>rect.right)bad.push(x.textContent);
        }
      }
      return bad;
    });
    if(home.length)errors.push({width,home});
    await click('study');
    if([320,390,768,1280].includes(width)){
      await click('studyGrade',3);await click('subject','算数');await shot('catalog-'+width,false);
    }
    for(const gr of [3,4]){
      await click('studyGrade',gr);
      for(const sub of G.subjectNames){
        await click('subject',sub);
        const report=await p.evaluate(()=>{
          const items=document.querySelectorAll('.unit-card');
          const bad=[];
          for(const el of document.querySelectorAll('.course, .unit-card, .mix-actions button, .grade-select button, .unit-info')){
            const r=el.getBoundingClientRect();
            if(r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+3)bad.push(el.innerText);
          }
          return {n:items.length,bad,over:document.documentElement.scrollWidth>innerWidth};
        });
        a.equal(report.n,L.units.filter(u=>u.grade===gr&&u.subject===sub).length);
        if(report.bad.length||report.over)errors.push({width,gr,sub,report});
      }
    }
  }
  await p.close();
  console.log('All 8 catalogs and home, 320–1440 px');
}
async function handsOn(browser){
  const {p,click,target,choose,state,current,shot,correct}=await open(browser);
  await click('start');await click('hint');await click('home');
  const initial=await state();
  await click('study');await click('studyGrade',4);await click('subject','算数');
  await p.locator('#unit-search').fill('分度器');
  a.equal(await p.locator('.unit-card:visible').count(),1);
  await click('unit','4-m-angle');await shot('choose-angle');
  await click('studyBegin','next-5');await shot('angle');
  await p.keyboard.press('9');await p.keyboard.press('Enter');await p.locator('.again').waitFor();
  await correct();await click('next');await click('digit',4);
  await p.reload();await click('study');await click('courseResume','4-m-angle');
  a.equal(await p.locator('.num-answer output').innerText(),'4');
  await click('digit','erase');await correct();await click('next');
  await click('catalog');await choose('3-kanji-write',null);
  await p.locator('.drill-grid summary').click();await shot('kanji-select');
  await click('one','3-kanji-write-15');
  a.equal(await p.locator('.option').count(),0);
  const pad=p.locator('canvas.practice-pad'),r=await pad.boundingBox();
  await p.mouse.move(r.x+r.width*.3,r.y+r.height*.25);
  await p.mouse.down();await p.mouse.move(r.x+r.width*.8,r.y+r.height*.7,{steps:5});await p.mouse.up();
  const hasInk=()=>pad.evaluate(el=>el.getContext('2d').getImageData(0,0,448,448).data.some(v=>v));
  a.ok(await hasInk());await click('erasePad');a.ok(!await hasInk());
  await p.touchscreen.tap(r.x+10,r.y+19);a.ok(await hasInk());
  await click('hint');a.ok(await hasInk());await click('hint');await shot('handwriting');
  await correct();a.ok(await hasInk());
  a.equal(await p.locator('.practice-pad.model').innerText(),(await current()).answer);
  await click('next');await shot('kanji-results');
  await click('endReview');a.equal((await current()).id,'3-kanji-write-15');await correct();await click('next');
  a.equal(await target('endReview').count(),0);
  await click('catalog');await click('studyGrade',4);await click('subject','算数');
  await click('unit','4-m-angle');await p.locator('dialog[open] [data-do="courseResume"]').click();
  for(let i=2;i<5;i++){await correct();await click('next')}
  await shot('results');
  await click('endReview');a.equal((await current()).id,'4-m-angle-0');
  await correct();await click('next');await click('catalog');
  await choose('4-p-pref',null);await p.locator('.drill-grid summary').click();await click('one','4-p-pref-12');
  await shot('map-tokyo');a.equal((await current()).answer,'東京都');
  await click('explain');await click('next');await click('catalog');
  await click('mixReview');a.equal((await current()).id,'4-p-pref-12');await correct();await click('next');await click('catalog');
  await click('mix');
  const run=(await state()).study.runs['4-mix-社会'];
  a.equal(new Set(run.tasks.map(t=>L.bank[t.qid].unitId)).size,5);
  await click('home');await click('parent');await shot('progress');
  await click('parentTab','settings');
  const paused=p.locator('input[data-unit-setting="4-p-pref"]');
  await paused.evaluate(el=>el.click());
  await click('parentTab','data');
  const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const snapshot=await state(),exported=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  a.deepEqual(exported,snapshot);
  a.deepEqual(initial.runs,snapshot.runs);a.deepEqual(initial.room,snapshot.room);
  a.equal(snapshot.study.log.filter(x=>x.status==='solo').length,7);
  await click('close');await click('study');a.equal(await target('unit','4-p-pref').count(),0);
  await click('home');await click('parent');await click('parentTab','data');
  p.on('dialog',d=>d.accept());
  const importFile=async data=>{
    await p.locator('#take-in').setInputFiles({name:'record.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await p.locator('#overlay:not([open])').waitFor({state:'attached'});
  };
  delete initial.study;await importFile(initial);
  const migrated=await state();
  a.equal(migrated.study.turn,0);a.deepEqual(migrated.runs,initial.runs);
  await click('parent');await click('parentTab','data');await importFile(exported);
  a.deepEqual((await state()).study,snapshot.study);
  await click('study');await click('courseResume','4-mix-社会');
  await p.close();
  console.log('Handwriting, keyboard, retry, independent progress, pause, import old/current records');
}
async function allQuestions(browser,grade){
  const {p,click,shot}=await open(browser,grade===3?320:360,780);
  await click('study');await click('studyGrade',grade);
  let total=0;
  for(const subject of G.subjectNames){
    await click('subject',subject);
    for(const u of L.units.filter(u=>u.grade===grade&&u.subject===subject)){
      const report=await p.evaluate(({id,questions})=>{
        const bad=[];
        function click(act,arg){
          const b=document.querySelector('button[data-do="'+act+'"]'+(arg===undefined?'':'[data-id="'+arg+'"]'));
          if(!b||b.disabled)throw Error(id+' / '+act+' '+arg);
          b.click();
        }
        click('unit',id);
        click('studyBegin',questions.length>10?document.querySelector('dialog[open] [data-id^="all-"]').dataset.id:questions.length>5?'next-10':'next-5');
        function layout(qid){
          if(document.documentElement.scrollWidth>innerWidth+1)bad.push([qid,'body width']);
          for(const el of document.querySelectorAll('#app .option,#app .lesson-figure, #app .fig-table, #app .num-answer, #app .key, #app .next, #app .sheet h2, #app .feedback, #app .scoreboard')){
            const r=el.getBoundingClientRect();
            if(r.left< -1||r.right>innerWidth+1||r.width<1||el.scrollWidth>el.clientWidth+4)bad.push([qid,el.className,Math.ceil(r.width),el.scrollWidth]);
          }
        }
        for(const q of questions){
          const item=document.querySelector('.lesson');
          if(!item||document.querySelector('.feedback'))throw Error('Missing question '+q.id);
          if(document.querySelector('[data-do="openChoices"]'))click('openChoices');
          if(q.type&&!item.querySelector('[data-figure="'+q.type+'"]'))throw Error('Missing diagram '+q.id);
          if(q.noRuby&&item.querySelector('ruby'))throw Error('Reading leaked '+q.id);
          layout(q.id);
          if(q.option>=0)click('answer',q.option);
          else{for(const d of q.answer)click('digit',d);click('check')}
          if(!item||!document.querySelector('.feedback.yay'))throw Error('Answer did not pass '+q.id);
          layout(q.id+' feedback');
          click('next');
        }
        layout(id+' finish');
        const score=Number(document.querySelector('.scoreboard b')?.innerText);
        if(score!==questions.length)throw Error('Score '+id+' '+score);
        click('catalog');
        return bad;
      },{id:u.id,questions:u.questions.map(q=>({id:q.id,answer:q.answer,option:q.choices?.indexOf(q.answer)??-1,type:q.figure?.type,noRuby:q.noRuby}))});
      if(report.length)errors.push([u.id,report.length,...report.slice(0,2)]);
      total+=u.questions.length;
    }
    await p.reload();await click('study');
    console.log(grade,subject,total,'questions cumulatively');
  }
  const count=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('watashi.ato1.slot1')).study.stats).length);
  a.equal(count,total);
  await shot('catalog-done-'+grade,false);await p.close();
}
async function visuals(browser){
  const {p,click,choose,shot}=await open(browser,1080,820);
  await click('study');
  for(const [id,name] of [['3-m-clock','clock'],['3-m-beads','abacus'],['3-m-fraction','fractions'],['4-m-line','linegraph'],['4-m-table','table'],['3-p-maps','directions'],['4-p-pref','japan'],['3-j-story','story'],['4-j-report','report'],['4-s-body','science']]){
    await choose(id);await shot('exercise-'+name);await click('catalog');
  }
  await p.setViewportSize({width:375,height:820});
  for(const [id,name] of [['3-m-compare','twobars'],['4-m-compare','twolines'],['4-m-axis','axis'],['4-m-tiles','tiles'],['3-m-story','tape'],['4-s-networks','circuit'],['4-s-sky','sky'],['3-s-toys','magnet'],['4-s-records','observations']]){
    await choose(id);await shot('exercise-'+name);await click('catalog');
  }
  await p.close();
}
async function links(browser){
  const {p,click,state}=await open(browser,1024,768);
  await p.goto(url+'#study');await p.locator('.study-page').waitFor();
  for(const u of L.units){
    await p.goto(url+'#unit-'+u.id);
    await p.waitForFunction(name=>document.querySelector('dialog[open] #modal-title')?.textContent===name,u.name);
    a.equal(await p.locator('#modal-title').innerText(),u.name);
    a.equal(await p.locator('.course[aria-pressed=true] b').innerText(),u.subject);
  }
  await click('close');await p.goto(url+'#unit-3-m-remain');
  await p.locator('dialog[open]').waitFor();
  await click('studyBegin','next-5');
  a.equal((await state()).study.current,'3-m-remain');
  await p.goto(url+'#unit-no-such-lesson');await p.locator('.home-scene').waitFor();
  await p.close();console.log(L.units.length,'direct lesson links');
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const checks=[handsOn(browser),checkLayouts(browser),visuals(browser),links(browser)];
    if(!process.env.ATELIER_QUICK)checks.push(allQuestions(browser,3),allQuestions(browser,4));
    for(const r of await Promise.allSettled(checks))if(r.status==='rejected')errors.push(r.reason.stack);
    if(errors.length){console.error('Study UI failures:',errors.length,errors.slice(0,20));process.exitCode=1}
    else console.log('Study browser checks passed, no external requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
