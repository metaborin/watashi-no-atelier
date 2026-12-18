// 端末で日付を決め、日数は UTC 上の暦日どうしで比較する。夏時間の日にも対応。
const Daily=(()=>{
  'use strict';
  const subjects=['国語','算数','理科','社会'];
  const initial=()=>({days:{}});
  const notices=new WeakMap();
  const ordinal=day=>Date.parse(day+'T00:00:00Z')/86400000;
  const validDate=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&
    Number.isInteger(ordinal(day))&&new Date(ordinal(day)*86400000).toISOString().slice(0,10)===day;
  const sum=counts=>counts.reduce((n,x)=>n+x,0);
  // その日の最初の正解で教科を固定。学年を変えても達成済みの星は変わらない。
  function focusFor(study,day){
    const index=((ordinal(day)%4)+4)%4;
    const order=subjects.slice(index).concat(subjects.slice(0,index));
    return order.find(subject=>Study.list(study,study.grade,subject).length)||order[0];
  }
  const empty=(s,day)=>({focus:focusFor(s.study,day),counts:[0,0,0,0]});
  const streakPrize=n=>n<2?0:n%7===0?7:n%7===3?3:1;
  function missions(row){
    const n=sum(row.counts);
    return [
      {id:'start',value:n,goal:1,stars:1},
      {id:'five',value:n,goal:5,stars:2},
      {id:'focus',value:row.counts[subjects.indexOf(row.focus)],goal:1,stars:2}
    ].map(m=>({...m,done:m.value>=m.goal}));
  }
  const reward=tasks=>tasks.reduce((n,m)=>n+(m.done?m.stars:0),0);
  // ログは直近120問だけなので、日ごとの正解数から全期間のボーナスを計算する。
  // 残高や「受け取った」フラグを別に保存しない。
  function ledger(daily){
    const days=daily?.days||{},dates=Object.keys(days).sort(),history={};
    let previous=-Infinity,streak=0,best=0,missionStars=0,streakStars=0;
    for(const date of dates){
      const row=days[date],number=ordinal(date);
      streak=previous+1===number?streak+1:1;
      previous=number;best=Math.max(best,streak);
      const tasks=missions(row),mission=reward(tasks),bonus=streakPrize(streak);
      missionStars+=mission;streakStars+=bonus;
      history[date]={streak,correct:sum(row.counts),done:tasks.filter(x=>x.done).length,mission,bonus,stars:mission+bonus};
    }
    return {dates,history,best,missionStars,streakStars,total:missionStars+streakStars};
  }
  function status(s,day){
    const book=ledger(s.daily),row=s.daily.days[day]||empty(s,day),tasks=missions(row);
    const today=book.history[day];
    const yesterday=new Date((ordinal(day)-1)*86400000).toISOString().slice(0,10);
    const streak=today?.streak||book.history[yesterday]?.streak||0;
    return {...book,day,tasks,focus:row.focus,correct:sum(row.counts),done:today?.done||0,
      stars:today?.stars||0,bonus:today?.bonus||0,streak,stamped:!!today,next:streakPrize(streak+1)};
  }
  function record(s,t,subject,day){
    if(!['solo','help'].includes(t.status)||!subjects.includes(subject)||!validDate(day))return;
    const first=!s.daily.days[day];
    const row=s.daily.days[day]??=empty(s,day);
    const before=missions(row);
    row.counts[subjects.indexOf(subject)]++;
    const after=missions(row),newTasks=after.filter((m,i)=>m.done&&!before[i].done);
    if(!newTasks.length)return;
    const streak=first?ledger(s.daily).history[day].streak:0;
    const mission=reward(newTasks),bonus=streakPrize(streak);
    // この解答の画面に出す通知。再開や読み込みで星を付け直さない。
    notices.set(t,{day,focus:row.focus,ids:newTasks.map(x=>x.id),complete:after.every(m=>m.done),
      mission,bonus,streak,stars:mission+bonus});
  }
  function restore(raw,study,storyStats){
    const daily=initial();
    if(raw===undefined)return daily; // 更新前の正解は従来の星として引き継ぐ。
    const ensure=valid=>{if(!valid)throw Error('ミッションの記録が正しくありません')};
    ensure(raw?.days&&typeof raw.days==='object'&&!Array.isArray(raw.days));
    const limits=Object.fromEntries(subjects.map(sub=>[sub,0]));
    for(const [id,x] of Object.entries(study.stats))limits[Lessons.byId[Lessons.bank[id].unitId].subject]+=x.correct;
    for(const [id,x] of Object.entries(storyStats))limits[Curriculum.topics[id].subject]+=x.count;
    for(const [day,row] of Object.entries(raw.days)){
      ensure(validDate(day)&&subjects.includes(row?.focus));
      ensure(Array.isArray(row.counts)&&row.counts.length===subjects.length);
      row.counts.forEach((n,i)=>{
        ensure(Number.isSafeInteger(n)&&n>=0&&n<=limits[subjects[i]]);
        limits[subjects[i]]-=n;
      });
      ensure(sum(row.counts)>0);
      daily.days[day]={focus:row.focus,counts:row.counts.slice()};
    }
    return daily;
  }
  return {initial,subjects,validDate,ordinal,streakPrize,focusFor,record,status,ledger,restore,notice:t=>notices.get(t)};
})();
