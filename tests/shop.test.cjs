const test=require('node:test');
const a=require('node:assert/strict');
const {G,L,S,Shop}=require('../scripts/load.cjs');
const reload=s=>G.restore(JSON.stringify(s));
const wallet=Shop.wallet;
const today='2026-12-18'; // この日のピックアップは算数。国語だけで５問以上正解すると合計＋３。
function practise(s,n){
  s.study.subject='国語';
  const id='3-kanji-read',size=L.byId[id].questions.length;
  for(let i=0;i<n;i++){
    const t=S.begin(s.study,id,'from',1,L.byId[id].questions[i%size].id).tasks[0];
    t.value=G.question(t).answer;
    G.respond(s,t,'check',today);S.advance(s.study);
  }
}
function purchase(s,id){
  const ok=Shop.buy(s,id);
  if(ok)G.previewGift(s.room,id);
  return ok;
}
test('星のお店は既存の持ち物とは別の42点。売価・表示先・家具の位置がすべて有効',()=>{
  const s=G.initial();
  a.deepEqual(Object.values(Shop.categories).map(list=>list.length),[12,12,18]);
  a.equal(new Set(Shop.ids).size,42);
  a.equal(new Set(Shop.ids.map(id=>G.equipment[id])).size,42);
  a.equal(new Set([...G.outfits,...G.hairstyles,...G.hair,...Object.keys(G.pieces)]).size,28+19+11+43);
  for(const id of Shop.ids){
    const {category,price,name,place,alternate}=Shop.items[id];
    a.equal(G.kind(id),category);a.equal(G.equipment[id],name);
    a.ok(!G.owned(s,id)&&!G.prizes.includes(id)&&!Object.hasOwn(G.rewards,id));
    a.ok(Number.isInteger(price)&&price%5===0&&price>=5&&price<=80);
    if(category==='furniture'){
      a.deepEqual(G.pieces[id],place);
      const w=place[2];a.ok(w>0);
      for(const [x,y] of [place,alternate])a.ok(x-w/2>=0&&x+w/2<=100&&y<=100&&y>=71);
    }
  }
});
test('使える星は正解で増え、答えの表示・再読み込み・二重採点では増えない',()=>{
  const s=G.initial();
  a.deepEqual(wallet(s),{earned:0,spent:0,balance:0});
  const r=S.begin(s.study,'3-m-times');
  G.respond(s,r.tasks[0],'explain',today);S.advance(s.study);
  for(const [i,t] of r.tasks.slice(1).entries()){
    t.hint=i===0;t.value=G.question(t).answer;
    G.respond(s,t,'check',today);G.respond(s,t,'check',today);S.advance(s.study);
  }
  a.equal(wallet(s).balance,7);a.equal(Shop.buy(s,'topknot'),false);
  const retry=S.retry(s.study,r);
  const t=retry.tasks[0];t.value=G.question(t).answer;G.respond(s,t,'check',today);
  a.equal(wallet(reload(s)).balance,10);
  a.equal(purchase(s,'topknot'),true);a.equal(s.room.hairstyle,'topknot');
  a.deepEqual(wallet(reload(s)),{earned:10,spent:10,balance:0});
  a.equal(G.giftInfo(s).available,1);
  a.equal(G.claimStudy(s,'baker'),true);a.equal(wallet(s).balance,0);
  a.equal(G.owned(reload(s),'topknot'),true);
});
test('不明なID・所持品・残高不足で購入しても星や部屋を変えない。買える状態での二度押しも防ぐ',()=>{
  const s=G.initial();
  practise(s,62);
  const old=G.copy(s);
  for(const id of [null,{},['ink'],'__proto__','constructor','toString','none','pony','sakura','star','trophy']){
    a.equal(purchase(s,id),false);
    a.equal(Shop.target(s,id),false);
  }
  a.equal(purchase(s,'rainbow'),false);
  a.deepEqual(s,old);
  a.equal(purchase(s,'macaron'),true);
  const receipt=G.copy(s);
  a.equal(purchase(s,'macaron'),false);a.equal(Shop.target(s,'macaron'),false);
  a.deepEqual(s,receipt);
  a.equal(wallet(s).balance,60);
  a.equal(purchase(s,'wing'),true);a.equal(wallet(reload(s)).balance,0);
});
test('目標を変更・解除できる。別の品を買っても残り、目標の品を買うと消える',()=>{
  const s=G.initial();
  a.equal(Shop.target(s,'indigo'),true);a.equal(reload(s).shop.goal,'indigo');
  Shop.target(s,'panda');a.equal(s.shop.goal,'panda');
  Shop.target(s,'');a.equal(s.shop.goal,'');
  Shop.target(s,'cloudbed');practise(s,72);
  purchase(s,'ink');a.equal(s.shop.goal,'cloudbed');a.equal(Shop.buy(s,'cloudbed'),false);
  practise(s,5);
  a.equal(purchase(s,'cloudbed'),true);a.equal(s.shop.goal,'');
  a.equal(wallet(s).balance,0);a.equal(G.owned(s,'table'),true);
  a.equal(s.room.furniture.table,undefined);a.deepEqual(reload(s).room,s.room);
});
test('旧版の星・全単元ごほうび・お話・トロフィーを引き継ぎ、買い物しても累計とごほうびは維持',()=>{
  const old=G.initial();
  practise(old,128);
  for(const id of G.prizes)a.equal(G.claimStudy(old,id),true);
  G.equip(old.room,'trophy');
  old.gifts.push('star');old.room.hair='star';delete old.shop;delete old.daily;
  const s=reload(old),before=G.giftInfo(s);
  a.deepEqual(s.shop,Shop.initial());a.equal(wallet(s).balance,128);
  for(const id of ['rainbow','aqua','macaron'])a.equal(purchase(s,id),true);
  a.deepEqual(G.giftInfo(s),before);a.equal(G.owned(s,'trophy'),true);
  a.ok(s.room.furniture.trophy);a.deepEqual(s.gifts,['star']);
  a.deepEqual(wallet(s),{earned:128,spent:120,balance:8});
  const t=reload(s);
  practise(t,5);
  a.deepEqual(wallet(reload(t)),{earned:136,spent:120,balance:16});
});
test('記録ファイルでは商品IDを照合し、書き換えられた残高や購入数を信用しない',()=>{
  const s=G.initial();practise(s,12);purchase(s,'ink');
  s.shop.balance=99999;s.shop.spent=-1;s.shop.bought.push('ink');
  s.shop.goal='ink';
  const clean=reload(s);a.deepEqual(clean.shop,{bought:['ink'],goal:''});
  a.equal(wallet(clean).balance,10);
  for(const bad of [null,42,{bought:'ink'},{bought:['__proto__']},{bought:['ghost']},{bought:['rainbow']}]){
    a.throws(()=>reload({...s,shop:bad}));
  }
  const unowned=G.initial();unowned.room.dress='rainbow';a.throws(()=>reload(unowned));
  unowned.room=G.startRoom();unowned.room.furniture.cloudbed=[4,2];
  a.deepEqual(reload(unowned).room,G.startRoom());
});
test('全42点を順に購入・再読込。全品購入後も練習で星は増え、買ったものはいつでも使える',()=>{
  const total=Shop.ids.reduce((n,k)=>n+Shop.items[k].price,0);
  let s=G.initial();practise(s,total-3);
  const old=G.giftInfo(s);
  for(const id of Shop.ids){
    const previous=wallet(s).balance;
    a.equal(purchase(s,id),true);a.equal(G.owned(s,id),true);
    s=reload(s);
    a.equal(wallet(s).balance,previous-Shop.items[id].price);
    a.equal(purchase(s,id),false);a.deepEqual(G.giftInfo(s),old);
  }
  a.equal(s.shop.bought.length,42);a.equal(wallet(s).balance,0);
  practise(s,3);G.equip(s.room,'aqua');G.equip(s.room,'panda');
  a.equal(wallet(s).balance,3);a.deepEqual(reload(s),s);
});
