const test=require('node:test');
const a=require('node:assert/strict');
const {G,C,L,S,Shop,Daily}=require('../scripts/load.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const key='2026-12-18'; // 金曜日・算数
const advance=(date,n)=>new Date((Daily.ordinal(date)+n)*86400000).toISOString().slice(0,10);
function solve(s,date,subject='算数',how='solo',grade=3){
  s.study.grade=grade;s.study.subject=subject;
  const unit=S.list(s.study)[0];
  const t=S.begin(s.study,unit.id,'from',1,unit.questions[0].id).tasks[0];
  if(how==='help')t.hint=true;
  t.value=G.question(t).answer;
  a.equal(G.respond(s,t,how==='explain'?'explain':'check',date),how);
  S.advance(s.study);return t;
}
function story(s,date,sub,status='solo'){
  const id=Object.keys(C.topics).find(id=>C.topics[id].subject===sub);
  const t={id,tries:0,review:false,status:'',hint:status==='help',packed:0,value:''};
  t.value=G.question(t).answer;
  a.equal(G.respond(s,t,['skip','explain'].includes(status)?status:'check',date),status);
  return t;
}
test('正解した日だけスタンプ。入力なし・誤答・答えの表示・スキップ・日付変更だけでは加算しない',()=>{
  const s=G.initial();
  a.equal(Daily.status(s,key).focus,'算数');
  const t=S.begin(s.study,'3-m-times').tasks[0];
  a.equal(G.respond(s,t,'check',key),'empty');
  t.value=String(Number(G.question(t).answer)+1);a.equal(G.respond(s,t,'check',key),'again');
  a.equal(G.respond(s,t,'explain',key),'explain');
  story(s,key,'国語','skip');story(s,key,'社会','explain');
  for(const day of [key,advance(key,1)]){
    const d=Daily.status(s,day);
    a.equal(d.done,0);a.equal(d.streak,0);a.equal(d.stars,0);a.equal(d.total,0);
  }
  a.deepEqual(s.daily.days,{});
  a.equal(Shop.wallet(s).earned,0);a.deepEqual(reload(s).daily,s.daily);
});
test('単元とお話、学年や復習をまたいでも１つずつ達成。ヒントを使ってもよい',()=>{
  const s=G.initial();
  const first=story(s,key,'国語','help');
  a.deepEqual(Daily.notice(first).ids,['start']);a.equal(Shop.wallet(s).earned,1);
  const t=solve(s,key,'算数','help',4);
  a.deepEqual(Daily.notice(t).ids,['focus']);a.equal(Shop.wallet(s).earned,4);
  story(s,key,'理科');solve(s,key,'国語','solo',3);
  const fifth=solve(s,key,'社会');
  a.deepEqual(Daily.notice(fifth).ids,['five']);
  const status=Daily.status(s,key);
  a.equal(status.done,3);a.equal(status.correct,5);a.equal(status.stars,5);a.equal(status.streak,1);
  a.deepEqual(Shop.wallet(s),{earned:8,spent:0,balance:8});
  a.equal(G.giftInfo(s).correct,3);a.equal(G.giftInfo(s).available,0);
  for(let i=0;i<5;i++)a.equal(Daily.notice(solve(s,key)),undefined);
  a.equal(Daily.status(reload(s),key).total,5);
  a.equal(G.giftInfo(s).available,1);a.equal(Shop.wallet(s).earned,13);
});
test('１問で複数の達成、５問で計10個。全額を店で使っても記録とごほうびは維持',()=>{
  const s=G.initial();
  const t=solve(s,key);a.deepEqual(Daily.notice(t).ids,['start','focus']);
  a.equal(Shop.wallet(s).balance,4);
  for(let i=0;i<4;i++)solve(s,key);
  a.equal(Shop.wallet(s).balance,10);a.equal(G.giftInfo(s).available,1);
  a.equal(Shop.buy(s,'panda'),true);G.equip(s.room,'panda');
  a.equal(Shop.buy(s,'panda'),false);a.equal(Shop.buy(s,'ink'),false);
  const copy=reload(s);
  a.deepEqual(Shop.wallet(copy),{earned:10,spent:10,balance:0});
  a.equal(G.giftInfo(copy).available,1);
  a.equal(G.claimStudy(copy,'bed'),true);a.equal(Shop.wallet(copy).balance,0);
  a.equal(Daily.status(copy,key).done,3);
});
test('日替わり教科を最後に解くと、５問目の同時達成でも６問目以降でも一度だけ全部クリア',()=>{
  for(const n of [4,5]){
    const s=G.initial();
    for(let i=0;i<n;i++)a.ok(!Daily.notice(solve(s,key,'理科'))?.complete);
    const last=Daily.notice(solve(s,key,'算数'));
    a.equal(last.complete,true);a.equal(last.mission,n===4?4:2);
    a.equal(Daily.notice(solve(s,key,'算数')),undefined);
    a.equal(Shop.wallet(reload(s)).balance,n+2+5);
  }
});
test('採点直後の再読み込み、日をまたいで同じ解答を押し直す場合、二重採点を防ぐ',()=>{
  const s=G.initial();const t=S.begin(s.study,'3-m-times').tasks[0];
  t.value=G.question(t).answer;G.respond(s,t,'check',key);
  const next=advance(key,1),restored=reload(s),old=S.active(restored.study).tasks[0];
  a.equal(G.respond(restored,old,'check',next),'solo');
  a.equal(Daily.status(restored,next).stamped,false);
  a.equal(Shop.wallet(restored).balance,4);
  S.advance(restored.study);
  const second=S.active(restored.study).tasks[1];
  second.value=G.question(second).answer;G.respond(restored,second,'check',next);
  a.equal(Daily.status(restored,next).streak,2);a.equal(Daily.notice(second).bonus,1);
  a.equal(Daily.status(restored,key).correct,1);a.equal(Shop.wallet(restored).balance,7);
  a.deepEqual(reload(restored).daily,restored.daily);
});
test('年末年始をまたぐ15日。３日・７日特典が毎週続き、翌日と休み明けの表示は異なる',()=>{
  let s=G.initial(),total=0;
  const start='2026-12-26',rewards=[0,1,3,1,1,1,7,1,1,3,1,1,1,7,1];
  for(const [i,bonus] of rewards.entries()){
    const now=advance(start,i);
    const target=Daily.status(s,now).focus;
    const t=solve(s,now,target);
    a.equal(Daily.notice(t).bonus,bonus);
    total+=bonus+3;
    const d=Daily.status(s,now);
    a.equal(d.streak,i+1);a.equal(d.best,i+1);a.equal(d.total,total);
    a.equal(d.stars,bonus+3);a.equal(d.stamped,true);
    a.equal(Shop.wallet(s).earned,total+i+1);
    s=reload(s);
  }
  const tomorrow=Daily.status(s,advance(start,15)),after=Daily.status(s,advance(start,16));
  a.equal(tomorrow.stamped,false);a.equal(tomorrow.streak,15);a.equal(tomorrow.done,0);
  a.equal(after.streak,0);a.equal(after.best,15);a.equal(after.total,total);
  const next=advance(start,16);
  solve(s,next,'国語');
  a.equal(Daily.status(s,next).streak,1);a.equal(Daily.status(s,next).bonus,0);
  a.equal(Daily.status(s,next).best,15);
});
test('うるう日・短い月・夏時間と現地の日付。再び同じ日に戻ってもボーナスを重複させない',()=>{
  for(const bad of ['2026-02-29','2026-04-31','2026-13-01','2025-01-32','2026-1-01','not-a-date'])a.equal(Daily.validDate(bad),false);
  for(const dates of [
    ['2028-02-28','2028-02-29','2028-03-01'],['2027-02-28','2027-03-01','2027-03-02'],
    ['2026-03-07','2026-03-08','2026-03-09'],['2026-10-31','2026-11-01','2026-11-02']
  ]){
    const s=G.initial();
    for(const day of dates)solve(s,day,Daily.status(s,day).focus);
    const d=Daily.status(s,dates[2]);a.equal(d.streak,3);a.equal(d.bonus,3);
    solve(s,dates[1],Daily.status(s,dates[1]).focus);
    a.equal(Daily.status(s,dates[2]).total,d.total);
    a.equal(Daily.status(s,dates[1]).bonus,1);
  }
  a.equal(G.day(new Date(2026,11,31,23,59,59)),'2026-12-31');
  a.equal(G.day(new Date(2026,11,31,24,0,0)),'2027-01-01');
});
test('日替わりで４教科を一巡し、お休みの教科を避け、最初の正解の後は教科を固定',()=>{
  const s=G.initial();
  a.equal(new Set([0,1,2,3].map(i=>Daily.status(s,advance(key,i)).focus)).size,4);
  s.study.paused=S.list(s.study,3,'算数').map(u=>u.id);
  const focus=Daily.status(s,key).focus;
  a.notEqual(focus,'算数');a.ok(S.list(s.study,3,focus).length);
  solve(s,key,focus);s.study.paused=[];s.study.grade=4;
  a.equal(Daily.status(s,key).focus,focus);a.equal(Daily.status(s,key).done,2);
  solve(s,key,'算数','solo',4);a.equal(Daily.status(s,key).stars,3);
});
test('前の版からの移行で元の残高を維持。直近120問より古い学習日と連続日数も残る',()=>{
  const s=G.initial();for(let i=0;i<5;i++)solve(s,key);
  a.ok(Shop.buy(s,'ink'));delete s.daily;
  const upgraded=reload(s);a.equal(Shop.wallet(upgraded).balance,0);a.equal(Daily.status(upgraded,key).streak,0);
  for(let i=0;i<153;i++)solve(upgraded,advance(key,i));
  a.equal(upgraded.study.log.length,120);
  const copy=reload(upgraded),d=Daily.status(copy,advance(key,152));
  a.equal(d.dates.length,153);a.equal(d.best,153);a.equal(d.streak,153);
  a.deepEqual(Shop.wallet(copy),Shop.wallet(upgraded));
});
test('日別記録の形式・日付・正解数を検査し、外から書き足されたボーナスは無視',()=>{
  const s=G.initial();solve(s,key);
  const d=s.daily.days[key];s.daily.total=900;d.stars=900;d.bonus=900;
  a.equal(Shop.wallet(reload(s)).balance,4);
  for(const bad of [null,[],{}, {days:{'2026-02-30':d}}, {days:{[key]:{focus:'bad',counts:d.counts}}},
    ...[[0,-1,0,0],[1,0,0,0],[0,1.5,0,0],[0,2,0,0],[0,0,0,0],[0,1]].map(counts=>({days:{[key]:{...d,counts}}}))]){
    a.throws(()=>reload({...s,daily:bad}));
  }
});
