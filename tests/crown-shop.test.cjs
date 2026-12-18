const test=require('node:test'),a=require('node:assert/strict');
const {G,S,Shop,Weekly,Monthly,Annual:A,CrownShop:C}=require('../scripts/load.cjs');
const {solve,months}=require('./annual-helpers.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const mix=['pearlrobe','starlace','dragonbox'];
const order=n=>C.sets[n].ids;

test('２つの売り場の24点は王冠のお店だけで買える。星や他のプレゼントとは別',()=>{
  const s=G.initial();months(s,2026);
  a.deepEqual(C.shelves.decor.kinds,['theme','mat','hair']);
  a.deepEqual(C.shelves.style.kinds,['dress','hairstyle','furniture']);
  a.equal(C.sets.length,8);a.equal(new Set(C.ids).size,24);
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
  a.deepEqual(s.crownShop,{orders:[mix],wish:[],decorWish:[]});a.deepEqual({...s,crownShop:before.crownShop},before);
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

test('どちらの売り場も最初の64通りすべてから４回でその売り場の全品を集められる',()=>{
  const initial=G.initial();
  for(let year=2023;year<=2027;year++)months(initial,year);
  for(const group of C.groups){
    const shelf=C.shelves[group],[first,second,last]=Object.values(shelf.categories);
    let count=0;
    for(const one of first)for(const two of second)for(const three of last){
      const s={...initial,crownShop:C.initial()},ids=[one,two,three];
      a.ok(C.buy(s,ids));count++;
      a.ok(!C.buy(s,ids));a.ok(!C.target(s,ids));
      for(const k of shelf.ids.filter(k=>!C.owned(s,k))){
        const pick=C.first(s,false,k);
        a.ok(pick.includes(k));a.ok(C.matches(s,pick,false));
      }
      for(let i=1;i<4;i++){
        const choice=C.first(s,false,'',group);a.ok(C.buy(s,choice));
        a.deepEqual(C.first(s,true,'',group),choice);
      }
      a.ok(shelf.ids.every(k=>G.owned(s,k)));a.deepEqual(C.first(s,false,'',group),[]);
      a.ok(C.full(s,group));a.notEqual(C.preferred(s),group);
      a.equal(C.buy(s,ids),false);a.deepEqual(C.wallet(s),{earned:5,spent:4,balance:1,full:false});
      if(count===64)a.deepEqual(reload(s),s);
    }
    a.equal(count,64);
  }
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


test('旧版の４組を全部集めた記録で、新しいおへやセットを４組購入しても過去の持ち物と家具配置を保持',()=>{
  const old=G.initial();
  for(let y=2018;y<=2026;y++)months(old,y);
  const orders=C.shelves.style.sets.map(set=>set.ids);
  old.crownShop={orders,wish:[]};
  for(const id of orders[0])G.previewGift(old.room,id);
  old.room.furniture.aquapalace=[70,87];
  let s=reload(old);
  a.equal(C.preferred(s),'decor');a.equal(C.wallet(s).balance,5);
  a.deepEqual(C.first(s),C.shelves.decor.sets[0].ids);
  for(const [i,{ids}] of C.shelves.decor.sets.entries()){
    a.ok(C.buy(s,ids));
    for(const id of ids)a.deepEqual(G.previewGift(s.room,id),[]);
    s=reload(s);
    a.equal(C.count(s,'decor'),(i+1)*3);
    a.equal(s.room.theme,ids[0]);a.equal(s.room.mat,ids[1]);a.equal(s.room.hair,ids[2]);
    a.deepEqual(s.room.furniture,old.room.furniture);
    a.equal(s.room.dress,old.room.dress);a.equal(s.room.hairstyle,old.room.hairstyle);
  }
  a.deepEqual(s.crownShop.orders.slice(0,4),orders);
  a.deepEqual(C.wallet(s),{earned:9,spent:8,balance:1,full:true});
  a.ok(C.ids.every(id=>G.owned(s,id)));a.deepEqual(C.first(s),[]);
  a.ok(!C.buy(s,order(4)));a.deepEqual(Shop.wallet(s),Shop.wallet(old));a.deepEqual(A.status(s),A.status(old));
});

test('どちらの３点も１個目から購入でき、ほしいものは売り場ごとに保持。共通の王冠を二重に使わない',()=>{
  let s=G.initial();
  const decor=['berrycafe','wyrmrug','shellpin'];
  a.ok(C.target(s,mix));a.ok(C.target(s,decor));s=reload(s);
  a.deepEqual(C.first(s),decor);a.deepEqual(C.wish(s,'style'),mix);
  a.ok(!C.buy(s,decor));months(s,2025);
  a.ok(C.buy(s,decor));a.ok(!C.buy(s,mix));
  s=reload(s);a.deepEqual(C.wish(s,'decor'),[]);a.deepEqual(C.first(s),mix);
  a.deepEqual(C.wallet(s),{earned:1,spent:1,balance:0,full:false});
  a.ok(C.target(s,order(5)));months(s,2026);a.ok(C.buy(s,mix));s=reload(s);
  a.deepEqual(C.first(s),order(5));a.deepEqual(C.wish(s,'style'),[]);
  a.deepEqual(C.wallet(s),{earned:2,spent:2,balance:0,full:false});
});

test('未購入の背景・マット・髪飾りを装備した記録や、売り場を混ぜた不正な注文を拒否する',()=>{
  const s=G.initial();months(s,2025);months(s,2026);
  const {ids}=C.shelves.decor.sets[0];
  for(const id of ids){
    const raw=G.copy(s);G.equip(raw.room,id);
    a.throws(()=>reload(raw));
  }
  const broken=[[ids[0],ids[1],mix[2]],[mix[0],ids[1],ids[2]],[ids[0],ids[2],ids[1]],['room',ids[1],ids[2]]];
  for(const order of broken){
    a.ok(!C.valid(order));a.ok(!C.target(s,order));a.ok(!C.buy(s,order));
    a.throws(()=>reload({...s,crownShop:{orders:[order]}}),/王冠/);
  }
  a.throws(()=>reload({...s,crownShop:{orders:[ids,['leafloft','tiderug','jamclip']]}}),/王冠/);
  a.deepEqual(reload({...s,crownShop:{orders:[],wish:ids,decorWish:mix}}).crownShop,C.initial());
  a.equal(G.themes.length,7);a.equal(G.mats.length-1,7);a.equal(G.hair.length-1,14);
});
