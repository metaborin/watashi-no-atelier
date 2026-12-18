// 週の目標と限定品。日別の正解数を使い、あとから開いた週の分も受け取れる。
const Weekly=(()=>{
  'use strict';
  const categories={dress:[],hairstyle:[],furniture:[]},items={};
  // 服・髪型・家具の順。家具には標準位置と「ならべかえ」の位置を指定する。
  const sets=[
    ['月うさぎのお茶会',['moonbunny','月うさぎワンピ'],['pinkloop','うさももループ'],['teatime','うさぎのワゴン',[70,92,25],[15,90]]],
    ['オーロラの海',['aurora','オーロラドレス'],['tide','オーロラウェーブ'],['jelly','くらげランプ',[87,85,17],[12,87]]],
    ['はちみつの森',['bee','みつばちの服'],['honeyroll','はちみつロール'],['honeychair','はちみついす',[71,92,24],[14,91]]],
    ['星のゆうびん屋さん',['postgirl','星のゆうびん服'],['starplait','星あかりあみ'],['postbox','つばさポスト',[13,89,17],[87,85]]],
    ['すずらんの庭',['lily','すずらんのドレス'],['leafbob','若葉ボブ'],['lilylamp','すずらんランプ',[87,86,17],[12,85]]],
    ['気球で空のたび',['pilot','気球のパイロット'],['breeze','そよ風ショート'],['balloon','気球のいす',[71,91,22],[13,89]]],
    ['おかしの家',['cookie','クッキーワンピ'],['vanilla','チョコバニラ'],['candychest','おかしのたんす',[70,91,23],[15,90]]],
    ['あさがおの夏祭り',['yukata','あさがおのゆかた'],['festival','なつまつりヘア'],['icebar','かき氷屋さん',[70,91,26],[15,92]]],
    ['まほうの図書館',['reader','図書館のケープ'],['grape','ぶどう色のあみこみ'],['bookstand','まほうの本だい',[13,89,18],[88,86]]],
    ['メロンソーダ',['melon','メロンソーダの服'],['sodatwin','ソーダツイン'],['sodachair','ソーダのいす',[70,93,23],[14,91]]],
    ['バラのぶとう会',['roseball','バラのドレス'],['ringlet','金色のたてロール'],['carriage','バラの馬車',[71,93,28],[16,93]]],
    ['銀河のぼうけん',['spacesuit','うちゅう服'],['silver','銀河ショート'],['rocket','ロケット本だな',[88,85,17],[13,85]]]
  ].map(([title,...parts],index)=>({title,ids:parts.map(([id,name,place,alternate],i)=>{
    const category=Object.keys(categories)[i];
    categories[category].push(id);
    items[id]={id,name,category,index,place,alternate};
    return id;
  })}));
  const ids=Object.keys(items);
  const has=id=>typeof id==='string'&&Object.hasOwn(items,id);
  const initial=()=>({claimed:[]});
  const dayAt=n=>new Date(n*86400000).toISOString().slice(0,10);
  const offset=n=>((n+3)%7+7)%7; // 1970年1月1日は木曜日
  const monday=day=>{const n=Daily.ordinal(day);return dayAt(n-offset(n))};
  const featured=start=>{
    const week=Math.floor((Daily.ordinal(start)-Daily.ordinal('2026-12-14'))/7);
    return (week%sets.length+sets.length)%sets.length;
  };
  function progress(daily,day){
    const start=monday(day),n=Daily.ordinal(start),counts=[0,0,0,0];
    const dates=Array.from({length:7},(_,i)=>dayAt(n+i));
    const marks=dates.map(date=>{
      const row=daily.days[date];
      if(!row)return 0;
      row.counts.forEach((amount,i)=>counts[i]+=amount);
      return row.counts.reduce((total,amount)=>total+amount,0);
    });
    const correct=marks.reduce((sum,n)=>sum+n,0),subjects=counts.filter(Boolean).length,days=marks.filter(Boolean).length;
    const tasks=[
      {id:'ten',value:correct,goal:10},
      {id:'subjects',value:subjects,goal:Daily.subjects.length},
      {id:'days',value:days,goal:3}
    ].map(m=>({...m,done:m.value>=m.goal}));
    const done=tasks.filter(t=>t.done).length;
    return {start,end:dates[6],dates,marks,counts,days,subjects,correct,tasks,done,complete:done===tasks.length};
  }
  // 達成数は正解記録から毎回復元。受け取り済みの品のIDだけを保存する。
  function ledger(daily){
    const starts=new Set(Object.keys(daily.days).map(monday));
    const weeks=[...starts].sort().reverse().map(start=>progress(daily,start));
    const earned=weeks.reduce((n,w)=>n+w.done,0);
    return {weeks,earned,medals:weeks.filter(w=>w.complete).length};
  }
  function status(s,day){
    const book=ledger(s.daily),claimed=s.weekly.claimed.length;
    const start=monday(day),week=book.weeks.find(w=>w.start===start)||progress(s.daily,day);
    return {...book,week,day,featured:featured(start),claimed,full:claimed===ids.length,
      available:Math.max(0,Math.min(book.earned,ids.length)-claimed)};
  }
  function claim(s,id){
    if(!has(id)||s.weekly.claimed.includes(id)||ledger(s.daily).earned<=s.weekly.claimed.length)return false;
    s.weekly.claimed.push(id);
    return true;
  }
  function restore(raw,daily){
    if(raw===undefined)return initial();
    if(!Array.isArray(raw?.claimed)||!raw.claimed.every(has))throw Error('今週の限定品の記録が正しくありません');
    const claimed=[...new Set(raw.claimed)];
    if(claimed.length>ledger(daily).earned)throw Error('週の達成数を超えています');
    return {claimed};
  }
  // 同じ１問で複数の目標を達成することもある。通知はその解答中だけ。
  const notices=new WeakMap();
  function check(s,t,day,before){
    const week=progress(s.daily,day);
    const completed=week.tasks.filter((m,i)=>m.done&&!before.tasks[i].done);
    if(!completed.length)return;
    notices.set(t,{ids:completed.map(t=>t.id),complete:week.complete});
  }
  return {sets,categories,items,ids,has,initial,monday,featured,progress,ledger,status,claim,restore,check,notice:t=>notices.get(t)};
})();
