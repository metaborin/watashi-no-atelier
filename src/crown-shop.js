// １回の注文で同じ売り場の３段から１点ずつ。どちらの売り場も王冠１個。
const CrownShop=(()=>{
  'use strict';
  const style=missionSets([
    ['海のお城',['pearlrobe','真珠のドレス'],['ripple','なみのツイン'],['aquapalace','お城の水そう',[76,94,28],[16,94]]],
    ['星の音楽会',['sonata','音楽会ドレス'],['starlace','星のポニー'],['grandkeys','星空のピアノ',[76,94,31],[17,93]]],
    ['いちごのお茶会',['fraisier','いちごエプロン'],['berryloops','いちごだんご'],['berrychair','いちごのいす',[76,94,28],[16,94]]],
    ['こりゅうの森',['jade','金のりゅうの服'],['coppertail','木の葉のあみ髪'],['dragonbox','こりゅうの宝箱',[76,94,29],[16,94]]]
  ]);
  const decor=missionSets([
    ['海のお城',['coralhall','真珠の宮殿'],['tiderug','貝がらマット'],['shellpin','真珠のピン']],
    ['星の音楽会',['moonhall','星空のホール'],['noterug','音符のマット'],['notebow','星のリボン']],
    ['いちごのお茶会',['berrycafe','いちごカフェ'],['jamrug','いちごマット'],['jamclip','いちごのピン']],
    ['こりゅうの森',['leafloft','木の上の家'],['wyrmrug','りゅうマット'],['wingclip','つばさのピン']]
  ],['theme','mat','hair']);
  const shelves={style,decor},groups=Object.keys(shelves);
  const categories={...style.categories,...decor.categories},items={...style.items,...decor.items};
  const ids=Object.keys(items),sets=[...style.sets,...decor.sets];
  const groupOf=id=>style.has(id)?'style':decor.has(id)?'decor':'';
  const has=id=>!!groupOf(id);
  const initial=()=>({orders:[],wish:[],decorWish:[]});
  const wishKey=group=>group==='decor'?'decorWish':'wish';
  const wish=(s,group)=>s.crownShop[wishKey(group)];
  function valid(ids){
    if(!Array.isArray(ids)||ids.length!==3)return false;
    const shelf=shelves[groupOf(ids[0])];
    return !!shelf&&shelf.kinds.every((kind,i)=>shelf.has(ids[i])&&items[ids[i]].category===kind);
  }
  const owned=(s,id)=>has(id)&&s.crownShop.orders.some(order=>order.includes(id));
  const matches=(s,ids,mine)=>valid(ids)&&ids.every(id=>owned(s,id)===mine);
  const same=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
  const count=(s,group)=>shelves[group].ids.filter(id=>owned(s,id)).length;
  const full=(s,group)=>count(s,group)===shelves[group].ids.length;
  // 王冠の総数はシールから計算。２つの売り場で同じ残高を使う。
  function wallet(s){
    const earned=Annual.status(s).crowns,spent=s.crownShop.orders.length;
    return {earned,spent,balance:earned-spent,full:spent===sets.length};
  }
  function buy(s,ids){
    if(!matches(s,ids,false)||wallet(s).balance<1)return false;
    s.crownShop.orders.push([...ids]);
    const key=wishKey(groupOf(ids[0]));
    if(s.crownShop[key].some(id=>ids.includes(id)))s.crownShop[key]=[];
    return true;
  }
  function target(s,ids){
    if(!matches(s,ids,false))return false;
    const key=wishKey(groupOf(ids[0]));
    s.crownShop[key]=same(s.crownShop[key],ids)?[]:[...ids];
    return true;
  }
  // 集め終えた売り場からは、まだ買える品がある方へ案内する。
  function preferred(s){
    if(wish(s,'decor').length)return 'decor';
    return groups.find(group=>!full(s,group))||groupOf(s.crownShop.orders.at(-1)[0]);
  }
  // 編集画面で指定した品、ほしいもの、そろいのテーマ、残った品の順で試す。
  function first(s,mine=false,id='',group=groupOf(id)||preferred(s)){
    const shelf=shelves[group];
    if(mine)return [...(s.crownShop.orders.findLast(row=>shelf.has(row[0]))||[])];
    const pick=shelf.has(id)&&!owned(s,id)?items[id]:null;
    if(!pick&&wish(s,group).length)return [...wish(s,group)];
    const theme=pick?shelf.sets[pick.index]:shelf.sets.find(row=>matches(s,row.ids,false));
    const ids=shelf.kinds.map((kind,i)=>{
      if(theme&&!owned(s,theme.ids[i]))return theme.ids[i];
      return categories[kind].find(k=>!owned(s,k));
    });
    return valid(ids)?ids:[];
  }
  function restore(raw,daily){
    if(raw===undefined)return initial();
    const invalid=()=>{throw Error('王冠のお店の記録が正しくありません')};
    if(!Array.isArray(raw?.orders)||raw.orders.length>sets.length)invalid();
    const shop=initial(),s={daily,crownShop:shop};
    for(const order of raw.orders){
      if(!matches(s,order,false))invalid();
      shop.orders.push([...order]);
    }
    if(wallet(s).balance<0)invalid();
    // 初版の注文と「ほしいもの」は同じ項目で引き継ぐ。
    for(const group of groups){
      const key=wishKey(group),choice=raw[key];
      if(matches(s,choice,false)&&groupOf(choice[0])===group)shop[key]=[...choice];
    }
    return shop;
  }
  return {shelves,groups,groupOf,sets,items,categories,ids,has,initial,valid,owned,matches,same,
    count,full,wallet,buy,target,wish,preferred,first,restore};
})();
