// 毎日・毎週・毎月・年間ミッション共通の一時ブラウザ、時計、学習データと操作。
const a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {G,S,Daily}=require('../scripts/load.cjs');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'tmp','play');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
fs.mkdirSync(folder,{recursive:true});
const errors=[],storage='watashi.ato1.slot1',time=day=>new Date(day+'T12:00:00+09:00');
function earn(s,date,n,sub=Daily.status(s,date).focus){
  s.study.subject=sub;
  const u=S.list(s.study)[0];
  for(let i=0;i<n;i++){
    const t=S.begin(s.study,u.id,'from',1,u.questions[i%u.questions.length].id).tasks[0];
    t.value=G.question(t).answer;G.respond(s,t,'check',date);S.advance(s.study);
  }
}
async function setup(browser,width,height,date='2026-12-18',timer=false,prefix='daily',context=null){
  const touch=width<=820;
  const p=context?await context.newPage():await browser.newPage({offline:true,viewport:{width,height},timezoneId:'Asia/Tokyo',reducedMotion:'reduce',hasTouch:touch,acceptDownloads:true}); require('./open-first-slot.cjs')(p);
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
  p.setDefaultTimeout(10000);
  if(timer)await p.clock.install({time:new Date(date+'T23:55:00+09:00')});
  else await p.clock.setFixedTime(time(date));
  await p.goto(url);
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),storage);
  const load=async s=>{await p.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[storage,s]);await p.reload();
    a.equal(await p.locator('#storage-error').isVisible(),false)};
  const target=(act,id)=>p.locator('dialog[open], body:not(:has(dialog[open])) #app').locator(`button[data-do="${act}"]`+(id===undefined?'':`[data-id="${id}"]`)+':visible').first();
  const click=(act,id)=>touch?target(act,id).tap():target(act,id).click();
  const shot=(id,fullPage=true)=>p.screenshot({path:path.join(folder,prefix+'-'+id+'.png'),fullPage});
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
module.exports={url,errors,earn,setup};
