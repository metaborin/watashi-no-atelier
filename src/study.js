// お話の４問とは別に、単元ごとに途中のセットを１つずつ残す。
// 学習済み、正答経験あり、直近は要復習、を別々に数える。
const Study=(()=>{
  'use strict';
  const {units,bank,byId}=Lessons;
  const initial=()=>({grade:3,subject:'算数',size:5,current:'',runs:{},stats:{},log:[],paused:[],turn:0});
  const active=s=>s.runs[s.current];
  const list=(s,grade=s.grade,subject=s.subject)=>units.filter(u=>u.grade===grade&&u.subject===subject&&!s.paused.includes(u.id));
  const keyFor=(grade,subject,id)=>id||grade+'-mix-'+subject;
  const key=(s,id)=>keyFor(s.grade,s.subject,id);
  const needs=stat=>!!stat&&stat.status!=='solo';
  const perGift=5;
  const stars=s=>Object.values(s.stats).reduce((n,x)=>n+x.correct,0);
  const cleared=(s,u)=>u.questions.every(q=>s.stats[q.id]?.correct);
  // 既存の正解も復習の正解も含めて数える。別の残高は保存しない。
  function earnings(s){
    const correct=stars(s),bonus=units.filter(u=>cleared(s,u)).length;
    return {correct,bonus,earned:Math.floor(correct/perGift)+bonus,progress:correct%perGift};
  }
  // 復習では前回の位置で答えを覚えてしまわないよう、表示だけを循環させる。
  function order(s,q){
    const n=q.choices.length,shift=(s.stats[q.id]?.count||0)%n;
    return q.choices.map((_,i)=>(i+shift)%n);
  }
  function counts(s,source){
    let total=0,done=0,correct=0,review=0,solo=0;
    for(const {questions} of source)for(const q of questions){
      total++;
      const x=s.stats[q.id];if(!x)continue;
      done++;if(x.correct)correct++;
      if(needs(x))review++;
      if(x.status==='solo')solo++;
    }
    return {total,done,correct,review,solo,clear:total>0&&correct===total};
  }
  function shuffle(array){
    for(let i=array.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [array[i],array[j]]=[array[j],array[i]];
    }
    return array;
  }
  // 先頭から順に新問を優先。１周後は、最後に取り組んでから長く空いた問題から。
  // 教科のおまかせは、漢字などの大きい単元だけに偏らないように１問ずつ回す。
  function choose(s,id='',mode='next',size=s.size,from=''){
    const scope=list(s).filter(u=>!id||u.id===id);
    if(!scope.length)return [];
    const age=q=>s.stats[q.id]?.last||0;
    if(mode==='from'){
      if(!id||bank[from]?.unitId!==id)return [];
      const all=scope[0].questions;
      return all.slice(all.indexOf(bank[from]),all.indexOf(bank[from])+size);
    }
    if(mode==='all')return id?[...scope[0].questions]:[];
    const queues=scope.map(({questions})=>{
      const choices=questions.filter(q=>mode!=='review'||needs(s.stats[q.id]));
      if(!id)shuffle(choices);
      return choices.sort((a,b)=>age(a)-age(b));
    });
    if(!id)shuffle(queues);
    const fresh=mode==='next'&&queues.some(q=>q.length&&!age(q[0]));
    const result=[];
    while(result.length<size){
      const left=queues.filter(q=>q.length&&(!fresh||!age(q[0]))).sort((a,b)=>age(a[0])-age(b[0]));
      if(!left.length)break;
      for(const q of left){result.push(q.shift());if(result.length===size)break}
    }
    return result;
  }
  function begin(s,id='',mode='next',size=s.size,from=''){
    if(!(mode==='from'?size===1:[5,10].includes(size))||!['next','review','all','from'].includes(mode))return null;
    const k=key(s,id);
    if(s.runs[k])return null;
    const selected=choose(s,id,mode,size,from);
    if(!selected.length)return null;
    const tasks=selected.map(q=>({qid:q.id,tries:0,status:'',hint:false,value:''}));
    if(size!==1)s.size=size;
    s.current=k;
    return s.runs[k]={grade:s.grade,subject:s.subject,id,mode,pos:0,tasks};
  }
  function resume(s,k){
    const r=Object.hasOwn(s.runs,k)&&s.runs[k];if(!r)return false;
    s.grade=r.grade;s.subject=r.subject;s.current=k;return true;
  }
  function retry(s,finished){
    const tasks=finished.tasks.filter(t=>needs(s.stats[t.qid])).map(({qid})=>({qid,tries:0,status:'',hint:false,value:''}));
    if(!tasks.length)return null;
    const {grade,subject,id}=finished,k=keyFor(grade,subject,id);
    if(s.runs[k])return null;
    s.current=k;s.grade=grade;s.subject=subject;
    return s.runs[k]={grade,subject,id,mode:'retry',pos:0,tasks};
  }
  function discard(s,k){
    delete s.runs[k];
    if(s.current===k)s.current=Object.keys(s.runs).at(-1)||'';
  }
  function record(s,t,day){
    const k=t.qid,x=s.stats[k],solo=t.status==='solo',correct=solo||t.status==='help';
    if(t.status==='skip')return;
    s.stats[k]={count:(x?.count||0)+1,correct:(x?.correct||0)+Number(correct),solo:(x?.solo||0)+Number(solo),
      status:t.status,last:++s.turn};
    // まとめ画面のメッセージ用の印。実際の受取可否には使わない。
    if(correct&&stars(s)%perGift===0)t.milestone=true;
    if(correct&&!x?.correct&&cleared(s,byId[bank[k].unitId]))t.firstClear=true;
    s.log.unshift({qid:k,day,status:t.status,previous:x?.status||''});
    s.log.length=Math.min(120,s.log.length);
  }
  function advance(s){
    const r=active(s);if(!r?.tasks[r.pos]?.status)return null;
    if(++r.pos!==r.tasks.length)return null;
    discard(s,s.current);return r;
  }
  function restore(raw,valid){
    const s=initial();if(raw===undefined)return s; // 初版の記録
    const ok=test=>{if(!test)throw Error('単元の記録が正しくありません')};
    const course=o=>[3,4].includes(o?.grade)&&units.some(u=>u.grade===o.grade&&u.subject===o.subject);
    const integer=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9;
    const isId=(o,id)=>typeof id==='string'&&Object.hasOwn(o,id);
    const status=v=>['solo','help','explain'].includes(v);
    ok(course(raw)&&[5,10].includes(raw.size)&&integer(raw.turn)&&Array.isArray(raw.paused)&&Array.isArray(raw.log));
    s.grade=raw.grade;s.subject=raw.subject;s.size=raw.size;s.turn=raw.turn;
    s.paused=[...new Set(raw.paused.filter(id=>isId(byId,id)))];
    for(const [id,x] of Object.entries(raw.stats)){
      ok(isId(bank,id)&&status(x.status)&&[x.count,x.solo,x.correct,x.last].every(integer));
      ok(x.solo<=x.correct&&x.correct<=x.count&&x.count>0&&x.last<=s.turn);
      s.stats[id]={count:x.count,correct:x.correct,solo:x.solo,status:x.status,last:x.last};
    }
    s.log=raw.log.slice(0,120).map(x=>{
      ok(isId(bank,x.qid)&&typeof x.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.day)&&status(x.status));
      return {qid:x.qid,day:x.day,status:x.status,previous:status(x.previous)?x.previous:''};
    });
    for(const [k,r] of Object.entries(raw.runs)){
      ok(course(r)&&['next','review','retry','all','from'].includes(r.mode));
      ok((r.id===''||isId(byId,r.id))&&keyFor(r.grade,r.subject,r.id)===k);
      ok(Array.isArray(r.tasks)&&integer(r.pos)&&r.pos<r.tasks.length);
      ok(r.tasks.length<=(r.id&&['all','retry'].includes(r.mode)?byId[r.id].questions.length:10));
      const seen=new Set();
      const tasks=r.tasks.map((t,i)=>{
        ok(isId(bank,t.qid)&&!seen.has(t.qid)&&integer(t.tries));seen.add(t.qid);
        const q=bank[t.qid],u=byId[q.unitId];
        ok(u.grade===r.grade&&u.subject===r.subject&&(!r.id||u.id===r.id));
        ok(t.status===''||status(t.status)||t.status==='skip');
        ok((i>=r.pos||!!t.status)&&(i<=r.pos||!t.status));
        const out={qid:t.qid,status:t.status,tries:t.tries,hint:!!t.hint,value:''};
        if(t.hintOpen)out.hintOpen=true;
        if(t.optionsOpen)out.optionsOpen=true;
        if(t.status==='solo'||t.status==='help'){
          if(t.milestone)out.milestone=true;
          if(t.firstClear)out.firstClear=true;
        }
        if(typeof t.value==='string'&&(valid(out,t.value)||(!q.choices&&/^\d{1,5}\.$/.test(t.value))))out.value=t.value;
        if(typeof t.miss==='string'&&valid(out,t.miss))out.miss=t.miss;
        return out;
      });
      s.runs[k]={grade:r.grade,subject:r.subject,id:r.id,mode:r.mode,pos:r.pos,tasks};
    }
    ok(isId(s.runs,raw.current)||(!Object.keys(s.runs).length&&raw.current===''));
    s.current=raw.current;
    return s;
  }
  return {initial,active,list,key,needs,order,counts,choose,begin,resume,discard,record,advance,retry,restore,earnings,stars,perGift};
})();
