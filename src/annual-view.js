// １月〜12月のシールの台紙と、３点セットのおためし。
'use strict';
function AnnualView({btn,icon,room,tile}){
  const A=Annual,sets=SetView({btn,icon,room,tile},A,'year');
  const crown=`<svg class="year-crown" aria-hidden="true" viewBox="0 0 64 58" stroke="#9c572a" stroke-linejoin="round" stroke-width="2">
    <path d="M6 16 20 28 32 8 44 28 58 16 53 45 Q32 53 11 45Z" fill="#ffc352"/>
    <path d="M11 24 20 32 32 13 44 32 53 24" fill="none" stroke="#fff5b6" stroke-width="3"/>
    <path d="M11 41Q32 48 53 41L52 50Q32 57 12 50Z" fill="#ffe892"/>
    <circle fill="#fb9aaa" cx="6" cy="15" r="4"/><circle fill="#fb9aaa" cx="58" cy="15" r="4"/>
    <path d="m32 1 3 5 6 1-5 5 1 6-5-3-5 3 1-6-5-5 6-1Z" fill="#ffdf60"/>
    <path d="m32 22 7 9-7 9-7-9Z" fill="#5cd3bd" stroke="#296f6a"/>
    <path d="m32 25 4 6-4 1-4-1Z" fill="#defcef" stroke="none"/>
    <circle cx="18" cy="36" r="2.7" fill="#fff7ca"/><circle cx="46" cy="36" r="2.7" fill="#fff7ca"/>
  </svg>`;
  const info=()=>({featured:0});
  const tally=row=>row.count+' / '+A.goal;
  const lap=row=>row.number+'周目';
  function entry(s,compact=false){
    const {current:r}=A.status(s);
    const crownCount=`おうかん ${r.number}こ！`;
    const hint=r.complete?(r.number===1?'特別な３点を ゲット！':crownCount):
      r.number>1?lap(r)+'の シール':r.count?'あと '+(A.goal-r.count)+'しゅるい！':'季節のシールを あつめよう';
    return missionEntry(btn,icon,{action:'annual',label:'年間',art:crown,done:r.count,total:A.goal,hint,compact,
      shortHint:r.number>1?hint:r.complete?'クリア！':r.count?'あと '+(A.goal-r.count)+'しゅるい':'季節のシール',style:r.complete?'won':''});
  }
  function link(book){
    const {current:r}=A.progress(book);
    const label=r.number>1?lap(r)+'　'+tally(r):r.complete?'クリア！':tally(r);
    return btn('annual',crown+'<span>年間ミッション</span><b>'+label+'</b>'+icon('right',16),'year-link');
  }
  function notice(t){
    const n=A.notice(t);
    if(!n)return '';
    const result=n===1?'特別な３点を ゲット！':'おうかん '+n+'こめ！';
    return btn('annual',crown+`<span>年間ミッション クリア！<small>${result}</small></span>`+icon('right',17),'week-alert year-alert',n);
  }
  function plan(monthly,d,r){
    const missing=A.goal-r.count,month=monthly.month;
    const buttons=Monthly.sets.map((set,i)=>{
      const key=r.stickers[i],now=i===month.index;
      const text=key?key.slice(0,4)+'年':now?'今月':'まだ';
      const label=`${i+1}月・${set.title}　${key?text+'にゲット':'まだ'}。この月のセットを見る`;
      return btn('yearMonth',`<b>${i+1}月</b>${seasonSeal(tile,i,!!key)}<small>${key?icon('check',13):''}${text}</small>`,
        'year-month season-'+(i+1)+(key?' won':'')+(now?' current':''),i,`aria-label="${label}"`);
    }).join('');
    const heading=r.complete?'12か月 そろったよ！':missing===A.goal?'シールを あつめよう！':`あと ${missing}しゅるい！`;
    const nav=d.rows.length>1?`<div class="year-round">${[-1,1].map(step=>{
      const n=r.number+step;
      return btn('yearRound',icon(step<0?'back':'right',16),'month-arrow',n,`aria-label="${step<0?'前':'次'}の周" ${d.rows[n-1]?'':'disabled'}`);
    }).join('<b>'+lap(r)+'</b>')}</div>`:'';
    const today=month.complete?'今月の シールを ゲット！':r.stickers[month.index]?'今月は つぎの１周の 分を あつめよう！':
      `あと ${month.tasks.length-month.done}つ クリアで ${month.index+1}月のシール！`;
    return `<section class="year-plan week-panel">
      <div class="week-section-head"><h2>${heading}</h2><b class="week-ratio">${tally(r)}</b></div>
      ${nav}
      <p class="year-hint">今月の もくひょう ３つで シール１まい！</p>
      <div class="year-months">${buttons}</div>
      <p class="year-goal">${today}</p>
      ${btn('monthly',seasonSeal(tile,month.index,month.complete)+'今月のミッションへ'+icon('arrow',19),'primary year-start')}
    </section>`;
  }
  function shelf(s,d,id){
    const title=d.unlocked?'３点を ゲット！':'特別な プレゼント';
    const heading=`<div class="year-reward-title"><span>${icon(d.unlocked?'check':'gift',19)}${title}</span>
      <h2><ruby>四季<rt>しき</rt></ruby>の花時計</h2>
      <p>${d.unlocked?'きせかえ・もようがえでも つかえるよ！':'12か月分 そろうと、３つとも もらえるよ！'}</p></div>`;
    return sets.shelf(s,0,id,{heading,extra:'year-shelf',label:'年間ミッションの特別なプレゼント',
      guide:'シールを 12か月分 あつめよう！'});
  }
  function page(s,index,id,round){
    const monthly=Monthly.status(s,Game.day()),d=A.progress(monthly),r=d.rows[round-1]||d.current;
    return `<section class="weekly-page annual-page${d.unlocked?' unlocked':''}">
      <div class="week-title"><h1>${crown}年間ミッション</h1><span>おうかん ${d.crowns}こ</span></div>
      ${btn('yearShow',icon('gift',19)+'特別な プレゼントへ'+icon('down',16),'week-shortcut')}
      <div class="week-columns">${plan(monthly,d,r)}${shelf(s,d,id)}</div>
      <p class="week-rules">１月から 12月までの シールを １まいずつ。<wbr>年が かわっても あつめた分は のこるよ。<br>
        12しゅるいで おうかん１こ。<wbr>同じ月の ２まい目は つぎの１周に 入るよ。</p>
    </section>`;
  }
  function parent(s){
    const d=A.status(s),r=d.current;
    const left=r.stickers.flatMap((key,i)=>key?[]:[i+1+'月']);
    return `<h3>年間ミッション</h3>
      <p>${lap(r)}のシール　${tally(r)}種類　王冠 ${d.crowns}個<br>
        ${left.length?'まだの月　'+left.join('・'):'12か月分そろいました。'}<br>
        特別な３点セット「四季の花時計」　${d.unlocked?'入手済み':'挑戦中'}</p>
      <p class="fine">１〜12月のシールを各１枚集めると、服・髪型・家具が自動で持ち物に加わります。年をまたいでも、お休みを挟んでも大丈夫です。各月の２枚目以降も次の周に数え、１周ごとに王冠が１個増えます。３点セットは初回のみです。</p>`;
  }
  return {entry,info,link,notice,page,preview:sets.preview,parent};
}
