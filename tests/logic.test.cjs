const test=require('node:test');
const a=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const load=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {G,C}=new Function(load('questions')+load('game')+';return {G:Game,C:Curriculum}')();
const {stories,topics}=C;
const today='2026-12-18', tomorrow='2026-12-19';
const backup=s=>G.restore(JSON.stringify(s));
function solve(s,t,when=today){
  t.value=G.question(t).answer;
  return G.respond(s,t,'check',when)
}
function finish(s,run,prize){
  while(run.pos<4){const t=run.tasks[run.pos];if(!t.status)solve(s,t);run.pos++}
  return G.claim(s,prize)
}
test('両学年とも５話で各話に４教科。80問と20個のごほうびが重複しない',()=>{
  for(const grade of [3,4])a.equal(stories.filter(s=>s.grade===grade).length,5);
  a.equal(Object.keys(topics).length,40);
  a.equal(Object.keys(G.rewards).length,20);
  for(const story of stories){
    a.deepEqual(story.pairs.map(x=>x.subject).sort(),[...G.subjectNames].sort());
    for(const id of story.prizes){a.ok(G.equipment[id]);a.ok(!G.owned(G.initial(),id))}
  }
  const questions=Object.values(topics).flatMap(t=>[t.base,t.review]);
  a.equal(new Set(questions.map(q=>q.title+q.note)).size,80);
  for(const q of questions){
    a.ok(q.title&&q.hint&&q.why&&q.answer);
    if(q.choices){
      a.equal(q.choices.filter(v=>v===q.answer).length,1);
      a.equal(new Set(q.choices).size,q.choices.length);
    }else a.ok(q.unit&&Number.isFinite(Number(q.answer)));
  }
});
test('全80問で誤答、やり直し、正解、再読込、同じ問題の再採点防止を確認',()=>{
  for(const topic of Object.values(topics))for(const review of [false,true]){
    const id=topic.story.id,s=G.initial(),r=G.begin(s,id),t=r.tasks.find(t=>t.id===topic.id);
    t.review=review;
    const q=G.question(t);
    a.equal(G.respond(s,t),'empty');
    t.value=q.choices?q.choices.find(v=>v!==q.answer):'9999';
    a.equal(G.respond(s,t),'again');
    a.equal(s.log.length,0);
    a.equal(solve(s,t),'help');a.equal(solve(s,t),'help');a.equal(s.log.length,1);
    // A run may only have its previous questions answered.
    r.pos=r.tasks.indexOf(t);
    for(const before of r.tasks.slice(0,r.pos))solve(s,before);
    a.equal(backup(s).stats[t.id].count,1);
  }
});
test('各話の２周目は類題を出し、残っている品を獲得できる',()=>{
  const s=G.initial();
  for(const story of stories)for(let i=0;i<2;i++){
    const r=G.begin(s,story.id,today);
    a.ok(r.tasks.every(t=>t.review===!!i));
    a.ok(!G.claim(s,story.prizes[0]));
    if(i===1)a.equal(finish(s,r,story.prizes[0]),false);
    a.ok(finish(s,r,story.prizes[i]));
    a.equal(G.claim(s,story.prizes[i]),false);
    a.equal(backup(s).gifts.length,s.gifts.length);
  }
  a.equal(s.gifts.length,20);a.equal(s.log.length,80);
  a.ok(s.log.every(l=>l.status==='solo'));
  a.ok(finish(s,G.begin(s,'snack'), 'star'));a.equal(s.gifts.length,20);
  a.ok(backup(s));
});
test('ヒントと解説を使っても品を入手。別の日に同教科で１問だけ復習',()=>{
  const s=G.initial(),r=G.begin(s,'snack',today);
  r.tasks[0].hint=true;solve(s,r.tasks[0]);
  G.respond(s,r.tasks[2],'explain',today);
  a.ok(finish(s,r,'star'));
  a.equal(s.room.hair,'star');
  a.equal(G.plan(s,'flower',today).tasks.some(t=>t.recap),false);
  a.equal(G.plan(s,'stars',tomorrow).tasks.some(t=>t.recap),false);
  const next=G.begin(s,'flower',tomorrow);
  a.equal(next.tasks.filter(t=>t.recap).length,1);
  const recap=next.tasks.find(t=>t.recap);
  a.equal(recap.id,'snack0');a.equal(recap.review,true);
  solve(s,recap,tomorrow);
  a.equal(s.stats.snack0.due,'');
  a.equal(G.plan(s,'ribbon',tomorrow).tasks.find(t=>t.recap).id,'snack2');
});
test('教科別学年、未習単元の差し替え、全除外時のエラーと解除',()=>{
  const s=G.initial();s.tracks['算数']=4;
  const r=G.begin(s,'snack'),t=r.tasks[2];
  a.equal(topics[t.id].subject,'算数');a.equal(topics[t.id].story.grade,4);
  G.respond(s,t,'skip',today);a.ok(s.later.includes(t.id));a.ok(!s.stats[t.id]);
  a.ok(finish(s,r,'garland'));a.equal(s.room.decoration,true);
  a.ok(G.plan(s,'stars',tomorrow).tasks.every(x=>x.id!==t.id));
  s.later=Object.keys(topics).filter(id=>topics[id].subject==='算数');
  a.equal(G.begin(s,'flower').missing,'算数');
  s.later=[];a.equal(G.begin(s,'flower').tasks.length,4);
});
test('お話を切り替えても、入力途中の数と図やヒントが残る',()=>{
  const s=G.initial(),r=G.begin(s,'snack');
  solve(s,r.tasks[0]);solve(s,r.tasks[1]);r.pos=2;
  const t=r.tasks[2];t.packed=2;t.hint=true;t.hintOpen=true;t.value='3';
  const other=G.begin(s,'stars');solve(s,other.tasks[0]);
  const b=backup(s);
  a.equal(G.begin(b,'snack').pos,2);
  a.deepEqual(b.runs.snack,r);a.equal(b.runs.stars.tasks[0].status,'solo');
});
test('小数入力では末尾の小数点を保留し、同じ値を正解にする',()=>{
  const s=G.initial(),t=G.begin(s,'garden').tasks[2];
  t.value='2.';a.equal(G.respond(s,t),'empty');
  t.value='2.050';a.equal(G.respond(s,t),'solo');
});
test('家具を試したときと同じ配置で受け取り、しまった品は取り出せる',()=>{
  const s=G.initial(),before=G.copy(s.room);before.theme='garden';s.room.theme='garden';
  a.deepEqual(G.previewGift(before,'piano'),['table']);
  a.ok(s.room.furniture.table);
  a.ok(finish(s,G.begin(s,'concert'),'piano'));
  a.deepEqual(backup(s).room,before);
  G.equip(s.room,'table');a.ok(s.room.furniture.table&&s.room.furniture.piano)
});
test('外部記録が壊れているときは拒否し、不正な持ち物を読み込まない',()=>{
  for(const data of ['null','{','{}',JSON.stringify({...G.initial(),selected:'__proto__'})])a.throws(()=>G.restore(data));
  const s=G.initial();s.room.furniture.evil=[14,77];s.gifts=['<img>','__proto__'];s.room.decoration=true;
  a.deepEqual(backup(s).room,G.startRoom());
  s.room.dress='sky';a.throws(()=>backup(s));
});
