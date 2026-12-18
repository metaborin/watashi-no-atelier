// 星のお店。商品IDと星の数は記録の一部。値段を変えるときは新しいIDで追加する。
const StarShop=(()=>{
  'use strict';
  // 絵の左上から順。家具は標準位置 [中心, 足元, 幅] と「ならべかえ」の位置も持つ。
  const shelves={
    dress:[
      ['panda','パンダニット',10],['lemon','レモンワンピ',15],['sport','スポーツセット',20],['detective','名たんてい',30],
      ['artist','絵かきさん',20],['pastry','ケーキ屋さん',35],['florist','お花屋さん',40],['band','音楽隊の服',45],
      ['mage','月のまほう使い',50],['wing','ちょうのドレス',60],['swan','白鳥のバレエ',65],['rainbow','にじのドレス',80]
    ],
    hairstyle:[
      ['crown','あみこみヘア',15],['ink','黒がみボブ',5],['sidebraid','よこみつあみ',20],
      ['topknot','ひとつおだんご',10],['gold','はちみつカール',25],['bubble','たまねぎツイン',25],
      ['lavender','すみれウェーブ',45],['rose','ねこ耳ピンク',55],['aqua','空色ポニー',35],
      ['peachpuff','ももツイン',30],['sea','ミントボブ',40],['indigo','夜空リボン',60]
    ],
    furniture:[
      ['macaron','マカロンいす',5,[87,85,15],[11,90]],
      ['donut','ドーナツねこ',20,[14,95,17],[71,93]],
      ['fridge','いちごれいぞうこ',35,[88,84,17],[12,85]],
      ['teacup','カップソファ',40,[71,92,24],[14,91]],
      ['cakes','ケーキケース',50,[70,90,26],[15,87]],
      ['icecart','アイスワゴン',70,[70,93,27],[16,90]],
      ['train','おもちゃの汽車',10,[72,96,22],[14,95]],
      ['rocker','ゆらゆら木馬',20,[13,90,18],[72,89]],
      ['scope','天体ぼうえん鏡',30,[87,85,18],[12,85]],
      ['sewing','ミシン台',40,[70,91,24],[14,93]],
      ['harp','金のハープ',50,[12,86,18],[88,83]],
      ['dollhouse','ドールハウス',65,[72,92,27],[15,90]],
      ['unicorn','ユニコーン',15,[14,93,15],[70,90]],
      ['mushroom','きのこランプ',25,[52,80,13],[89,83]],
      ['lemontree','レモンの木',30,[89,85,17],[12,83]],
      ['castle','お城のガラス玉',45,[52,96,13],[89,98]],
      ['cloudbed','雲のベッド',75,[72,94,29],[16,93]],
      ['carousel','メリーゴーランド',80,[70,91,25],[15,90]]
    ]
  };
  const categories={},items={};
  for(const [category,rows] of Object.entries(shelves)){
    categories[category]=rows.map(([id,name,price,place,alternate])=>{
      items[id]={id,name,price,category,place,alternate};
      return id;
    });
  }
  const ids=Object.keys(items);
  const has=id=>typeof id==='string'&&Object.hasOwn(items,id);
  const initial=()=>({bought:[],goal:''});
  // 正解の星とボーナスの合計から、持っている商品の合計だけを差し引く。
  function wallet(s){
    const earned=Study.stars(s.study)+Daily.ledger(s.daily).total;
    const spent=s.shop.bought.reduce((n,id)=>n+items[id].price,0);
    return {earned,spent,balance:earned-spent};
  }
  function buy(s,id){
    if(!has(id)||s.shop.bought.includes(id)||wallet(s).balance<items[id].price)return false;
    s.shop.bought.push(id);
    if(s.shop.goal===id)s.shop.goal='';
    return true;
  }
  function target(s,id){
    if(id!==''&&(!has(id)||s.shop.bought.includes(id)))return false;
    s.shop.goal=id;
    return true;
  }
  function restore(raw,study,daily){
    if(raw===undefined)return initial();
    const invalid=()=>{throw Error('お店の記録が正しくありません')};
    if(!Array.isArray(raw?.bought)||!raw.bought.every(has))invalid();
    const shop={bought:[...new Set(raw.bought)],goal:''};
    if(wallet({study,shop,daily}).balance<0)invalid();
    if(has(raw.goal)&&!shop.bought.includes(raw.goal))shop.goal=raw.goal;
    return shop;
  }
  return {ids,items,categories,has,initial,wallet,buy,target,restore};
})();
