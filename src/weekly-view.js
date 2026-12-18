// 今週のミッション。セットは自由に試着でき、受け取った品は通常の持ち物にも並ぶ。
'use strict';
function WeeklyView({btn,icon,room,tile}){
  const W=Weekly,G=Game;
  const info=s=>W.status(s,G.day());
  const date=d=>Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日';
  const period=w=>date(w.start)+' 〜 '+date(w.end);
  const present=`<svg class="week-icon" viewBox="0 0 64 64" aria-hidden="true" stroke="#714783" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <g transform="rotate(5 31 32)">
      <path d="M31 20C14 22 8 16 12 9c6-8 15 1 19 11M32 20C53 23 56 12 50 8c-7-5-14 4-18 12" fill="#ffb8ae"/>
      <path d="M18 12q7 2 9 7m17-7q-7 2-9 7" stroke="#bf6683"/>
      <rect x="9" y="24" width="46" height="32" rx="6" fill="#d9cafa"/>
      <path d="M12 36h40" stroke="#baa0df" stroke-width="4"/>
      <rect x="5" y="19" width="54" height="14" rx="4" fill="#c29ee8"/>
      <path d="M26 19h12v37H26z" fill="#ffd881"/>
      <path d="m33 46-8-7q-4-6 1-9 4-3 7 2 4-5 8-2 5 4 0 9Z" fill="#ff9aaa"/>
      <path d="M15 24h6" stroke="#fff6f4" stroke-width="3"/>
    </g>
    <path d="m50 40 3.2 6.4 7 1-5 5 1.2 7-6.4-3.3-6.4 3.3 1.2-7-5-5 7-1Z" fill="#ffe276" stroke="#ba6b38"/>
  </svg>`;
  const medal=`<svg class="week-medal" viewBox="0 0 60 66" aria-hidden="true" stroke-width="2" stroke-linejoin="round">
    <path d="M14 35 7 62l12-6 6 7 6-25 5 25 7-7 11 6-9-30" fill="#ff98a2" stroke="#ae5063"/>
    <path d="M30 4 36 7 43 6 46 12 53 15 52 23 56 29 52 35 52 42 45 45 42 51 35 50 29 54 23 50 16 51 13 45 6 42 7 35 3 29 7 23 6 15 13 12 16 6 23 7Z" fill="#ffd46c" stroke="#bd7333"/>
    <circle cx="30" cy="28" r="18" fill="#fff2b1" stroke="#d28a38"/>
    <path d="m30 14 4 9 10 1-7 7 1.6 10-8.6-5-8.6 5L23 31l-7-7 10-1Z" fill="#ffbb46" stroke="#ce7527"/>
  </svg>`;
  function entry(s,compact=false){
    const {week,available,full,medals,claimed}=info(s);
    const hint=available?`プレゼント ${available}こ！`:week.complete?'金メダルを ゲット！':
      full?`金メダル ${medals}まい`:compact?'今週のごほうび':`限定品 ${claimed} / ${W.ids.length}`;
    return btn('weekly',`${week.complete?medal:present}<span class="week-summary"><strong>今週のミッション <em>${week.done}/3</em></strong><small>${hint}</small></span>${icon('right',18)}`,
      'week-entry'+(compact?' is-short':'')+(available?' ready':''));
  }
  function notice(s,t){
    const award=W.notice(t);
    if(!award)return '';
    const {available}=info(s);
    const lead=award.complete?'今週の 金メダル！':'今週のミッション クリア！';
    return btn('weekly',`${award.complete?medal:present}<span>${lead}${available?'<small>限定品を えらぼう</small>':''}</span>${icon('right',16)}`,'week-alert');
  }
  function task(m,inside){
    const title={ten:'10もん 正解しよう',subjects:'４教科で １もんずつ 正解',days:'３日 学習しよう'}[m.id];
    return `<li class="week-task wt-${m.id} ${m.done?'achieved':''}">
      <div class="week-goal"><i>${m.done?icon('check',17):icon(m.id==='days'?'heart':m.id==='ten'?'star':'book',18)}</i>
        <h3>${title}</h3><b>${m.done?'できた！':m.value+' / '+m.goal}</b></div>${inside}</li>`;
  }
  function targets(d){
    const w=d.week,[ten,four,three]=w.tasks;
    const meter=`<div class="ten-meter" aria-label="今週 ${w.correct}問正解">${Array.from({length:10},(_,i)=>`<i class="${i<w.correct?'ok':''}">${icon('star',24)}</i>`).join('')}</div>`;
    const subjects=`<div class="week-subjects">${Daily.subjects.map((sub,i)=>{
      const done=w.counts[i]>0;
      return btn('weekSubject',(done?icon('check',16):icon('book',15))+sub,'week-sub'+(done?' ok':''),sub,`aria-label="${sub}の単元へ　${done?'達成':'これから'}"`);
    }).join('')}</div>`;
    const dates=`<div class="week-strip">${w.dates.map((day,i)=>`<span class="${w.marks[i]?'ok':''}" ${day===d.day?'aria-current="date"':''} aria-label="${date(day)}　${w.marks[i]}問正解">
      <small>${'月火水木金土日'[i]}</small><b>${w.marks[i]?icon('check',18):Number(day.slice(8))}</b></span>`).join('')}</div>`;
    return `<section class="week-plan week-panel">
      <div class="week-section-head"><h2>${w.complete?medal+'ぜんぶ クリア！':'今週の もくひょう'}</h2>
      <b class="week-ratio">${w.done} / 3</b></div>
      <p class="week-caption">${d.full?'３つ クリアで 金メダル！':'１つ クリアするたびに、すきな <ruby>限定品<rt>げんていひん</rt></ruby>を １つ！'}</p>
      ${btn('weekShow',icon('gift',18)+(d.available?d.available+'こ えらべるよ！':'プレゼントを 見る')+icon('down',17),'week-shortcut')}
      <ol class="week-list">${task(ten,meter)}${task(four,subjects)}${task(three,dates)}</ol>
      <div class="week-start">${btn('study',icon('book',20)+'教科・単元','primary')+btn('start','お話をとく'+icon('arrow',18),'plain')}</div>
      ${btn('weekHistory',medal+`<span>週のきろく</span> <b>金メダル ${d.medals}まい</b>`+icon('right',17),'week-history-link')}
    </section>`;
  }
  function preview(s,index,id){
    const look=G.copy(s.room),parts=id?[id]:W.sets[index].ids;
    const hidden=parts.flatMap(part=>G.previewGift(look,part));
    return {look,hidden,parts};
  }
  const caption=hidden=>hidden.length?`<p class="week-hidden">${hidden.map(i=>W.items[i]?.name||G.equipment[i]).join('、')}は しまうよ。あとで また出せるよ。</p>`:'';
  function shelf(s,d,index,id){
    const set=W.sets[index],{look,hidden,parts}=preview(s,index,id);
    const owned=parts.every(k=>G.owned(s,k));
    const title=d.full?'ぜんぶ そろったよ！':d.available?`${d.available}こ えらべるよ！`:'限定品を おためし';
    const action=owned?btn('weekUse',icon('check',20)+(id?'これを つかう':'セットで つかう'),'primary',id||'set'):
      id&&d.available?btn('weekAsk',icon('gift',21)+'これを もらう','primary week-take',id):'';
    const cards=set.ids.map((k,i)=>{
      const mine=G.owned(s,k),active=k===id;
      return btn('weekTry',`<i>${tile(k)}</i><b>${G.equipment[k]}</b><small>${mine?icon('check',15)+'もってる':['服','かみがた','家具'][i]}</small>`,
        'week-item'+(active?' selected':'')+(mine?' mine':''),k,`aria-pressed="${active}"`);
    }).join('');
    const help=id?'今週の もくひょうを １つクリアで もらえるよ。':
      d.available?'３つの中から １つ えらんでね。':'気になる ものを おして ためそう！';
    return `<section class="week-shelf week-panel" aria-label="今週の限定品">
      <div class="week-section-head"><h2>${present}${title}</h2>
        ${btn('weekCollection',`ぜんぶ ${d.claimed}/${W.ids.length}`+icon('down',15),'week-all','',`aria-label="12セットの一覧。${d.claimed} / ${W.ids.length}点"`)}</div>
      <div class="week-switch">
        ${btn('weekMove',icon('back',21),'month-arrow','-1','aria-label="前のセット"')}
        <div aria-live="polite"><small>${index===d.featured?'今週のおすすめ　':''}${index+1} / ${W.sets.length}</small><h3>${set.title}</h3></div>
        ${btn('weekMove',icon('right',21),'month-arrow','1','aria-label="次のセット"')}</div>
      <div class="week-scene">${room(look)}
        <span>${id?'おためし':'３点セット'}</span></div>
      <div class="week-items">${cards}</div>
      <div class="week-action">${id?btn('weekTry','セットで見る','plain tiny','set'):''}${action||`<p>${help}</p>`}</div>
      ${(action||id)?caption(hidden):''}
    </section>`;
  }
  function page(s,index,id){
    const d=info(s);
    return `<section class="weekly-page">
      <div class="week-title"><h1>${present} 今週のミッション</h1><span>${period(d.week)}</span></div>
      <div class="week-columns">${targets(d)}${shelf(s,d,index,id)}</div>
      <p class="week-rules">月曜日から 日曜日まで。お話でも れんしゅうでも、ヒントを つかっても OK！<br>
        今週のおすすめは 毎週 かわるよ。いつでも 全部のセットから えらべるよ。<wbr>もらえる数は 来週にも のこるよ。</p>
    </section>`;
  }
  function collection(s,index){
    const d=info(s);
    return `<div class="week-library"><p>${d.claimed} / ${W.ids.length}こ あつめたよ。すきな セットを おしてね。</p>
      <div class="week-grid">${W.sets.map((set,i)=>{
        const [dress,hairstyle,prop]=set.ids,got=set.ids.filter(k=>G.owned(s,k)).length;
        const sample=Art.doll({dress,hairstyle,hair:'none'});
        return btn('weekSelect',`<span class="set-mini"><i>${sample}</i><i>${tile(prop)}</i></span>
          <b>${set.title}</b><small>${got===3?icon('check',15)+'そろった！':got+' / 3'}${i===d.featured?'　おすすめ':''}</small>`,
          'set-choice'+(i===index?' selected':'')+(got===3?' collected':''),i,`aria-pressed="${i===index}"`);
      }).join('')}</div></div>`;
  }
  function history(s){
    const {weeks,medals,earned}=info(s);
    return `<div class="week-history"><p>${medal}金メダル ${medals}まい　クリア ${earned}こ</p>
      ${weeks.length?weeks.map(w=>`<article>
        ${w.complete?medal:present}<div><b>${w.start.slice(0,4)}年　${period(w)}</b>
        <small>${w.correct}もん正解 ・ ${w.subjects}教科 ・ ${w.days}日学習</small></div><strong>${w.done}/3</strong>
      </article>`).join(''):'<p>１もん 正解すると ここに のこるよ。</p>'}</div>`;
  }
  function confirm(s,id){
    const d=info(s),{hidden}=preview(s,W.items[id].index,id);
    return `<div class="week-confirm"><i>${tile(id)}</i><h3>${G.equipment[id]}</h3>
      <p>もらえる数　<b>${d.available}こ → ${d.available-1}こ</b></p>
      <p>星は へらないよ。</p>${caption(hidden)}
      <div class="confirm">${btn('close','もどる','plain')+btn('weekClaim',icon('gift',21)+'もらう！','primary',id)}</div></div>`;
  }
  function received(s,id,back){
    const d=info(s);
    return `<div class="week-confirm"><div class="week-scene">${room(s.room)}</div>
      <h3>${G.equipment[id]}</h3><p>${d.full?'限定品が ぜんぶ そろったよ！':d.available?'あと '+d.available+'こ えらべるよ！':'また もくひょうを クリアしよう！'}</p>
      <div class="confirm">${btn('weekBack',back,'plain')+btn('close',d.available?'つぎを えらぶ':'今週のミッション','primary')}</div></div>`;
  }
  function parent(s){
    const d=info(s),w=d.week;
    return `<h3>今週のミッション（${period(w)}）</h3>
      <div class="stats"><div><b>${w.correct}問</b>正解数</div><div><b>${w.subjects}教科</b>正解した教科</div><div><b>${w.days}日</b>学習日数</div></div>
      <p>今週の達成 ${w.done} / 3　金メダル 計${d.medals}枚<br>限定品 ${d.claimed} / ${W.ids.length}点　受け取れる数 ${d.available}点</p>
      <p class="fine">月曜から日曜までに10問正解、４教科で各１問以上正解、３日以上学習（１日１問以上正解）の３つが目標です。連続でなくても数えます。達成１つにつき好きな限定品１点を選べます。未受け取り分は翌週以降も有効です。全品を集めた後も、３つ達成した週には金メダルが残ります。</p>`;
  }
  return {entry,page,notice,info,collection,history,preview,confirm,received,parent};
}
