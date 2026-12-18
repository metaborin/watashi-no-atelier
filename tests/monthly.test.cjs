const a=require('node:assert/strict'),test=require('node:test');
const {G,S,Shop,Daily,Weekly,Monthly:M}=require('../scripts/load.cjs');
const copy=s=>G.restore(JSON.stringify(s));
const key='2026-12',day=(ym,n)=>ym+'-'+String(n).padStart(2,'0');
function solve(s,date,sub=0,grade=3,action='solo'){
  s.study.grade=grade;s.study.subject=Daily.subjects[sub];
  const unit=S.list(s.study)[0],q=unit.questions[0];
  const t=S.begin(s.study,unit.id,'from',1,q.id).tasks[0];
  t.value=q.answer;t.hint=action==='help';
  a.equal(G.respond(s,t,action==='explain'?'explain':'check',date),action);S.advance(s.study);
  return t;
}
function fill(s,ym){
  for(let i=0;i<30;i++)solve(s,day(ym,i%7+1),i%4);
}
test('12か月36点はすべて固有の季節限定品。お店、お話、単元、週のごほうびからは入手できない',()=>{
  const s=G.initial();fill(s,key);
  a.equal(M.sets.length,12);a.equal(new Set(M.ids).size,36);
  a.equal(new Set(M.ids.map(id=>G.equipment[id])).size,36);
  a.ok(Shop.wallet(s).balance>0);a.ok(Weekly.status(s,'2026-12-07').available>0);
  for(const [i,set] of M.sets.entries()){
    a.equal(M.status(s,day('2026-'+String(i+1).padStart(2,'0'),1)).featured,i);
    a.deepEqual(set.ids.map(id=>G.kind(id)),['dress','hairstyle','furniture']);
    for(const id of set.ids){
      a.equal(G.owned(s,id),false);a.equal(M.items[id].index,i);
      a.equal(G.rewards[id],undefined);a.equal(G.claimStudy(s,id),false);
      a.equal(Weekly.claim(s,id),false);a.equal(Shop.buy(s,id),false);
      a.equal(M.categories[G.kind(id)][i],id);
      if(G.kind(id)==='furniture'){
        a.deepEqual(G.pieces[id],M.items[id].place);
        a.equal(M.items[id].alternate.length,2);
      }
    }
  }
});
test('教科別５問は合計20問だけでは未達成。お話・ヒント・復習・小３と小４の正解は合算',()=>{
  const s=G.initial(),date=day(key,12);
  for(let i=0;i<16;i++)solve(s,date,i%4,3,'help');
  for(let j=0;j<4;j++)solve(s,date,0,4);
  a.equal(M.status(s,date).available,0);
  const r=G.begin(s,'snack',date);
  for(const t of r.tasks){
    t.value=G.question(t).answer;t.hint=true;G.respond(s,t,'check',date);r.pos++;
  }
  const m=M.status(s,date);
  a.equal(m.month.days,1);a.equal(m.month.correct,24);
  a.deepEqual(m.month.counts,[9,5,5,5]);a.equal(m.available,1);
  a.deepEqual(M.notice(r.tasks.at(-1)),{index:11,ids:['subjects'],complete:false});
  a.equal(G.giftInfo(s).correct,20);
  a.deepEqual(M.status(copy(s),date),m);
});
test('３つの条件を同時達成。７日は非連続でもよく、同じ解答の二度押し・再読込・８日目は再配布なし',()=>{
  const s=G.initial(),last=day(key,31);
  for(let i=0;i<29;i++)solve(s,day(key,1+i%6*2),i<10?0:i<20?1:i<25?2:3);
  a.equal(M.status(s,last).available,0);
  const t=solve(s,last,3,4,'help');
  a.deepEqual(M.notice(t),{index:11,ids:['correct','subjects','days'],complete:true});
  G.respond(s,t,'check',last);G.respond(s,t,'check','2027-01-01');
  const d=M.status(copy(s),last);
  a.equal(d.available,3);a.equal(d.month.correct,30);a.equal(d.month.days,7);a.equal(d.stickers,1);
  a.equal(d.months.length,1);a.equal(M.status(s,'2027-01-01').month.correct,0);
  const next=solve(s,day(key,19));
  a.equal(M.notice(next),undefined);a.equal(M.status(s,last).month.days,8);
  a.equal(M.status(s,last).available,3);
});
test('入力なし・誤答・スキップ・答えの表示では月の正解数も日数も増えない',()=>{
  const s=G.initial(),date=day(key,1),t=S.begin(s.study,'3-m-times').tasks[0];
  a.equal(G.respond(s,t,'check',date),'empty');
  t.value=String(Number(G.question(t).answer)+1);
  a.equal(G.respond(s,t,'check',date),'again');G.respond(s,t,'explain',date);
  const r=G.begin(s,'snack',date);
  for(const [i,t] of r.tasks.entries()){G.respond(s,t,i%2?'skip':'explain',day(key,i+1));r.pos++}
  const m=M.status(copy(s),date);
  a.equal(m.month.days,0);a.equal(m.month.correct,0);a.equal(m.available,0);a.equal(m.stickers,0);
});
test('28・29・30・31日と年越し。月末の採点と翌月の練習を切り分ける',()=>{
  for(const [ym,last,next] of [['2026-02',28,'2026-03'],['2028-02',29,'2028-03'],['2026-09',30,'2026-10'],['2026-12',31,'2027-01']]){
    const s=G.initial(),end=day(ym,last),start=day(next,1);
    for(let i=0;i<29;i++)solve(s,end,1);
    const r=S.begin(s.study,'3-m-times');r.tasks[0].value=G.question(r.tasks[0]).answer;
    G.respond(s,r.tasks[0],'check',end);
    const fresh=copy(s),run=S.active(fresh.study);
    G.respond(fresh,run.tasks[0],'check',start);
    a.equal(M.notice(run.tasks[0]),undefined);
    a.equal(M.status(fresh,start).month.correct,0);
    S.advance(fresh.study);run.tasks[1].value=G.question(run.tasks[1]).answer;G.respond(fresh,run.tasks[1],'check',start);
    const d=M.status(fresh,start);
    a.equal(d.month.correct,1);a.equal(d.months[1].correct,30);a.equal(d.available,1);
    a.equal(d.seasons[d.featured].available,0);
    a.ok(!M.claim(fresh,M.sets[d.featured].ids[0]));
    const prev=M.sets[d.months[1].index];
    a.ok(M.claim(fresh,prev.ids[0]));a.ok(!M.claim(fresh,prev.ids[1]));
    a.equal(M.status(copy(fresh),start).available,0);
  }
});
test('毎年同じ月に再挑戦でき、別年の正解数は混ぜない。達成分と持ち物は翌年も保持',()=>{
  let s=G.initial();
  for(let i=0;i<15;i++){
    solve(s,'2025-12-30');solve(s,'2026-12-01');
  }
  a.equal(M.status(s,'2026-12-31').available,0);
  for(let i=0;i<15;i++){solve(s,'2025-12-30');solve(s,'2026-12-01')}
  a.equal(M.status(s,'2027-01-01').available,2);
  a.ok(M.claim(s,'santa'));G.previewGift(s.room,'santa');
  s=copy(s);a.ok(M.claim(s,'evergreen'));G.previewGift(s.room,'evergreen');
  a.equal(M.claim(s,'xmastree'),false);
  fill(s,'2027-12');a.equal(M.status(s,'2027-12-31').available,1);
  a.ok(M.claim(s,'xmastree'));G.previewGift(s.room,'xmastree');
  fill(s,'2028-12');
  const d=M.status(copy(s),'2028-12-31');a.equal(d.available,0);a.equal(d.stickers,2);
  a.equal(d.seasons[11].full,true);
});
test('週版の保存記録にある学習を利用できる。星・週の達成数・途中の解答は受け取り後も変えない',()=>{
  const s=G.initial();fill(s,key);a.ok(Weekly.claim(s,'teatime'));a.ok(Shop.buy(s,'panda'));
  G.previewGift(s.room,'panda');G.previewGift(s.room,'teatime');
  s.study.subject='算数';S.begin(s.study,'3-m-times').tasks[0].value='7';
  delete s.monthly;
  const updated=copy(s);a.equal(M.status(updated,'2027-01-01').available,3);
  const before=Shop.wallet(updated),gifts=G.giftInfo(updated);
  a.ok(M.claim(updated,'xmastree'));G.previewGift(updated.room,'xmastree');
  const saved=copy(updated);
  for(const key of ['shop','daily','weekly','study','stats','log','studyGifts'])a.deepEqual(saved[key],s[key]);
  a.deepEqual(Shop.wallet(saved),before);a.deepEqual(G.giftInfo(saved),gifts);
  a.ok(saved.room.furniture.xmastree);a.ok(G.owned(saved,'teatime'));
  a.equal(saved.room.dress,'panda');a.equal(S.active(saved.study).tasks[0].value,'7');
  delete s.daily;delete s.weekly;
  a.equal(M.status(copy(s),'2026-12-31').available,0);
});
test('不正な受け取り、二重取得、別月の品の混入を拒否し、入力された残数を信用しない',()=>{
  const s=G.initial(),date=day(key,21);for(let i=0;i<30;i++)solve(s,date);
  s.monthly.available=99;s.monthly.stickers=99;
  for(const id of [null,{},'constructor','__proto__',['santa'],'pumpkin','teatime','panda'])a.equal(M.claim(s,id),false);
  for(const raw of [null,1,[],{}, {claimed:[{}]},{claimed:['maple']},{claimed:['plum','santa']},{claimed:['santa','evergreen']}]){
    a.throws(()=>copy({...s,monthly:raw}));
  }
  a.throws(()=>copy({...s,room:{...s.room,dress:'santa'}}));
  a.throws(()=>copy({...s,room:{...s.room,hairstyle:'evergreen'}}));
  a.ok(M.claim(s,'santa'));a.equal(M.claim(s,'santa'),false);
  s.room.furniture.xmastree=[77,89];s.monthly.claimed.push('santa');
  const out=copy(s);a.equal(out.room.furniture.xmastree,undefined);
  a.deepEqual(out.monthly.claimed,['santa']);a.equal(M.status(out,date).available,0);
});
test('12か月分の全36点を順に受け取って保存。直近120問より古い月の記録と翌年のシールも残る',()=>{
  let s=G.initial();
  for(let i=1;i<=12;i++)fill(s,'2026-'+String(i).padStart(2,'0'));
  const d=M.status(copy(s),'2027-01-01');
  a.equal(d.stickers,12);a.equal(d.available,36);a.equal(s.study.log.length,120);
  const before=Shop.wallet(s);
  for(const id of M.ids){
    a.ok(M.claim(s,id));a.equal(M.claim(s,id),false);G.previewGift(s.room,id);
    s=copy(s);a.ok(G.owned(s,id));
    if(G.kind(id)==='furniture')a.ok(s.room.furniture[id]);
    else a.equal(s.room[G.kind(id)],id);
  }
  a.deepEqual(Shop.wallet(s),before);
  fill(s,'2027-01');
  const done=M.status(copy(s),'2027-01-31');
  a.equal(done.available,0);a.equal(done.stickers,13);a.equal(done.months.length,13);
  a.deepEqual(s.monthly.claimed,M.ids);
});
