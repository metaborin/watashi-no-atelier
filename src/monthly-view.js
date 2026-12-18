// 月の目標と季節のアルバム。目標は常に今月、プレビューは12か月から選べる。
'use strict';
function seasonSeal(tile,i,earned=false){
  return `<span class="season-seal season-${i+1}${earned?' earned':''}" aria-hidden="true"><i>${tile(Monthly.sets[i].ids[2])}</i></span>`;
}
function MonthlyView({btn,icon,room,tile,yearLink}){
  const M=Monthly,sets=SetView({btn,icon,room,tile},M,'season');
  const info=s=>M.status(s,Game.day());
  const name=i=>i+1+'月';
  const title=i=>name(i)+'　'+M.sets[i].title;
  const remaining=(s,id)=>info(s).seasons[M.items[id].index].available;
  const look=i=>'season-'+(i+1);
  const seal=(i,earned)=>seasonSeal(tile,i,earned);
  function entry(s,compact=false){
    const d=info(s),m=d.month;
    const hint=d.available?`あわせて ${d.available}こ えらべる！`:m.complete?'シールを ゲット！':name(m.index)+'の 限定品';
    return missionEntry(btn,icon,{action:'monthly',label:'今月',art:seal(m.index,m.complete),done:m.done,hint,
      shortHint:d.available?`${d.available}こ えらべる！`:m.complete?'シール！':hint,style:d.available?'ready':'',compact});
  }
  function notice(s,t){
    const award=M.notice(t);
    if(!award)return '';
    const i=award.index,available=info(s).seasons[i].available;
    const lead=award.complete?name(i)+'の シールを ゲット！':name(i)+'のミッション クリア！';
    return btn('monthly',`${seal(i,award.complete)}<span>${lead}${available?`<small>${name(i)}の 限定品を えらぼう</small>`:''}</span>${icon('right',16)}`,
      'week-alert season-alert',i);
  }
  function goal(task,label,inside,kind){
    return `<li class="month-task ${task.done?'achieved':''} mt-${task.id}">
      <div class="week-goal"><i>${icon(task.done?'check':kind,18)}</i><h3>${label}</h3>
        <b>${task.done?(task.id==='days'?`今月 ${task.value}日！`:'できた！'):task.value+' / '+task.goal}</b></div>${inside}</li>`;
  }
  function plan(d){
    const m=d.month,[total,subjects,days]=m.tasks,per=M.goals.perSubject;
    const meter=`<div class="month-line" aria-label="今月 ${m.correct}問正解"><span style="width:${Math.min(100,m.correct/total.goal*100)}%"></span></div>
      <div class="month-numbers"><span>${m.correct}もん 正解</span><span>${total.done?'ゴール！':'あと '+(total.goal-m.correct)+'もん'}</span></div>`;
    const group=`<div class="week-subjects">${Daily.subjects.map((sub,i)=>{
      const n=m.counts[i],ok=n>=per;
      return btn('weekSubject',`<span>${sub}</span><small>${ok?icon('check',15):''}${ok?n+'もん':n+' / '+per}</small>`,
        'week-sub'+(ok?' ok':''),sub,`aria-label="${sub}の単元へ、${n}問正解、${ok?'達成':'あと'+(per-n)+'問'}"`);
    }).join('')}</div>`;
    const recent=m.dates.slice(-days.goal);
    const marks=`<div class="month-dates" aria-label="今月 ${m.days}日学習。直近の学習日">${Array.from({length:days.goal},(_,i)=>{
      const date=recent[i];
      return `<span class="${date?'filled':''}">${icon('heart',21)}<small>${date?Number(date.slice(8))+'日':i+1+'つ目'}</small></span>`;
    }).join('')}</div>`;
    const slot=d.seasons[m.index];
    const hint=slot.full?'今月の３点は そろったよ！':slot.available?`${name(m.index)}の ごほうびを えらぼう！`:'１つ クリアで 今月の <ruby>限定品<rt>げんていひん</rt></ruby>を １つ！';
    const shortcut=!slot.available&&d.available
      ?btn('seasonCollection',icon('gift',18)+`ほかの月に ${d.available}こ あるよ！`+icon('right',16),'week-shortcut')
      :btn('seasonShow',icon('gift',18)+(slot.available?`今月は ${slot.available}こ えらべるよ！`:'季節のプレゼントへ')+icon('down',16),'week-shortcut');
    return `<section class="season-plan week-panel ${look(m.index)}">
      <div class="week-section-head"><h2>${m.complete?'ぜんぶ クリア！':name(m.index)+'の もくひょう'}</h2><b class="week-ratio">${m.done} / 3</b></div>
      <p class="week-caption">${hint}</p>
      ${shortcut}
      <ol class="week-list">
        ${goal(total,`合わせて ${total.goal}もん 正解`,meter,'star')}
        ${goal(subjects,`４教科で ${per}もんずつ 正解`,group,'book')}
        ${goal(days,`${days.goal}日 学習しよう`,marks,'heart')}
      </ol>
      <div class="week-start">${btn('study',icon('book',19)+'教科・単元','primary')+btn('start','お話をとく'+icon('arrow',18),'plain')}</div>
      ${btn('seasonHistory',seal(m.index,m.complete)+`<span>季節のアルバム</span><b>シール ${d.stickers}まい</b>`+icon('right',17),'week-history-link')}
      ${yearLink(d)}
    </section>`;
  }
  function shelf(s,d,index,id){
    const slot=d.seasons[index],now=index===d.featured,mm=name(index);
    const pending=d.seasons.findIndex((row,i)=>row.available>0&&i!==index);
    const links=`<div class="other-season">
      ${!now?btn('seasonSelect',icon('back',16)+'今月にもどる','plain tiny',d.featured):''}
      ${pending>=0&&(now||pending!==d.featured)?btn('seasonSelect',icon('gift',17)+name(pending)+'の ごほうび '+d.seasons[pending].available+'こ！'+icon('right',15),'plain tiny pending',pending):''}
    </div>`;
    const headline=slot.full?mm+' そろった！':slot.available?`${mm} ${slot.available}こ もらえる`:mm+'の 限定品';
    const guide=now?'今月の もくひょうを クリアしよう！':mm+'の もくひょうで もらえるよ。';
    return sets.shelf(s,index,id,{available:slot.available,claimed:d.claimed,label:'季節の限定品',title:headline,
      art:seal(index),subtitle:now?'今月のセット':slot.available?'前の月の ごほうび':slot.full?'ぜんぶ もってるよ':mm+'に チャレンジ！',
      name:M.sets[index].title,guide,links,extra:'season-shelf '+look(index)});
  }
  function page(s,index,id){
    const d=info(s),m=d.month;
    const last=new Date(Date.UTC(+m.key.slice(0,4),m.index+1,0)).getUTCDate();
    return `<section class="weekly-page monthly-page ${look(m.index)}">
      <div class="week-title"><h1>${seal(m.index,m.complete)} 今月のミッション</h1><span>${name(m.index)}1日 〜 ${name(m.index)}${last}日</span></div>
      <div class="week-columns">${plan(d)}${shelf(s,d,index,id)}</div>
      <p class="week-rules">１もん 正解したら 学習１日。お休みが あっても だいじょうぶ。<wbr>３つ クリアで 季節のシール！<br>
      その月に がんばった分は、月が かわっても 同じ月の プレゼントに つかえるよ。</p>
    </section>`;
  }
  function collection(s,index){
    const d=info(s);
    return sets.collection(s,index,d.claimed,(set,i)=>{
      const ready=d.seasons[i].available;
      return {title:title(i),tag:ready?ready+'こ えらべる':i===d.featured?'今月':'',cls:look(i)+(ready?' pending':'')};
    });
  }
  function history(s,year){
    const d=info(s),now=+d.day.slice(0,4);
    const years=[...new Set([now,...d.months.map(m=>+m.key.slice(0,4))])].sort((a,b)=>a-b);
    if(!years.includes(year))year=now;
    const rows=d.months.filter(m=>+m.key.slice(0,4)===year);
    const earned=rows.filter(m=>m.complete).length;
    const arrow=offset=>{
      const to=years[years.indexOf(year)+offset];
      return btn('seasonYear',icon(offset<0?'back':'right',18),'month-arrow',to??'',`aria-label="${offset<0?'前':'次'}の年" ${to===undefined?'disabled':''}`);
    };
    return `<div class="season-history">
      <div class="season-year">${arrow(-1)}<h3>${year}年　シール ${earned} / 12</h3>${arrow(1)}</div>
      <p>３つ クリアで シールが つくよ。<wbr>月を おすと プレゼントを 見られるよ。</p>
      ${yearLink(d)}
      <div class="season-stamps">${M.sets.map((set,i)=>{
        const m=rows.find(row=>row.index===i);
        const got=m?.complete,live=year===now&&i===d.featured;
        return btn('seasonSelect',`<b>${name(i)}</b>${seal(i,got)}
          <span>${m?m.correct+'もん ・ '+m.days+'日':live?'今月':'—'}</span><small>${got?icon('check',15)+'クリア！':(m?.done||0)+' / 3'}</small>`,
          'season-stamp '+look(i)+(got?' won':'')+(live?' current':''),i,`aria-label="${title(i)}。${m?.correct||0}問正解、${m?.days||0}日学習。${m?.done||0}個の目標を達成"`);
      }).join('')}</div></div>`;
  }
  function confirm(s,id){
    return sets.confirm(s,id,remaining(s,id),name(M.items[id].index)+'の分　');
  }
  function received(s,id,back){
    const i=M.items[id].index,row=info(s).seasons[i];
    const msg=row.full?title(i)+'が そろったよ！':row.available?`${name(i)}は あと ${row.available}こ えらべるよ！`:'季節の限定品が ふえたよ！';
    return sets.received(s,id,back,msg,row.available?'つぎを えらぶ':'今月のミッション');
  }
  function parent(s){
    const d=info(s),m=d.month,per=M.goals.perSubject;
    const pending=d.seasons.map((row,i)=>row.available?name(i)+'分 '+row.available+'点':'').filter(Boolean);
    return `<h3>今月のミッション（${name(m.index)}）</h3>
      <div class="stats"><div><b>${m.correct}問</b>正解数</div><div><b>${m.subjects}教科</b>${per}問以上正解</div><div><b>${m.days}日</b>学習日数</div></div>
      <p>${Daily.subjects.map((sub,i)=>sub+' '+m.counts[i]+'問').join('　')}<br>
        今月の達成 ${m.done} / 3　シール 計${d.stickers}枚<br>季節の限定品 ${d.claimed} / ${M.ids.length}点　未受け取り ${d.available}点</p>
      ${pending.length?`<p>${pending.join('、')}</p>`:''}
      <p class="fine">毎月１日から月末までに合計${M.goals.correct}問正解、４教科で各${per}問以上正解、${M.goals.days}日以上学習が目標です。１日１問の正解で学習１日です。達成１つにつき、その月の限定品を１点選べます。未受け取り分に期限はありません。翌年の同じ月にも残りの品に挑戦できます。</p>`;
  }
  return {entry,info,notice,page,collection,history,preview:sets.preview,remaining,confirm,received,parent};
}
