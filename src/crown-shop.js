// 王冠１個で、未購入の服・髪型・家具を１点ずつ選ぶ。注文１件が王冠１個分。
const CrownShop=(()=>{
  'use strict';
  const catalog=missionSets([
    ['海のお城',['pearlrobe','真珠のドレス'],['ripple','なみのツイン'],['aquapalace','お城の水そう',[76,94,28],[16,94]]],
    ['星の音楽会',['sonata','音楽会ドレス'],['starlace','星のポニー'],['grandkeys','星空のピアノ',[76,94,31],[17,93]]],
    ['いちごのお茶会',['fraisier','いちごエプロン'],['berryloops','いちごだんご'],['berrychair','いちごのいす',[76,94,28],[16,94]]],
    ['こりゅうの森',['jade','金のりゅうの服'],['coppertail','木の葉のあみ髪'],['dragonbox','こりゅうの宝箱',[76,94,29],[16,94]]]
  ]);
  const {items,sets,categories,has}=catalog,kinds=Object.keys(categories);
  const initial=()=>({orders:[],wish:[]});
  const valid=ids=>Array.isArray(ids)&&ids.length===kinds.length&&
    kinds.every((kind,i)=>has(ids[i])&&items[ids[i]].category===kind);
  const owned=(s,id)=>has(id)&&s.crownShop.orders.some(order=>order.includes(id));
  const matches=(s,ids,mine)=>valid(ids)&&ids.every(id=>owned(s,id)===mine);
  const same=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
  // 王冠の総数はシールから計算。使っても年間の周回数や特別な３点は変わらない。
  function wallet(s){
    const earned=Annual.status(s).crowns,spent=s.crownShop.orders.length;
    return {earned,spent,balance:earned-spent,full:spent===sets.length};
  }
  function buy(s,ids){
    if(!matches(s,ids,false)||wallet(s).balance<1)return false;
    s.crownShop.orders.push([...ids]);
    if(s.crownShop.wish.some(id=>ids.includes(id)))s.crownShop.wish=[];
    return true;
  }
  function target(s,ids){
    if(!matches(s,ids,false))return false;
    s.crownShop.wish=same(s.crownShop.wish,ids)?[]:[...ids];
    return true;
  }
  // 最初は保存した組み合わせ、なければ３点とも選べるテーマを優先。
  function first(s,mine=false,id=''){
    const {orders,wish}=s.crownShop;
    if(mine)return orders.length?[...orders.at(-1)]:[];
    const pick=has(id)&&!owned(s,id)?items[id]:null;
    if(!pick&&wish.length)return [...wish];
    const theme=pick?sets[pick.index]:sets.find(row=>matches(s,row.ids,false));
    const ids=kinds.map((kind,i)=>{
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
    if(matches(s,raw.wish,false))shop.wish=[...raw.wish];
    return shop;
  }
  return {...catalog,kinds,initial,valid,owned,matches,same,wallet,buy,target,first,restore};
})();
