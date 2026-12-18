const test=require('node:test');
const a=require('node:assert/strict');
const {G,S,L}=require('../scripts/load.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const info=s=>G.giftInfo(s);
function start(s,id='3-j-word',mode='next',size=5,from=''){
  if(id){
    const u=L.byId[id];
    Object.assign(s.study,{grade:u.grade,subject:u.subject});
  }
  const r=S.begin(s.study,id,mode,size,from);a.ok(r);return r;
}
function answer(s,t,explain=false){
  if(explain)return G.respond(s,t,'explain');
  t.value=G.question(t).answer;
  return G.respond(s,t);
}
function finish(s,r){
  for(const t of r.tasks){
    if(t.status)continue;
    answer(s,t);
    S.advance(s.study);
  }
}
test('服・髪型・髪飾りを別々に着せられる。最初から新しい服・髪型・家具も１つずつ',()=>{
  const s=G.initial();
  a.deepEqual([G.outfits.length,G.hairstyles.length,G.hair.length-1,Object.keys(G.pieces).length],[28,19,10,43]);
  a.deepEqual([G.outfits,G.hairstyles,G.hair,Object.keys(G.pieces)].map(ids=>ids.filter(id=>id!=='none'&&G.owned(s,id)).length),[4,2,4,5]);
  a.equal(G.prizes.length,23);
  a.equal(new Set([...G.prizes,...Object.keys(G.rewards)]).size,43);
  for(const id of ['overalls','pony','bow','easel']){
    a.equal(G.owned(s,id),true);G.equip(s.room,id);
  }
  a.deepEqual([s.room.dress,s.room.hairstyle,s.room.hair],['overalls','pony','bow']);
  for(const [slot,items] of Object.entries(G.studyPrizes))for(const id of items){
    a.equal(G.kind(id),slot);a.ok(G.equipment[id]);a.equal(G.owned(s,id),false);
  }
  a.deepEqual(reload(s).room,s.room);
});
test('正解１問で星１つ。誤答・解説だけ・途中で終了・二重採点では増えず、復習で５つ目を獲得',()=>{
  const s=G.initial(),r=start(s),[t,help,explained]=r.tasks;
  const q=G.question(t);
  t.value=q.choices.find(v=>v!==q.answer);a.equal(G.respond(s,t),'again');
  a.equal(info(s).correct,0);
  a.equal(answer(s,t),'help');a.equal(answer(s,t),'help');
  a.equal(info(s).correct,1);S.advance(s.study);
  help.hint=true;a.equal(answer(s,help),'help');S.advance(s.study);
  a.equal(answer(s,explained,true),'explain');S.advance(s.study);
  finish(s,r);
  a.deepEqual(info(s),{correct:4,bonus:0,earned:0,progress:4,used:0,total:23,available:0,complete:false});
  a.equal(G.claimStudy(s,'twins'),false);
  const retry=S.retry(s.study,r);
  a.equal(retry.tasks.length,3);
  a.equal(answer(s,retry.tasks[0]),'solo');
  a.equal(retry.tasks[0].milestone,true);
  const copy=reload(s);
  const again=S.active(copy.study).tasks[0];
  a.equal(again.milestone,true);a.equal(answer(copy,again),'solo');
  a.equal(info(copy).available,1);a.equal(info(copy).correct,5);
  S.discard(copy.study,copy.study.current);
  a.equal(info(reload(copy)).available,1);
  a.equal(G.claimStudy(copy,'twins'),true);
  a.equal(G.claimStudy(copy,'bed'),false);
  a.equal(copy.room.hairstyle,'twins');
  a.equal(info(reload(copy)).available,0);
});
test('初クリアのボーナスは一度。休止、解説、再クリアで消えたり重複したりしない',()=>{
  const s=G.initial(),id='4-j-word';
  finish(s,start(s,id));
  a.equal(info(s).available,1);
  const r=start(s,id);a.equal(r.tasks.length,1);
  finish(s,r);a.equal(r.tasks[0].firstClear,true);
  a.equal(info(s).available,2);
  s.study.paused=[id];a.equal(info(reload(s)).bonus,1);s.study.paused=[];
  const t=start(s,id,'all');
  answer(s,t.tasks[0],true);S.advance(s.study);
  finish(s,t);
  a.equal(t.tasks.some(t=>t.firstClear),false);
  finish(s,start(s,id,'review'));
  a.equal(info(s).bonus,1);a.equal(info(s).correct,12);a.equal(info(s).available,3);
  a.equal(G.claimStudy(s,'sakura'),true);a.equal(G.claimStudy(s,'sakura'),false);
  a.equal(G.claimStudy(s,'braids'),true);a.equal(G.claimStudy(s,'bed'),true);
  a.equal(info(reload(s)).available,0);
  a.deepEqual(s.gifts,[]);a.ok(!s.room.furniture.table);a.ok(G.owned(s,'table'));
});
test('星５つと初クリアが同時なら２点。途中から再開しても１回分だけ受け取れる',()=>{
  const s=G.initial();
  for(const t of start(s,'3-j-word').tasks.slice(0,4)){
    answer(s,t);S.advance(s.study);
  }
  const r=start(s,'4-j-word','all');
  for(const t of r.tasks.slice(0,-1)){answer(s,t);S.advance(s.study)}
  a.equal(G.claimStudy(s,'bed'),true);
  const last=r.tasks.at(-1);answer(s,last);
  a.equal(last.milestone,true);a.equal(last.firstClear,true);a.equal(info(s).available,2);
  const back=reload(s);answer(back,S.active(back.study).tasks.at(-1));
  a.equal(info(back).available,2);
  a.equal(G.claimStudy(back,'apple'),true);
  a.equal(G.claimStudy(back,'buns'),true);
  a.equal(G.claimStudy(back,'petal'),false);
});
test('全教科、おまかせ、１問練習を合算する。お話の進行・プレゼントは分離する',()=>{
  const s=G.initial();
  for(const grade of [3,4])for(const subject of G.subjectNames){
    s.study.grade=grade;s.study.subject=subject;finish(s,start(s,''));
  }
  a.equal(info(s).correct,40);a.equal(info(s).available,8);
  const id='4-kanji-read';
  finish(s,start(s,id,'from',1,L.byId[id].questions[0].id));
  a.equal(info(s).correct,41);
  const before=info(s);
  const story=G.begin(s,'snack');
  for(const t of story.tasks){answer(s,t);story.pos++}
  a.equal(G.claim(s,'star'),true);a.deepEqual(info(s),before);
  for(const k of ['star','trophy','overalls','none','toString','book','__proto__'])a.equal(G.claimStudy(s,k),false);
  a.deepEqual(info(s),before);
});
test('旧記録の正解とクリアからも受け取れる。持ち物・並行中の練習はそのまま',()=>{
  const s=G.initial();finish(s,start(s,'3-j-word','all'));
  const r=start(s,'3-m-clock');answer(s,r.tasks[0]);
  s.gifts=['star'];s.room.hair='star';s.room.furniture.cat=[32,97];
  delete s.studyGifts;delete s.room.hairstyle;delete s.daily;
  const old=reload(s);
  a.equal(old.room.hairstyle,'bob');a.equal(old.room.hair,'star');
  a.equal(info(old).available,2);
  const snapshot=G.copy(old),preview=G.copy(old.room);
  a.ok(G.previewGift(preview,'bed').includes('table'));
  a.deepEqual(old,snapshot);
  G.claimStudy(old,'petal');G.claimStudy(old,'straight');
  const back=reload(old);a.deepEqual(back.study,old.study);
  a.deepEqual(back.room.furniture.cat,[32,97]);a.equal(back.room.hair,'star');
  a.deepEqual(back.gifts,['star']);a.equal(info(back).available,0);
  delete s.study;a.equal(info(reload(s)).correct,0);
});
test('23個集めるとトロフィーが使える。以後も星は増える。未取得品の不正な読み込みを防ぐ',()=>{
  const s=G.initial();
  for(const _ of Array.from({length:12}))finish(s,start(s,'3-kanji-read','next',10));
  a.equal(info(s).available,23);
  for(const id of G.prizes){a.equal(G.owned(s,'trophy'),false);a.equal(G.claimStudy(s,id),true)}
  a.equal(info(s).complete,true);a.equal(G.owned(s,'trophy'),true);
  G.equip(s.room,'trophy');a.deepEqual(reload(s),s);
  finish(s,start(s,'3-s-toys'));
  a.equal(info(s).correct,125);a.equal(info(s).available,0);
  const raw=G.initial();
  raw.room.furniture.trophy=[55,96];raw.room.furniture.kitchen=[35,90];
  a.deepEqual(reload(raw).room,G.initial().room);
  raw.studyGifts=['unknown','toString','star'];a.deepEqual(reload(raw).studyGifts,[]);
  raw.studyGifts=['sakura'];a.throws(()=>reload(raw));
  raw.studyGifts=[];raw.room.hairstyle='braids';a.throws(()=>reload(raw));
});
