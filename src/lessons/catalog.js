// １つの教材を、問題一覧・採点・対応表から共通に参照する。
// 単元の ID と問題の並びは端末の学習記録に使う。追加時は末尾へ。
const Lessons = (() => {
  const units=[], byId=Object.create(null), bank=Object.create(null);
  function choice(title,options,hint,why,note='',figure=null) {
    return {title,answer:String(options[0]),choices:options.map(String),hint,why,note,figure};
  }
  function number(title,answer,unit,hint,why,note='',figure=null) {
    return {title,answer:String(answer),unit,hint,why,note,figure};
  }
  // 原稿は１行１問。正答・誤答案はここで分け、画面では順番を変える。
  function rows(text,context=''){
    return text.trim().split(/\r?\n/).map(line=>{
      const [title,opts,hint,why,note,fig]=line.trim().split('|');
      if(!title||!why||!hint||!opts)throw Error('問題の形式を確認 '+line);
      return choice(title,opts.split('/'),hint,why,(note||context).replaceAll('~','\n'),fig||null);
    });
  }
  function add(grade,subject,key,group,name,areas,activity,questions){
    const id=grade+'-'+key;
    if(byId[id])throw Error('単元の重複 '+id);
    const list=typeof questions==='string'?rows(questions):questions;
    const unit={id,grade,subject,group,name,areas:areas.split(' '),activity,questions:list};
    let previous=-1,streak=0;
    for(const [index,q] of list.entries()){
      q.id=id+'-'+index;q.unitId=id;
      if(q.choices){
        // 初回の正答位置を分散し、同じ位置が３問続かないようにする。
        let hash=17;for(const ch of q.id+q.title)hash=(Math.imul(hash,31)+ch.charCodeAt(0))>>>0;
        let slot=hash%q.choices.length;
        if(streak>=2&&slot===previous)slot=(slot+1+hash%(q.choices.length-1))%q.choices.length;
        streak=slot===previous?streak+1:1;previous=slot;
        [q.choices[0],q.choices[slot]]=[q.choices[slot],q.choices[0]];
      }
      bank[q.id]=q;
    }
    units.push(unit);byId[id]=unit;
    return unit;
  }
  return {units,byId,bank,choice,number,rows,add};
})();
