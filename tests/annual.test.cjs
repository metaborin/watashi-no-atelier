// 年間の達成判定は、実際に採点した正解を月別に集計して確かめる。
const test=require('node:test'),a=require('node:assert/strict');
const {G,S,Daily,Shop,Weekly,Monthly,Annual:A}=require('../scripts/load.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const pad=i=>String(i).padStart(2,'0');
const ym=(year,n)=>year+'-'+pad(n);
function solve(s,date,i=0){
  s.study.subject=Daily.subjects[i%4];
  const unit=S.list(s.study)[0],q=unit.questions[0];
  const t=S.begin(s.study,unit.id,'from',1,q.id).tasks[0];
  t.value=q.answer;G.respond(s,t,'check',date);S.advance(s.study);
  return t;
}
function seal(s,key,n=30){
  let t;
  for(let i=0;i<n;i++)t=solve(s,key+'-'+pad(1+i%7),i);
  return t;
}
function months(s,year,from=1,to=12){
  let t;
  for(let i=from;i<=to;i++)t=seal(s,ym(year,i));
  return t;
}

test('年間ミッションの３点は固有の持ち物。星・単元・お話・週・月からは手に入らない',()=>{
  const s=G.initial();months(s,2026,1,11);
  a.equal(A.goal,12);a.equal(new Set(A.ids).size,3);
  a.deepEqual(A.ids.map(G.kind),['dress','hairstyle','furniture']);
  a.equal(A.earned(s),0);a.equal(A.status(s).current.count,11);
  a.equal(A.status(s).unlocked,false);
  a.ok(Shop.wallet(s).balance>0);a.ok(Monthly.status(s,'2026-12-01').available>0);
  for(const id of A.ids){
    a.equal(G.owned(s,id),false);a.ok(G.equipment[id]);a.equal(G.rewards[id],undefined);
    a.equal(G.claimStudy(s,id),false);a.equal(Shop.buy(s,id),false);
    a.equal(Weekly.claim(s,id),false);a.equal(Monthly.claim(s,id),false);
    a.equal(A.categories[G.kind(id)][0],id);
  }
  a.deepEqual(G.pieces.seasonclock,A.items.seasonclock.place);
  for(const id of ['toString','constructor','__proto__','santa',null,{},[A.ids[0]]])a.equal(A.has(id),false);
});

test('12枚目の最後の１問で３点を自動入手。着替え・部屋・残りのプレゼントを勝手に変えない',()=>{
  const s=G.initial();months(s,2026,1,11);
  a.ok(Shop.buy(s,'panda'));G.equip(s.room,'panda');
  a.ok(Weekly.claim(s,'teatime'));G.previewGift(s.room,'teatime');
  a.ok(Monthly.claim(s,'plum'));a.ok(G.claimStudy(s,'straight'));
  for(let i=0;i<29;i++)solve(s,'2026-12-0'+(i%6+1),i);
  const before=G.copy(s);
  a.equal(A.earned(s),0);
  const t=solve(s,'2026-12-31',3);
  a.equal(A.notice(t),1);a.equal(Monthly.notice(t).complete,true);
  const b=A.status(s);a.equal(b.crowns,1);a.equal(b.current.count,12);a.equal(A.earned(s),3);
  for(const k of ['room','weekly','monthly','gifts','studyGifts','shop'])a.deepEqual(s[k],before[k]);
  const saved=G.copy(s),wallet=Shop.wallet(s);
  G.respond(s,t,'check','2027-01-01');a.deepEqual(s,saved);
  for(const id of A.ids){a.ok(G.owned(s,id));G.previewGift(s.room,id)}
  const after=reload(s);
  a.deepEqual(A.status(after),b);a.deepEqual(Shop.wallet(after),wallet);
  a.equal(after.room.dress,'bloomgown');a.equal(after.room.hairstyle,'garlandbraid');
  a.ok(after.room.furniture.seasonclock);a.ok(G.owned(after,'teatime'));
  a.equal(A.notice(solve(after,'2026-12-31')),undefined);
});

test('４月から翌年３月までの12種類もそろう。月の品の受け取り、連続日数、暦年の区切りは条件にしない',()=>{
  const s=G.initial();months(s,2026,4,12);
  a.equal(A.status(reload(s)).current.count,9);
  months(s,2027,1,2);
  a.equal(A.earned(s),0);
  const final=seal(s,'2027-03');
  a.equal(A.notice(final),1);a.equal(A.status(s).unlocked,true);
  a.equal(s.monthly.claimed.length,0);a.equal(Monthly.status(s,'2027-03-08').available,36);
  const view=A.status(reload(s));
  a.deepEqual(view.current.stickers,Array.from({length:12},(_,i)=>ym(i<3?2027:2026,i+1)));
  a.equal(A.earned(s),3);a.equal(view.rows.length,1);
});

test('同じ月の２枚目では空き月を埋めない。取り逃した月を後で達成し、２周目にも全シールを使う',()=>{
  let s=G.initial();months(s,2025,1,11);
  const other=seal(s,'2026-01');
  a.equal(Monthly.ledger(s.daily).stickers,12);a.equal(A.status(s).current.count,11);
  a.equal(A.notice(other),undefined);a.equal(A.earned(s),0);
  a.equal(A.status(s).rows[1].stickers[0],'2026-01');
  s=reload(s);const last=seal(s,'2026-12');
  a.equal(A.notice(last),1);
  const d=A.status(s);a.equal(d.rows[0].complete,true);a.equal(d.current.number,2);a.equal(d.current.count,1);
  a.equal(A.earned(s),3);
  for(let i=2;i<=11;i++)a.equal(A.notice(seal(s,ym(2027,i))),undefined);
  a.equal(A.status(s).crowns,1);
  const two=seal(s,'2027-12');a.equal(A.notice(two),2);a.equal(A.notice(last),1);
  const done=A.status(reload(s));
  a.equal(done.crowns,2);a.equal(done.current.count,12);a.equal(done.rows.length,2);
  a.equal(A.earned(s),3);a.equal(new Set(done.rows.flatMap(row=>row.stickers)).size,24);
});

test('季節の限定品を36点持っていても、シールが11種類なら年間セットは未入手',()=>{
  const s=G.initial();
  months(s,2026,1,11);
  // 12月は２年とも、教科と日数の２目標だけ達成している。
  for(const year of [2025,2026])seal(s,ym(year,12),29);
  for(const id of Monthly.ids)a.ok(Monthly.claim(s,id));
  const restored=reload(s);
  a.equal(restored.monthly.claimed.length,36);
  a.equal(A.status(restored).current.count,11);a.equal(A.earned(restored),0);
  const t=solve(restored,'2026-12-31');
  a.equal(A.notice(t),1);a.equal(A.earned(restored),3);
  a.deepEqual(restored.monthly.claimed,Monthly.ids);
});

test('２月29日のお話で12枚目。誤答・答えの表示は対象外、ヒントで正解したら達成',()=>{
  const s=G.initial();months(s,2027,3,12);seal(s,'2028-01');
  for(let i=0;i<29;i++)solve(s,'2028-02-0'+(i%6+1),i);
  const r=G.begin(s,'snack','2028-02-29'),t=r.tasks[0],q=G.question(t);
  t.value=q.choices?q.choices.find(c=>c!==q.answer):String(Number(q.answer)+1);
  a.equal(G.respond(s,t,'check','2028-02-29'),'again');
  a.equal(A.earned(s),0);a.equal(A.notice(t),undefined);
  a.equal(G.respond(s,t,'explain','2028-02-29'),'explain');r.pos++;
  a.equal(A.earned(s),0);
  const end=r.tasks[1];end.hint=true;end.value=G.question(end).answer;
  a.equal(G.respond(s,end,'check','2028-02-29'),'help');
  a.equal(A.notice(end),1);a.equal(A.status(reload(s)).unlocked,true);
});

test('月版の記録をそのまま利用。進行中の問題、星、装備を保持し、書き込まれた達成フラグは無視',()=>{
  const seed={...G.initial(),annual:{claimed:A.ids,crowns:10,unlocked:true}};
  a.equal(A.status(reload(seed)).current.count,0);a.equal(A.earned(reload(seed)),0);
  for(const id of A.ids){
    const r=G.copy(seed);G.equip(r.room,id);
    if(G.kind(id)==='furniture')a.ok(!reload(r).room.furniture[id]);
    else a.throws(()=>reload(r));
  }
  const s=G.initial();months(s,2026);s.study.subject='算数';S.begin(s.study,'3-m-times').tasks[0].value='7';
  const copy=reload(s);
  a.ok(!Object.hasOwn(s,'annual'));a.deepEqual(copy,s);a.deepEqual(Shop.wallet(copy),Shop.wallet(s));
  a.equal(A.earned(copy),3);a.equal(S.active(copy.study).tasks[0].value,'7');
  a.equal(A.status(copy).crowns,1);a.equal(A.status(reload(copy)).crowns,1);
  delete seed.daily;delete seed.monthly;delete seed.weekly;
  a.equal(A.status(reload(seed)).crowns,0);
});
