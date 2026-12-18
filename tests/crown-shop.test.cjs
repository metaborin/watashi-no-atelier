const test=require('node:test'),a=require('node:assert/strict');
const {G,S,Shop,Weekly,Monthly,Annual:A,CrownShop:C}=require('../scripts/load.cjs');
const {solve,months}=require('./annual-helpers.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const mix=['pearlrobe','starlace','dragonbox'];
const order=n=>C.sets[n].ids;

test('４テーマの12点は王冠のお店だけで買える。星や他のプレゼントとは別',()=>{
  const s=G.initial();months(s,2026);
  a.deepEqual(C.kinds,['dress','hairstyle','furniture']);
  a.equal(C.sets.length,4);a.equal(new Set(C.ids).size,12);
  a.equal(A.earned(s),3);a.deepEqual(C.wallet(s),{earned:1,spent:0,balance:1,full:false});
  for(const id of C.ids){
    a.equal(G.kind(id),C.items[id].category);a.equal(G.equipment[id],C.items[id].name);
    a.equal(G.owned(s,id),false);a.equal(A.has(id),false);a.equal(G.rewards[id],undefined);
    a.equal(Shop.buy(s,id),false);a.equal(G.claimStudy(s,id),false);
    a.equal(Weekly.claim(s,id),false);a.equal(Monthly.claim(s,id),false);
    if(G.kind(id)==='furniture')a.deepEqual(G.pieces[id],C.items[id].place);
  }
  for(const id of ['toString','constructor','__proto__','crown','seasonclock',null,{},[mix[0]]])a.equal(C.has(id),false);
});

test('11種類でほしいものを保存。１周目の王冠で購入してもシール、年間セット、星、学習記録はそのまま',()=>{
  let s=G.initial();months(s,2026,1,11);
  for(let i=0;i<29;i++)solve(s,'2026-12-0'+(1+i%6),i);
  a.ok(Shop.buy(s,'panda'));a.ok(Shop.target(s,'mage'));
  a.ok(Weekly.claim(s,'teatime'));a.ok(Monthly.claim(s,'plum'));a.ok(G.claimStudy(s,'straight'));
  a.ok(C.target(s,mix));a.ok(!C.buy(s,mix));s=reload(s);
  a.deepEqual(C.first(s),mix);a.deepEqual(C.first(s,false,'sonata'),order(1));
  a.equal(C.wallet(s).balance,0);
  a.equal(A.notice(solve(s,'2026-12-31')),1);
  const before=G.copy(s),book=A.status(s),stars=Shop.wallet(s);
  const ids=C.first(s);a.ok(C.buy(s,ids));ids.reverse();
  a.deepEqual(s.crownShop,{orders:[mix],wish:[]});a.deepEqual({...s,crownShop:before.crownShop},before);
  for(const id of [...A.ids,...mix])a.ok(G.owned(s,id));
  for(const id of mix)G.previewGift(s.room,id);
  s=reload(s);
  a.equal(s.room.dress,mix[0]);a.equal(s.room.hairstyle,mix[1]);a.ok(s.room.furniture[mix[2]]);
  a.deepEqual(A.status(s),book);a.deepEqual(Shop.wallet(s),stars);
  a.deepEqual(C.wallet(s),{earned:1,spent:1,balance:0,full:false});
  a.equal(C.buy(s,mix),false);a.equal(C.buy(s,order(2)),false);
  a.ok(C.target(s,order(2)));months(s,2027,1,11);
  a.equal(C.wallet(s).balance,0);
  a.equal(A.notice(months(s,2027,12,12)),2);
  a.ok(C.buy(s,C.first(s)));
  a.deepEqual(C.wallet(reload(s)),{earned:2,spent:2,balance:0,full:false});
  a.deepEqual(s.crownShop.orders,[mix,order(2)]);
  a.equal(A.earned(s),3);a.equal(Monthly.ledger(s.daily).stickers,24);
});

test('64通りの組み合わせを選べる。どの３点から買っても全品を集められる',()=>{
  const initial=G.initial();
  for(let year=2023;year<=2027;year++)months(initial,year);
  const {dress,hairstyle,furniture}=C.categories;
  let count=0;
  for(const d of dress)for(const h of hairstyle)for(const f of furniture){
    const s={...initial,crownShop:C.initial()},ids=[d,h,f];
    a.ok(C.buy(s,ids));count++;
    a.ok(!C.buy(s,ids));a.ok(!C.target(s,ids));
    for(const k of C.ids.filter(k=>!C.owned(s,k))){
      const pick=C.first(s,false,k);
      a.ok(pick.includes(k));a.ok(C.matches(s,pick,false));
    }
    for(let i=1;i<4;i++){
      const choice=C.first(s);a.ok(C.buy(s,choice));
      a.deepEqual(C.first(s,true),choice);
    }
    a.ok(C.ids.every(k=>G.owned(s,k)));a.deepEqual(C.first(s),[]);
    a.equal(C.buy(s,ids),false);a.deepEqual(C.wallet(s),{earned:5,spent:4,balance:1,full:true});
    if(count===64)a.deepEqual(reload(s),s);
  }
  a.equal(count,64);
});

test('不正な商品、重複、個数違い、未獲得の王冠で購入できない。記録の復元でも検証',()=>{
  const s=G.initial();months(s,2026);
  const malformed=[null,{},[],42,'pearlrobe',new Array(3),mix.slice(1),[...mix,'jade'],[...mix].reverse(),
    ['panda',...mix.slice(1)],['jade','sonata','dragonbox'],['jade','starlace','__proto__'],[[mix[0]],...mix.slice(1)]];
  const before=G.copy(s);
  for(const ids of malformed){
    a.ok(!C.buy(s,ids));a.ok(!C.target(s,ids));
    a.throws(()=>reload({...s,crownShop:{orders:[ids]}}),/王冠/);
  }
  a.deepEqual(s,before);
  for(const raw of [null,[],{orders:42},{orders:[mix,mix]},{orders:[order(0),order(1)],balance:100}]){
    a.throws(()=>reload({...s,crownShop:raw}),/王冠/);
  }
  const fake=reload({...G.initial(),crownShop:{balance:200,earned:200,orders:[],wish:order(0)}});
  a.equal(C.wallet(fake).balance,0);a.ok(!C.buy(fake,order(0)));
  for(const id of mix){
    const bad=G.copy(s);G.equip(bad.room,id);
    if(G.kind(id)==='furniture')a.ok(!reload(bad).room.furniture[id]);
    else a.throws(()=>reload(bad));
  }
});

test('保存するめあては１つ。取り消し、変更、別の３点を買った後の保持、重なる品を買った後の解除',()=>{
  const s=G.initial();months(s,2025);months(s,2026);
  const ids=[...mix];a.ok(C.target(s,ids));ids.reverse();a.deepEqual(s.crownShop.wish,mix);
  a.ok(C.target(s,mix));a.deepEqual(s.crownShop.wish,[]);
  a.ok(C.target(s,order(2)));a.ok(C.target(s,mix));
  a.ok(C.buy(s,order(2)));a.deepEqual(reload(s).crownShop.wish,mix);
  a.ok(C.buy(s,order(1)));a.deepEqual(s.crownShop.wish,[]);
  s.crownShop.wish=mix;a.deepEqual(reload(s).crownShop.wish,[]);
});

test('旧版で集めた王冠を初回から使える。進行中の解答と初年のプレゼントを保持',()=>{
  const old=G.initial();months(old,2025);months(old,2026);
  for(const id of A.ids)G.previewGift(old.room,id);
  old.study.subject='算数';S.begin(old.study,'3-m-times').tasks[0].value='7';
  delete old.crownShop;
  const s=reload(old);a.deepEqual(s,{...old,crownShop:C.initial()});
  a.equal(C.wallet(s).balance,2);a.ok(C.buy(s,mix));
  const next=reload(s);
  a.equal(C.wallet(next).balance,1);a.deepEqual(next.room,old.room);a.deepEqual(next.study,old.study);
  a.equal(S.active(next.study).tasks[0].value,'7');a.deepEqual(A.status(next),A.status(old));
});
