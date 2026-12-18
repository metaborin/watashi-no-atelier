// 各月の１枚目で１周目、２枚目で２周目。シールは消費せず、過去の記録から毎回復元する。
const Annual=(()=>{
  'use strict';
  const catalog=missionSets([
    ['四季の花時計',['bloomgown','花めぐりドレス'],['garlandbraid','花かんむりあみ'],['seasonclock','四季の花時計',[87,92,16.5],[13,92]]]
  ]);
  const goal=Monthly.sets.length;
  function progress(book){
    const slots=Monthly.sets.map(()=>[]);
    // 月の台帳は新しい順。古いシールから１周ずつに振り分ける。
    for(let i=book.months.length-1;i>=0;i--){
      const month=book.months[i];
      if(month.complete)slots[month.index].push(month.key);
    }
    const sizes=slots.map(slot=>slot.length);
    const crowns=Math.min(...sizes),total=Math.max(1,...sizes);
    const rows=Array.from({length:total},(_,i)=>{
      const stickers=slots.map(slot=>slot[i]||'');
      const count=stickers.filter(Boolean).length;
      return {number:i+1,stickers,count,complete:count===goal};
    });
    const current=rows[Math.min(crowns,total-1)];
    return {rows,current,crowns,unlocked:crowns>0};
  }
  const status=s=>progress(Monthly.ledger(s.daily));
  // 最後のシールで自動入手。受け取り操作も、部屋や星の変更もない。
  const earned=s=>status(s).unlocked?catalog.ids.length:0;
  // その解答で初めて１周がそろったときだけお祝いする。
  const notices=new WeakMap();
  function check(s,t){
    const month=Monthly.notice(t);
    if(!month?.complete)return;
    const {rows,crowns}=status(s);
    if(crowns&&!rows[crowns]?.stickers[month.index])notices.set(t,crowns);
  }
  return {...catalog,goal,progress,status,earned,check,notice:t=>notices.get(t)};
})();
