const {G,Shop,C,S,Daily,Weekly:W}=require('../scripts/load.cjs');
const a=require('node:assert/strict'),test=require('node:test');
const reload=s=>G.restore(JSON.stringify(s));
const start='2026-12-14';
const add=(day,n)=>new Date((Daily.ordinal(day)+n)*86400000).toISOString().slice(0,10);
function solve(s,n,subject='算数',status='solo',grade=3){
  const date=add(start,n);
  s.study.grade=grade;s.study.subject=subject;
  const u=S.list(s.study)[0];
  const task=S.begin(s.study,u.id,'from',1,u.questions[0].id).tasks[0];
  task.value=G.question(task).answer;
  if(status==='help')task.hint=true;
  a.equal(G.respond(s,task,status==='explain'?'explain':'check',date),status);
  S.advance(s.study);
  return task;
}
function complete(s,n=0){
  for(let j=0;j<10;j++)solve(s,n+j%3,Daily.subjects[j%4]);
}
test('月曜から日曜までを１週として、月またぎ・年越し・うるう年・夏時間でも７日で区切る',()=>{
  for(const date of ['2026-12-28','2026-02-23','2028-02-28','2026-03-02','2026-10-26','2027-01-04','2026-12-14']){
    const end=add(date,6);
    for(let i=0;i<7;i++){
      const week=W.progress(Daily.initial(),add(date,i));
      a.equal(week.start,date);a.equal(week.end,end);a.equal(week.done,0);
      a.equal(week.dates.length,7);a.equal(week.dates[i],add(date,i));
      a.equal(W.monday(week.dates[i]),date);
    }
    a.equal(W.monday(add(date,7)),add(date,7));
    a.equal(W.monday(add(date,-1)),add(date,-7));
  }
});
test('今週のおすすめは12週で一巡。限定の36点は既存品と重複せず、店や単元からは入手不可',()=>{
  const s=G.initial();
  a.equal(new Set(Array.from({length:12},(_,i)=>W.status(s,add(start,7*i)).featured)).size,12);
  a.equal(W.status(s,start).featured,0);a.equal(W.status(s,add(start,-7)).featured,11);
  a.equal(W.status(s,add(start,84)).featured,0);
  a.equal(new Set(W.ids).size,36);
  a.equal(new Set(W.ids.map(id=>G.equipment[id])).size,36);
  a.deepEqual(W.sets.flatMap(v=>v.ids),W.ids);
  for(const [category,ids] of Object.entries(W.categories)){
    a.equal(ids.length,12);
    for(const [index,id] of ids.entries()){
      a.equal(W.items[id].index,index);
      a.equal(G.kind(id),category);a.equal(G.owned(s,id),false);
      a.equal(Shop.has(id),false);a.equal(Shop.buy(s,id),false);
      a.equal(G.prizes.includes(id),false);a.equal(G.rewards[id],undefined);
      a.equal(G.claimStudy(s,id),false);a.equal(W.claim(s,id),false);
      if(category==='furniture'){
        a.deepEqual(G.pieces[id],W.items[id].place);
        a.ok(W.items[id].alternate.length===2);
      }
    }
  }
  a.deepEqual(s,G.initial());
});
test('お話の４問で１つ達成。ヒントを使った正解も対象で、誤答、スキップ、解説は対象外',()=>{
  const s=G.initial(),r=G.begin(s,'snack',start);
  const first=r.tasks[0];
  a.equal(G.respond(s,first,'check',start),'empty');
  const q=G.question(first);
  first.value=q.choices?.find(x=>x!==q.answer)||String(Number(q.answer)+1);
  a.equal(G.respond(s,first,'check',start),'again');
  a.equal(W.status(s,start).week.correct,0);
  for(const [i,t] of r.tasks.entries()){
    t.value=G.question(t).answer;t.hint=true;
    a.equal(G.respond(s,t,'check',start),'help');
    if(i<3)a.equal(W.notice(t),undefined);
    r.pos++;
  }
  a.deepEqual(W.notice(r.tasks[3]),{ids:['subjects'],complete:false});
  const d=W.status(s,start);
  a.equal(d.week.days,1);a.equal(d.week.correct,4);a.equal(d.available,1);
  a.deepEqual(d.week.counts,[1,1,1,1]);a.equal(G.giftInfo(s).correct,0);
  const copy=reload(s);a.equal(W.notice(copy.runs.snack.tasks[3]),undefined);
  for(const [i,action] of ['skip','explain'].entries()){
    const t={id:Object.keys(C.topics)[0],tries:0,hint:false,status:'',value:'',review:false};
    G.respond(s,t,action,add(start,i+1));
  }
  solve(s,3,'国語','explain');
  a.deepEqual(W.status(s,start),d);a.deepEqual(W.status(reload(s),start),d);
});
test('３つ同時達成、学年をまたぐ復習、非連続の３日。重複タップやその後の正解で二重に配らない',()=>{
  const s=G.initial();
  for(let i=0;i<9;i++)solve(s,i%2?2:0,Daily.subjects[i%3],'help',4);
  a.equal(W.status(s,start).available,0);
  const t=solve(s,6,'社会','solo',3);
  a.deepEqual(W.notice(t),{ids:['ten','subjects','days'],complete:true});
  G.respond(s,t,'check',add(start,7));
  a.equal(W.status(s,add(start,7)).week.correct,0);
  for(let i=0;i<10;i++)a.equal(W.notice(solve(s,6,'社会')),undefined);
  const d=W.status(reload(s),add(start,6));
  a.equal(d.week.days,3);a.equal(d.week.correct,20);a.equal(d.available,3);
  a.equal(d.medals,1);a.equal(d.weeks.length,1);
});
test('週末・週明けをまたぐ練習は正解した日に集計。未受け取りの品は翌週も選べる',()=>{
  const s=G.initial();for(let i=0;i<9;i++)solve(s,6);
  const r=S.begin(s.study,'3-m-times');
  r.tasks[0].value=G.question(r.tasks[0]).answer;
  G.respond(s,r.tasks[0],'check',add(start,6));
  a.deepEqual(W.notice(r.tasks[0]).ids,['ten']);
  const copy=reload(s),t=S.active(copy.study).tasks[0];
  G.respond(copy,t,'check',add(start,7));
  const next=W.status(copy,add(start,7));
  a.equal(next.week.correct,0);a.equal(next.available,1);a.equal(next.medals,0);
  S.advance(copy.study);
  const second=S.active(copy.study).tasks[1];second.value=G.question(second).answer;
  G.respond(copy,second,'check',add(start,7));
  a.equal(W.status(copy,add(start,7)).week.correct,1);
  const base=Shop.wallet(copy),gift=G.giftInfo(copy),before=G.copy(copy.daily);
  a.ok(W.claim(copy,'pinkloop'));G.previewGift(copy.room,'pinkloop');
  a.ok(!W.claim(copy,'pinkloop'));a.ok(!W.claim(copy,'teatime'));
  a.deepEqual(Shop.wallet(copy),base);a.deepEqual(G.giftInfo(copy),gift);a.deepEqual(copy.daily,before);
  a.equal(reload(copy).room.hairstyle,'pinkloop');a.equal(W.status(copy,start).available,0);
});
test('デイリー版の過去の学習が反映され、購入品・既存のごほうび・途中の問題も残る',()=>{
  const s=G.initial();complete(s);complete(s,14);
  a.ok(Shop.buy(s,'panda'));G.previewGift(s.room,'panda');
  a.ok(G.claimStudy(s,'bed'));
  S.begin(s.study,'3-m-times').tasks[0].value='7';
  delete s.weekly;
  const copy=reload(s);
  a.deepEqual(copy,{...s,weekly:{claimed:[]}});
  a.equal(W.status(copy,add(start,35)).available,6);
  delete s.daily;
  const old=reload(s);a.equal(W.status(old,start).available,0);
  a.deepEqual(old.room,s.room);a.equal(Shop.wallet(old).balance,10);
});
test('不正な記録から限定品を増やせない。未所持の服・髪型・家具や外部IDを拒否',()=>{
  const s=G.initial();for(let i=0;i<10;i++)solve(s,4);
  s.weekly.available=99;s.weekly.medals=20;
  for(const id of ['panda','sakura','__proto__',null,'constructor',{},['bee']])a.ok(!W.claim(s,id));
  a.equal(W.status(reload(s),start).available,1);
  for(const weekly of [null,[],{claimed:[{}]},{claimed:['panda']},{claimed:['pinkloop','teatime']}]){
    a.throws(()=>reload({...s,weekly}));
  }
  a.deepEqual(reload({...s,weekly:{claimed:['bee','bee']}}).weekly,{claimed:['bee']});
  a.throws(()=>reload({...s,room:{...s.room,dress:'bee'}}));
  a.throws(()=>reload({...s,room:{...s.room,hairstyle:'pinkloop'}}));
  s.room.furniture.teatime=[72,90];
  a.equal(reload(s).room.furniture.teatime,undefined);
});
test('12週分をまとめて受け取り全36点を装備できる。全品入手後は金メダルの記録が増える',()=>{
  let s=G.initial();for(let n=0;n<12;n++)complete(s,n*7);
  a.equal(W.status(s,add(start,83)).available,36);
  const before=Shop.wallet(s),gift=G.giftInfo(s);
  for(const id of W.ids){
    a.equal(W.claim(s,id),true);a.equal(W.claim(s,id),false);
    a.ok(G.owned(s,id));G.previewGift(s.room,id);s=reload(s);
    if(G.kind(id)==='furniture')a.ok(s.room.furniture[id]);
    else a.equal(s.room[G.kind(id)],id);
  }
  a.deepEqual(Shop.wallet(s),before);a.deepEqual(G.giftInfo(s),gift);
  complete(s,84);
  const next=W.status(reload(s),add(start,86));
  a.equal(s.study.log.length,120);a.equal(next.available,0);a.equal(next.full,true);
  a.equal(next.medals,13);a.equal(next.earned,39);a.equal(next.weeks.length,13);
});
