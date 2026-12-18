// 空の配布版を２年分操作し、学年を切り替えた後の王冠数と持ち物を確認する。
const {chromium}=require('playwright'),a=require('node:assert/strict');
const {G,Monthly,Annual,Shop,CrownShop}=require('../scripts/load.cjs');
const {url,errors}=require('./mission-browser.cjs');

// ページ内からボタンを操作。学習記録への書き込みはアプリのみが行う。
function practiceDay({day,changeGrade}){
  const button=(act,id)=>document.querySelector('#app button[data-do="'+act+'"]'+(id===undefined?'':'[data-id="'+id+'"]'));
  const hit=(act,id)=>{
    const el=button(act,id);
    if(!el||el.disabled)throw Error('Missing '+act+' on '+day);
    el.click();
  };
  const state=()=>JSON.parse(localStorage.getItem('watashi.ato1'));
  if(Game.day()!==day)throw Error('Expected '+day+' but found '+Game.day());
  if(changeGrade){
    hit('annual');hit('yearUse','set');
    hit('study');hit('studyGrade','4');hit('home');
  }
  hit('daily');hit('dailyStart');
  let crowns=0,stickers=0;
  for(let k=0;k<5;k++){
    // 初めての問題が５問未満で一区切りになったときは、続きを解く。
    if(document.querySelector('.study-done'))hit('morePractice');
    const r=Study.active(state().study),q=Game.question(r.tasks[r.pos]);
    if(q.choices){
      if(button('openChoices'))hit('openChoices');
      hit('answer',q.choices.indexOf(q.answer));
    }else{
      for(const c of q.answer)hit('digit',c);
      hit('check');
    }
    if(!document.querySelector('.feedback.yay'))throw Error('Bad response '+q.id);
    if(document.querySelector('.year-alert'))crowns++;
    if(document.querySelector('.season-alert .season-seal.earned'))stickers++;
    hit('next');
  }
  hit('home');
  const count=state().daily.days[day].counts.reduce((a,b)=>a+b,0);
  return {crowns,stickers,count,progress:document.querySelector('.year-summary em').innerText};
}

// 年度の終わりに１回ずつ、学習で得た王冠をお店で使う。
async function spend(p,i,prior){
  const click=act=>p.locator((act==='crownBuy'?'dialog[open]':'#app')+' button[data-do="'+act+'"]').first().click();
  await click('crown');
  const ids=CrownShop.sets[i].ids;
  a.deepEqual(await p.locator('.crown-good.chosen').evaluateAll(list=>list.map(b=>b.dataset.id)),ids);
  await click('crownCheckout');await click('crownBuy');await click('crownBack');
  await p.reload();
  const s=G.restore(await p.evaluate(()=>localStorage.getItem('watashi.ato1')));
  a.deepEqual(CrownShop.wallet(s),{earned:i+1,spent:i+1,balance:0,full:false});
  a.deepEqual(Annual.status(s),Annual.status(prior));a.deepEqual(Shop.wallet(s),Shop.wallet(prior));
  a.equal(s.room.dress,ids[0]);a.equal(s.room.hairstyle,ids[1]);a.ok(s.room.furniture[ids[2]]);
  a.ok(s.crownShop.orders.flat().every(id=>G.owned(s,id)));
  a.ok(Annual.ids.every(id=>G.owned(s,id)));
}

(async()=>{
  const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const p=await b.newPage({offline:true,timezoneId:'Asia/Tokyo',viewport:{width:790,height:900},reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(String(e.stack)));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    const date=(i,j)=>new Date(Date.UTC(2026,3+i,j,3));
    let prior=date(0,1),crowns=0,stickers=0;
    await p.clock.install({time:prior});await p.goto(url);
    for(let m=0;m<24;m++){
      for(let d=1;d<=7;d++){
        const now=date(m,d);
        // ミリ秒が大きすぎるとブラウザの時計が進まないため、２週間ごとに区切る。
        for(let delta=now-prior;delta>0;){
          const step=Math.min(14*86400000,delta);
          await p.clock.fastForward(step);delta-=step;
        }
        prior=now;
        const report=await p.evaluate(practiceDay,{day:now.toISOString().slice(0,10),changeGrade:m===12&&d===1});
        a.equal(report.count,5);
        crowns+=report.crowns;stickers+=report.stickers;
        if(d===7)a.equal(report.progress,(m%12+1)+'/12');
      }
      await p.reload();
      const s=G.restore(await p.evaluate(()=>localStorage.getItem('watashi.ato1')));
      a.equal(s.study.grade,m<12?3:4);a.equal(G.giftInfo(s).correct,(m+1)*35);
      a.equal(Annual.status(s).crowns,Math.floor((m+1)/12));
      a.equal(Monthly.ledger(s.daily).stickers,m+1);a.equal(Annual.earned(s),m>=11?3:0);
      a.equal(crowns,Math.floor((m+1)/12));a.equal(stickers,m+1);
      if(m>=12){
        a.equal(s.room.dress,'bloomgown');a.equal(s.room.hairstyle,'garlandbraid');a.ok(s.room.furniture.seasonclock);
      }
      a.equal(CrownShop.wallet(s).spent,m>=12?1:0);
      if(m===11||m===23)await spend(p,m===11?0:1,s);
      if(m%6===5)console.log(m+1,'months',G.giftInfo(s).correct,'answers, stickers',stickers,'crowns',crowns,'items',Annual.earned(s));
    }
    a.deepEqual(errors,[]);
    console.log('Two school years, grades 3 and 4, 168 days, 26 reloads, 840 questions, both crowns earned and spent OK');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
