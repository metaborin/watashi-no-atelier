// 単元の選択画面と結果。問題の正誤・順序は Study と Game に集約。
function StudyView({btn,icon,sub,readText,giftBar,dailyProgress}){
  const {units,byId,bank}=Lessons;
  const {list,counts,key,needs}=Study;
  const withIcon=(paths,cls='')=>`<svg aria-hidden="true" viewBox="0 0 64 64" class="course-icon ${cls}" stroke="#604d65" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const book=withIcon(`<g transform="rotate(-8 32 32)">
    <path fill="#6ca1d0" d="M4 18q13-5 28 2 15-8 28-2v36q-13-5-28 2-15-7-28-2Z"/>
    <path fill="#fffdf1" d="M8 13q12-6 24 2 12-8 24-2v35q-10-5-24 3-14-8-24-3Z"/>
    <path fill="none" d="M32 15v36M14 21q5-1 11 1M14 28q5-1 11 1M14 35q5-1 10 1M39 38q5-2 11-2" stroke="#bb9f90"/>
    <path fill="#fa9eae" d="M17 10v15l4-4 4 5V11Z"/>
    <path fill="#ffce6a" d="m43 16 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1Z" stroke="#a57041" stroke-width="1.7"/>
    </g>`,'course-book');
  const icons={
    国語:book,
    算数:withIcon(`<g transform="rotate(8 32 32)"><rect x="11" y="5" width="42" height="54" rx="9" fill="#c6acf4"/><rect x="17" y="11" width="30" height="13" rx="4" fill="#fffcf2"/><path d="M21 18h12" stroke="#9881b8"/><circle cx="42" cy="18" r="1.3" fill="#604d65"/><rect x="17" y="29" width="30" height="24" rx="4" fill="#fff6da"/><path d="M32 29v24M17 41h30" stroke-width="1.5"/><path d="M21 35h7m-3.5-3.5v7M36 35h7M22 45l5 5m0-5-5 5M37 46h5m-5 3h5"/></g>`),
    理科:withIcon(`<path d="M24 14v12L8 48q-4 9 6 10h36q10-1 6-10L40 26V14" fill="#fffef8"/><rect x="20" y="8" width="24" height="7" rx="3" fill="#a8e5d4"/><path d="M20 37q7-4 13-1t10-1l10 15q2 5-5 5H15q-6 0-2-6Z" stroke="none" fill="#67c9b9"/><circle cx="27" cy="43" r="3" fill="#fff" stroke="#fff"/><circle cx="42" cy="49" r="2" fill="#fff" stroke="#fff"/><circle cx="49" cy="23" r="4" fill="#ffe08a"/><circle cx="54" cy="11" r="2.5" fill="#fff"/>`),
    社会:withIcon(`<circle cx="31" cy="27" r="21" fill="#97d9f0"/><path fill="#a0dca2" stroke="#4a9588" stroke-width="1.5" d="M12 19q4-10 15-12l3 8-7 8-2 6-6-3Zm27-10 9 7 3 13-7-2-5 9-6-1-3-10 5-4-2-6Zm-20 23 10 5-3 9-7-4Z"/><path d="M15 50Q41 68 55 37q7-19-7-30M31 55v5m-12 0h24" fill="none" stroke-width="3"/><path d="M13 49 10 47M50 5l-3 4"/>`)
  };
  const flower=(n=24)=>`<svg aria-hidden="true" viewBox="0 0 34 34" width="${n}" height="${n}" class="stamp"><g fill="#ffafb6" stroke="#c76780" stroke-width="1.3"><path d="M17 6C24-4 32 7 27 13c11 2 6 15-2 12 1 11-15 11-15 0C0 29-3 15 7 13 1 4 12-3 17 6Z"/><circle fill="#ffde74" cx="17" cy="17" r="6" stroke="#ce9250"/></g></svg>`;
  const progress=({done,total})=>`<span class="unit-progress" aria-hidden="true"><i style="width:${100*done/total}%"></i></span>`;
  const subjects=Game.subjectNames;
  const countFlowers=(s,source)=>source.filter(u=>counts(s,[u]).clear).length;
  function subjectsBar(s){
    return `<nav class="courses" aria-label="教科">${subjects.map(label=>{
      const course=list(s,s.grade,label);
      return btn('subject',icons[label]+`<span><b>${label}</b><small>${course.length} 単元</small></span>`,'course '+sub[label],label,`aria-pressed="${label===s.subject}"`);
    }).join('')}</nav>`;
  }
  function card(s,u,i){
    const c=counts(s,[u]),r=s.runs[u.id];
    const status=r?`${r.pos+1}もん目から`:c.clear?'クリア！':c.done?'れんしゅう中':'';
    return btn('unit',`<span class="unit-order">${c.clear?flower(31):i+1}</span><span class="unit-info"><b>${readText(u.name)}</b><span class="unit-detail"><small>${c.done} / ${c.total} もん</small>${progress(c)}${status?`<small class="unit-tag">${status}</small>`:''}</span></span>${icon('right',17)}`,'unit-card'+(r?' ongoing':''),u.id);
  }
  function portal(s){
    const course=list(s),c=counts(s,course),r=Study.active(s);
    const groups=[...new Set(course.map(u=>u.group))];
    const ordered=groups.flatMap(g=>course.filter(u=>u.group===g));
    const hasRecent=r&&r.grade===s.grade&&r.subject===s.subject&&!s.paused.includes(r.id);
    return `<section class="study-page ${sub[s.subject]}">
      <div class="study-title"><h1>${book}教科と単元をえらぶ</h1>
        <div class="tabs grade-select" role="group" aria-label="学年">${[3,4].map(g=>btn('studyGrade',g+'年生',s.grade===g?'on':'',g,`aria-pressed="${s.grade===g}"`)).join('')}</div>
      </div>
      ${subjectsBar(s)}
      ${dailyProgress()}
      ${giftBar()}
      <div class="course-summary">
        <div><b>${s.grade}年生の${s.subject}</b>${course.length?`<span>${flower(22)} ${countFlowers(s,course)} / ${course.length} 単元クリア</span>`:''}</div>
        ${course.length?`<div class="mix-actions">
          ${btn('mix',icon('star',18)+'おまかせ '+Math.min(s.size,c.total-c.done||c.total)+'もん','mix-main')}
          ${btn('mixReview',icon('undo',17)+'ふくしゅう '+c.review,'mix-review','','title="ヒントを見た問題や、解き直したい問題" '+(c.review?'':'disabled'))}
        </div>`:''}
      </div>
      ${course.length?`
        ${hasRecent?btn('courseResume',icon('arrow',21)+`<span>つづきから　${r.id?byId[r.id].name:r.mode==='review'?'教科のふくしゅう':'おまかせ'}</span><small>${r.pos+1} / ${r.tasks.length} もん</small>`,'recent-run',s.current):''}
        <div class="finder"><label><svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg><input id="unit-search" type="search" placeholder="${s.subject}の単元をさがす" aria-label="単元をさがす" maxlength="48" autocomplete="off"></label>
        <small id="found" role="status">${course.length} 単元</small></div>
        <div class="groups">${groups.map(g=>`<section class="unit-group"><h2>${g}</h2><div class="unit-grid">${course.filter(u=>u.group===g).map(u=>card(s,u,ordered.indexOf(u))).join('')}</div></section>`).join('')}</div>
        <p class="nothing" hidden>見つからなかったよ。べつの 言葉で さがしてね。</p>
        <p class="unit-help">${flower(21)} 全問に 正解で お花が さくよ。はじめて さいたら ごほうび もう１つ！ ヒントを 見ても だいじょうぶ。</p>
      `:'<p class="nothing">お休み中だよ。「おうちの方」の 学習の設定を 見てもらおう。</p>'}
    </section>`;
  }
  const aliases={
    かけ算:'かけざん 掛け算 かけ算 かける',わり算:'わりざん 割り算 割算 わる',たし算:'たしざん 足し算',ひき算:'ひきざん 引き算',
    分数:'ぶんすう',倍:'ばい',小数:'しょうすう',面積:'めんせき',円:'えん',図形:'ずけい',重さ:'おもさ',時間:'じかん 時計 とけい',三角形:'さんかくけい',
    都道府県:'とどうふけん 県庁所在地',方位:'ほうい',地図:'ちず',災害:'さいがい 地しん',工場:'こうじょう',水道:'すいどう',
    漢字:'かんじ 書き取り',物語:'ものがたり 読解',説明文:'せつめいぶん 読解',俳句:'はいく',植物:'しょくぶつ',こん虫:'昆虫 こんちゅう',電気:'でんき',磁石:'じしゃく',太陽:'たいよう',月と星:'つき ほし',空気:'くうき',温度:'おんど'
  };
  const normalize=t=>t.normalize('NFKC').toLowerCase().replace(/[\s・]/g,'').replace(/[ァ-ヶ]/g,v=>String.fromCharCode(v.charCodeAt(0)-96));
  function filter(term){
    const word=normalize(term);
    let n=0;
    for(const b of document.querySelectorAll('.unit-card')){
      const u=byId[b.dataset.id],name=u.name+u.group;
      const alias=Object.keys(aliases).filter(k=>name.includes(k)).map(k=>aliases[k]).join(' ');
      const match=normalize(name+' '+alias).includes(word)||u.questions.some(q=>normalize(q.title+(q.figure?.char||'')+(q.figure?.type==='pref'?Regions.places[q.figure.index].name:'')).includes(word));
      b.hidden=!match;if(match)n++;
    }
    for(const el of document.querySelectorAll('.unit-group'))el.hidden=!el.querySelector('.unit-card:not([hidden])');
    document.querySelector('.nothing').hidden=!!n;
    document.querySelector('#found').textContent=n+' 単元';
  }
  function grid(s,u){
    if(!u||!['word','blank','pref'].includes(u.questions[0].figure?.type))return '';
    const pref=u.questions[0].figure.type==='pref';
    return `<details class="drill-grid"><summary>${pref?'都道府県':'漢字'}をえらんで １もん</summary>
      <p class="fine">${pref?'れんしゅうしたい 都道府県':'気になる 字'}を おしてね。${icon('check',16)} は ひとりで できた しるし。</p>
      <div class="one-grid ${pref?'wide':''}">${u.questions.map(q=>{
        const t=q.figure,label=pref?Regions.places[t.index].name:t.char,x=s.stats[q.id];
        return btn('one',label+(x?.status==='solo'?icon('check',13):''),x?needs(x)?'try':'mastered':'',q.id);
      }).join('')}</div></details>`;
  }
  const activity=u=>`<aside class="activity"><h3>${icon('hint',20)} じっさいに やってみよう</h3><p>${Diagrams.fraction(readText(u.activity))}</p></aside>`;
  function prepare(s,id,mixedMode='next',replace=false){
    const u=byId[id],k=key(s,id),r=!replace&&s.runs[k];
    const c=counts(s,u?[u]:list(s)),available=c.total-c.done||c.total;
    const lead=`<div class="prep-desc"><b>${s.grade}年生・${s.subject}</b><span>${c.done} / ${c.total} もんに チャレンジ</span></div>${progress(c)}`;
    let body='';
    if(r)body=`<p class="prep-message">${r.pos+1} / ${r.tasks.length} もん目から できるよ。</p>
      ${btn('courseResume','つづきから'+icon('arrow'),'primary full',k)}
      ${btn('courseChange','べつの セットに かえる','subtle full')}`;
    else{
      const options=(mode,n,caption)=>btn('studyBegin',caption,mode==='next'?'primary':'plain',mode+'-'+n);
      const next=options('next',5,Math.min(5,available)+'もん'+icon('arrow',19))+(available>5?options('next',10,Math.min(10,available)+'もん'):'');
      const previous=c.review?options('review',s.size,icon('undo',18)+'ふくしゅう '+Math.min(c.review,s.size)+'もん'):'';
      body=`${replace?'<p class="prep-message">新しく はじめると、とちゅうの セットが かわるよ。これまでの 記録は のこるよ。</p>':''}
        ${u||mixedMode==='next'?`<p class="prep-message">${c.done<c.total?'まだ といていない もんだいから えらぶよ。':'ひとまわりしたよ。もう一度 やってみよう。'}</p>
          <div class="lengths">${next}${u&&c.total>10?options('all',s.size,'ぜんぶ '+c.total+'もん'):''}</div>
          ${u&&c.total<=10&&c.done&&c.done<c.total?`<div class="prep-again">${options('all',s.size,'さいしょから 全'+c.total+'もん')}</div>`:''}`:''}
        ${previous&&(!u&&mixedMode==='review'||u)?`<div class="prep-review">${previous}<small>ヒントや 答えを 見た もんだいが ${c.review}もん あるよ。</small></div>`:''}
        ${grid(s,u)}`;
    }
    return `<div class="preparation ${sub[s.subject]}">${lead}${body}${u?activity(u):''}</div>`;
  }
  function heading(s,r,t){
    const u=byId[bank[t.qid].unitId];
    return `<div class="practice-banner">
      ${btn('catalog',icon('back',17)+'単元にもどる','plain')}
      <span>${r.grade}年生・${r.subject}${['retry','review'].includes(r.mode)?'・ふくしゅう':r.id?'':'・おまかせ'}</span>
      </div><div class="lesson-title"><b>${readText(u.name)}</b><span>${r.pos+1} / ${r.tasks.length} もん</span></div>
      <div class="session-meter" aria-hidden="true"><i style="width:${(r.pos+Number(!!t.status))/r.tasks.length*100}%"></i></div>`;
  }
  function end(s,r){
    const u=byId[r.id],kinds=r.tasks.map(t=>t.status);
    const solo=kinds.filter(x=>x==='solo').length,help=kinds.filter(x=>x==='help').length;
    const c=counts(s,u?[u]:list(s)),clear=u&&c.clear;
    const again=r.tasks.filter(t=>needs(s.stats[t.qid])).length;
    const lastUnit=byId[bank[r.tasks.at(-1).qid].unitId];
    return `<section class="study-done ${sub[r.subject]}">
      <div class="end-top">${clear?flower(65):icons[r.subject]}<div><small>${r.grade}年生・${r.subject}</small><h1>${u?.name||(r.mode==='review'?'ふくしゅう':'おまかせ')}</h1></div></div>
      <h2>${clear?'単元クリア！ お花が さいたよ':kinds.length===solo?'ぜんぶ ひとりで できたね！':kinds.length+'もん おつかれさま！'}</h2>
      <div class="scoreboard"><div><b>${solo}</b>ひとりで 正解</div><div><b>${help}</b>ヒント・とき直し</div><div><b>${kinds.length-solo-help}</b>答えを 見た</div></div>
      <div class="progress-label">${u?'この単元':'この教科'}で ${c.done} / ${c.total} もんに 取り組んだよ</div>${progress(c)}
      ${giftBar(r)}
      ${dailyProgress()}
      ${activity(u||lastUnit)}
      <div class="more-actions">${again?btn('endReview',icon('undo',18)+'今の ふくしゅう '+again+'もん','primary'):''}
      ${btn('morePractice',u&&c.done===c.total?'もう一度 れんしゅう':'つづけて れんしゅう',again?'plain':'primary')}
      ${btn('catalog',icon('book',20)+'単元をえらぶ','plain')}</div>
      </section>`;
  }
  function parent(s,statusLabels,gifts){
    const total=counts(s,units),all=Object.values(s.stats),recent=s.log.slice(0,10);
    return `<h3>教科・単元の練習</h3><div class="stats">
      <div><b>${countFlowers(s,units)} / ${units.length}</b>単元クリア</div>
      <div><b>${all.reduce((v,x)=>v+x.count,0)}問</b>延べ学習数</div>
      <div><b>${total.review}問</b>復習候補</div></div>
      <p class="fine">${total.total}問中 ${total.done}問に取り組み、${total.correct}問で正解しました。ヒントや解説を見た問題は、ひとりで解けるまで復習候補に残ります。</p>
      <h3>単元のごほうび</h3>
      <p>星 ${gifts.correct.toLocaleString('ja-JP')}個　受け取り済み ${gifts.used} / ${gifts.total}個　受け取れる数 ${gifts.available}個</p>
      <p class="fine">復習やヒントを使った正解を含め、１問正解で星１個です。答えを見ただけでは増えません。星${Study.perGift}個ごとに１つ、各単元の全問に初めて正解したときにもう１つ選べます。全${gifts.total}個を集めると、単元の累計正解数がわかるトロフィーを飾れます。</p>
      <h3>星のお店</h3>
      <p>使える星 ${gifts.wallet.balance.toLocaleString('ja-JP')}個　使った星 ${gifts.wallet.spent.toLocaleString('ja-JP')}個　購入済み ${gifts.bought} / ${StarShop.ids.length}点</p>
      <p class="fine">${gifts.goal?`今の目標は「${gifts.goal}」です。`:''}単元の正解で集めた星と、ミッション・連続学習のボーナスで買い物できます。実際のお金はかかりません。買い物をしても、星の累計や単元のごほうびには影響しません。</p>
      ${[3,4].map(g=>`<details><summary>${g}年生の教科別の進み具合</summary>
        ${subjects.map(subj=>{
          const course=units.filter(u=>u.grade===g&&u.subject===subj);
          const c=counts(s,course);
          return `<details class="detail-record ${sub[subj]}"><summary>${subj}　${c.done} / ${c.total} 問　復習 ${c.review}問</summary>
            ${course.map(u=>{
              const a=counts(s,[u]);
              return `<div class="parent-course"><b>${u.name}${s.paused.includes(u.id)?'（休み）':''}</b>
                <span>取組 ${a.done}/${a.total}　ひとりで正解 ${a.solo}　復習 ${a.review}</span></div>`;
            }).join('')}</details>`;
        }).join('')}</details>`).join('')}
      ${recent.length?'<h3>最近の練習</h3>'+recent.map(x=>{
        const u=byId[bank[x.qid].unitId];
        return `<div class="history"><small>${x.day.slice(5).replace('-','/')}</small><b class="${sub[u.subject]}">${u.subject}</b><span>${u.grade}年・${u.name}</span><small>${statusLabels[x.status]}</small></div>`;
      }).join(''):''}
      <h3>お話の記録</h3>`;
  }
  function settings(s){
    return `<h3>教科・単元の練習で出す単元</h3><p>お休みする単元のチェックを外すと、単元の一覧と新しいおまかせ・復習から外れます。途中のセットはそのまま残ります。</p>
      ${[3,4].map(g=>`<details><summary>${g}年生の練習</summary>${subjects.map(label=>`<details class="detail-record"><summary>${label}</summary>
        ${units.filter(u=>u.subject===label&&u.grade===g).map(u=>`<label class="topic"><input type="checkbox" data-unit-setting="${u.id}" ${s.paused.includes(u.id)?'':'checked'}>${u.name}</label>`).join('')}</details>`).join('')}</details>`).join('')}`;
  }
  return {book,portal,filter,prepare,heading,end,parent,settings};
}

// 書いた線はこの問題を開いている間だけ保持。記録や書き出しには含めない。
const Pencil=(()=>{
  let last=null,paper=null;
  const marker='<canvas class="practice-pad" width="448" height="448" aria-label="指やマウスで漢字を書くマス"></canvas>';
  function view(q,t,btn){
    const complete=!!t.status;
    const model=complete?`<div><small>お手本</small><div class="practice-pad model">${q.answer}</div></div>`:'';
    return `<div class="write-area ${complete?'compare':''}"><div><small>${complete?'書いた字':'ゆびや マウスで 書いてね'}</small>${marker}</div>${model}</div>
      ${complete?'<small class="fig-note">字の形は お手本と 見くらべよう。</small>':`<div class="write-actions">${btn('erasePad','書きなおす','plain')+(!t.optionsOpen?btn('openChoices','答えをえらぶ','primary'):'')}</div>`}`;
  }
  function clear(){paper?.getContext('2d')?.clearRect(0,0,448,448)}
  function attach(task){
    const canvas=document.querySelector('canvas.practice-pad');
    if(!canvas||!task){last=paper=null;return}
    if(last===task&&paper){canvas.replaceWith(paper);return}
    paper=canvas;last=task;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    let pointer=null;
    const point=e=>{
      const r=canvas.getBoundingClientRect();
      return [(e.clientX-r.left)*448/r.width,(e.clientY-r.top)*448/r.height];
    };
    ctx.lineWidth=12;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#433751';ctx.fillStyle=ctx.strokeStyle;
    canvas.onpointerdown=e=>{
      if(last?.status||pointer!==null||e.button!==0)return;
      pointer=e.pointerId;canvas.setPointerCapture(pointer);
      const [x,y]=point(e);ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x,y);
    };
    canvas.onpointermove=e=>{
      if(e.pointerId!==pointer||last?.status)return;
      ctx.lineTo(...point(e));ctx.stroke();
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      if(e.pointerId===pointer)pointer=null;
    };
  }
  return {view,attach,clear};
})();
