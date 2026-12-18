// １月〜12月の季節セット。月ごとに別の正解記録を使い、達成した月の品をあとから受け取れる。
const Monthly=(()=>{
  'use strict';
  const {sets,categories,items,ids,has}=missionSets([
    ['お正月',['plum','梅の晴れ着'],['newyear','初春まとめ髪'],['kotatsu','みかんのこたつ',[70,94,30],[16,94]]],
    ['雪まつり',['flake','雪のコート'],['icicle','こおりのあみ髪'],['igloo','かまくらソファ',[70,91,27],[15,91]]],
    ['ひなまつり',['hina','おひなさまの服'],['hime','つや黒ひめカット'],['hinadolls','ひなかざり',[71,91,26],[15,90]]],
    ['さくらの道',['school','さくらの制服'],['blush','さくらカール'],['swing','さくらブランコ',[70,90,28],[16,90]]],
    ['こどもの日',['happi','こいのぼりはっぴ'],['koi','青空しっぽ'],['streamers','こいのぼり',[86,85,20],[12,87]]],
    ['あじさいの雨',['hydrangea','あじさいの服'],['lilacbob','あじさいボブ'],['umbrellas','あじさいのかさ立て',[87,87,18],[12,87]]],
    ['七夕の夜',['tanabata','七夕のはごろも'],['milkyway','天の川ツイン'],['bamboo','七夕のささ',[87,86,19],[12,86]]],
    ['南の島',['hibiscus','南の島ワンピ'],['sunset','夕やけウェーブ'],['palmchair','南の島チェア',[71,92,25],[15,90]]],
    ['お月見',['harvest','お月見ワンピ'],['moontails','月うさぎだんご'],['dango','お月見だんご',[70,93,23],[15,90]]],
    ['ハロウィン',['pumpkin','かぼちゃの服'],['pumpkintwin','かぼちゃツイン'],['jackhouse','かぼちゃハウス',[87,86,19],[13,92]]],
    ['もみじの森',['maple','もみじケープ'],['russet','もみじあみ'],['autumnseat','もみじのベンチ',[70,92,26],[15,92]]],
    ['クリスマス',['santa','サンタドレス'],['evergreen','もみの木カール'],['xmastree','クリスマスツリー',[84,89,23],[14,89]]]
  ]);
  const initial=()=>({claimed:[]});
  const indexOf=key=>Number(key.slice(5,7))-1;
  const goals={correct:30,perSubject:5,days:7};
  // 集計の単位は「年月」。年をまたいだ正解の合算では目標を達成できない。
  function progress(daily,day){
    const key=day.slice(0,7),counts=Daily.subjects.map(()=>0),dates=[];
    for(let n=1;n<=31;n++){
      const date=key+'-'+String(n).padStart(2,'0'),row=daily.days[date];
      if(!row)continue;
      dates.push(date);
      row.counts.forEach((v,i)=>counts[i]+=v);
    }
    const correct=counts.reduce((total,n)=>total+n,0),days=dates.length;
    const subjects=counts.filter(n=>n>=goals.perSubject).length;
    const tasks=[
      {id:'correct',value:correct,goal:goals.correct},
      {id:'subjects',value:subjects,goal:counts.length},
      {id:'days',value:days,goal:goals.days}
    ].map(m=>({...m,done:m.value>=m.goal}));
    const done=tasks.filter(t=>t.done).length;
    return {key,index:indexOf(key),dates,days,counts,correct,subjects,tasks,done,complete:done===tasks.length};
  }
  function ledger(daily){
    const keys=new Set(Object.keys(daily.days).map(date=>date.slice(0,7)));
    const months=[...keys].sort().reverse().map(key=>progress(daily,key));
    const earned=sets.map(()=>0);
    // 去年の同じ季節に獲得した分も有効。ほかの月の品とは交換しない。
    for(const m of months)earned[m.index]+=m.done;
    return {months,earned,stickers:months.filter(m=>m.complete).length};
  }
  function balance(book,claimed,index){
    const used=sets[index].ids.filter(id=>claimed.includes(id)).length;
    const total=sets[index].ids.length;
    return {used,full:used===total,available:Math.min(book.earned[index],total)-used};
  }
  function status(s,day){
    const key=day.slice(0,7),book=ledger(s.daily),claimed=s.monthly.claimed;
    const month=book.months.find(m=>m.key===key)||progress(s.daily,key);
    const seasons=sets.map((_,i)=>balance(book,claimed,i));
    const available=seasons.reduce((sum,row)=>sum+row.available,0);
    return {...book,month,seasons,day,featured:month.index,claimed:claimed.length,available};
  }
  function claim(s,id){
    if(!has(id)||s.monthly.claimed.includes(id))return false;
    if(balance(ledger(s.daily),s.monthly.claimed,items[id].index).available<=0)return false;
    s.monthly.claimed.push(id);
    return true;
  }
  function restore(raw,daily){
    if(raw===undefined)return initial();
    if(!Array.isArray(raw?.claimed)||!raw.claimed.every(has))throw Error('季節の限定品の記録が正しくありません');
    const claimed=[...new Set(raw.claimed)],book=ledger(daily);
    if(sets.some((_,i)=>balance(book,claimed,i).available<0))throw Error('月ごとの達成数を超えています');
    return {claimed};
  }
  const notices=new WeakMap();
  function check(s,t,day,before){
    const m=progress(s.daily,day);
    const reached=m.tasks.filter((task,i)=>task.done&&!before.tasks[i].done);
    if(reached.length)notices.set(t,{index:m.index,ids:reached.map(task=>task.id),complete:m.complete});
  }
  return {sets,categories,items,ids,has,initial,goals,progress,ledger,status,claim,restore,check,notice:t=>notices.get(t)};
})();
