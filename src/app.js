(() => {
  'use strict';
  const G=Game,{stories,byId,topics}=Curriculum;
  const {tile,icon,sprite}=Art, $=selector=>document.querySelector(selector);
  const room=(r,edit=false,pick='',home=false)=>Art.room(r,edit,pick,home,r.furniture.trophy?G.giftInfo(state).correct:0);
  const main=$('#app'), modal=$('#overlay'), legacyKey='watashi.ato1', slotKeys=[1,2,3].map(n=>legacyKey+'.slot'+n), migrationKey=legacyKey+'.slots-v1';
  const statusLabels={solo:'ひとりで正解',help:'ヒント・解き直し',explain:'解説を確認',skip:'まだ習っていない'};
  const sub={国語:'kokugo',算数:'sansu',理科:'rika',社会:'shakai'};
  const item=id=>G.equipment[id];
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const story=()=>byId[state.selected];
  const gifts=GiftView({btn,icon,room,tile});
  const shop=ShopView({btn,icon,room,tile});
  const daily=DailyView({btn,icon,shopLink:shop.link});
  const weekly=WeeklyView({btn,icon,room,tile});
  const C=CrownShop,crowns=CrownShopView({btn,icon,room,tile});
  const annual=AnnualView({btn,icon,room,tile,crownLink:crowns.link});
  const monthly=MonthlyView({btn,icon,room,tile,yearLink:annual.link});
  const setPages={weekly:{prefix:'week',model:Weekly,view:weekly},monthly:{prefix:'season',model:Monthly,view:monthly},
    annual:{prefix:'year',model:Annual,view:annual}};
  const missions=(compact=false)=>`<div class="mission-links${compact?' compact':''}">${compact?daily.progress(state):daily.entry(state)}${weekly.entry(state,compact)}${monthly.entry(state,compact)}${annual.entry(state,compact)}</div>`;
  const school=StudyView({btn,icon,sub,readText,giftBar:r=>gifts.meter(state,r)+shop.link(state),dailyProgress:()=>missions(true)});
  let dailyFrom='home',dailyY=0,month='',pickedDay='',localDay=G.day(),dayTimer;
  let setIndex=0,setChoice='',yearRound=0,setFrom={view:'home',y:0,shelf:0};
  const setBackText=()=>({crown:'王冠のお店へ',monthly:'今月にもどる',annual:'年間にもどる',study:'単元にもどる',studyEnd:'まとめにもどる',practice:'もんだいにもどる',
    learn:'お話にもどる',edit:dressing()?'きせかえへ':'もようがえへ',daily:'今日にもどる',home:'へやにもどる'})[setFrom.view]||'へやにもどる';
  let crownPick=[],crownMemory={},crownMine=false,crownFrom={view:'home',y:0,shelf:0};
  const atCrown=()=>screen==='crown'||screen==='crownDone';
  const crownBackText=()=>({annual:'年間にもどる',shop:'星のお店へ',edit:dressing()?'きせかえへ':'もようがえへ'})[crownFrom.view]||'へやにもどる';
  let product='',onlyAffordable=false,shopFrom={view:'home',y:0,shelf:0};
  const shopBackText=()=>({study:'単元にもどる',studyEnd:'まとめにもどる',practice:'もんだいにもどる',daily:'ミッションへ',learn:'お話にもどる',
    edit:dressing()?'きせかえにもどる':'もようがえにもどる',giftPicker:'ごほうびへ',giftDone:'ごほうびへ',home:'へやにもどる'})[shopFrom.view]||'もどる';
  let giftChoice='',previousView='home',previousY=0,previousShelf=0;
  const backLabel=()=>({study:'単元にもどる',studyEnd:'まとめにもどる',practice:'もんだいにもどる',
    edit:dressing()?'きせかえにもどる':'もようがえにもどる',home:'へやにもどる'})[previousView];
  let prepared='',mixMode='next',outcome=null,searchTerm='',catalogY=0;
  // 漢字の読み取り問題（愛知県・静岡県・庭・太陽）に答えのルビを出さない。
  const readings={
    ...Regions.ruby,
    分数:'ぶんすう',分母:'ぶんぼ',分子:'ぶんし',等分:'とうぶん',等号:'とうごう',不等号:'ふとうごう',
    真分数:'しんぶんすう',仮分数:'かぶんすう',帯分数:'たいぶんすう',数直線:'すうちょくせん',
    小数:'しょうすう',四捨五入:'ししゃごにゅう',以上:'いじょう',未満:'みまん',見積もり:'みつもり',
    計算:'けいさん',暗算:'あんざん',筆算:'ひっさん',公式:'こうしき',割合:'わりあい',整理:'せいり',
    合計:'ごうけい',面積図:'めんせきず',四角形:'しかくけい',三角形:'さんかくけい',二等辺三角形:'にとうへんさんかくけい',
    正三角形:'せいさんかくけい',平行四辺形:'へいこうしへんけい',台形:'だいけい',対角線:'たいかくせん',
    直方体:'ちょくほうたい',立方体:'りっぽうたい',頂点:'ちょうてん',展開図:'てんかいず',見取図:'みとりず',
    折れ線:'おれせん',回転:'かいてん',手前:'てまえ',中心:'ちゅうしん',注目:'ちゅうもく',部分:'ぶぶん',
    電気:'でんき',成虫:'せいちゅう',子葉:'しよう',日光:'にっこう',回路:'かいろ',金属:'きんぞく',
    直列:'ちょくれつ',並列:'へいれつ',筋肉:'きんにく',関節:'かんせつ',運動:'うんどう',空気:'くうき',
    変化:'へんか',気温:'きおん',条件:'じょうけん',電流計:'でんりゅうけい',磁石:'じしゃく',性質:'せいしつ',
    星座:'せいざ',満月:'まんげつ',北極星:'ほっきょくせい',水面:'すいめん',生き物:'いきもの',種類:'しゅるい',
    方位:'ほうい',地図記号:'ちずきごう',地図帳:'ちずちょう',北東:'ほくとう',北西:'ほくせい',南東:'なんとう',
    市役所:'しやくしょ',交番:'こうばん',住宅地:'じゅうたくち',消防:'しょうぼう',交通:'こうつう',道路:'どうろ',
    郵便局:'ゆうびんきょく',事故:'じこ',出動:'しゅつどう',年表:'ねんぴょう',人口:'じんこう',品物:'しなもの',
    工夫:'くふう',協力:'きょうりょく',産地:'さんち',産業:'さんぎょう',農家:'のうか',地場産業:'じばさんぎょう',
    県庁:'けんちょう',道庁:'どうちょう',都庁:'とちょう',府庁:'ふちょう',経路:'けいろ',縮尺:'しゅくしゃく',
    本州:'ほんしゅう',四国:'しこく',太平洋:'たいへいよう',日本海:'にほんかい',瀬戸内海:'せとないかい',
    半島:'はんとう',平地:'へいち',山地:'さんち',水源:'すいげん',節水:'せっすい',節電:'せつでん',配水管:'はいすいかん',
    発電所:'はつでんしょ',変電所:'へんでんしょ',送電線:'そうでんせん',鉄道:'てつどう',火山:'かざん',
    伝統:'でんとう',文化財:'ぶんかざい',先人:'せんじん',年中行事:'ねんちゅうぎょうじ',玉川上水:'たまがわじょうすい',
    玉川兄弟:'たまがわきょうだい',多摩川:'たまがわ',江戸:'えど',有田焼:'ありたやき',合掌造り:'がっしょうづくり',
    白川郷:'しらかわごう',国際交流:'こくさいこうりゅう',観光客:'かんこうきゃく',観光:'かんこう',姉妹都市:'しまいとし',
    音読:'おんどく',伝える:'つたえる',想像:'そうぞう',辞典:'じてん',事典:'じてん',出典:'しゅってん',事例:'じれい',
    情報:'じょうほう',指示語:'しじご',接続語:'せつぞくご',句読点:'くとうてん',常体:'じょうたい',敬体:'けいたい',
    書写:'しょしゃ',毛筆:'もうひつ',筆圧:'ひつあつ',故事成語:'こじせいご',音訓:'おんくん',部首:'ぶしゅ',
    人物:'じんぶつ',気持ち:'きもち',場面:'ばめん',文章:'ぶんしょう',物語:'ものがたり',情景:'じょうけい',要約:'ようやく',
    目的:'もくてき',意見:'いけん',関係:'かんけい',話題:'わだい',司会:'しかい',発表:'はっぴょう',展覧会:'てんらんかい',
    学年:'がくねん',単元:'たんげん',漢字:'かんじ',地形:'ちけい',自衛隊:'じえいたい',地震:'じしん',津波:'つなみ',防災:'ぼうさい',
    活動:'かつどう',垂直:'すいちょく',平行:'へいこう',半径:'はんけい',直径:'ちょっけい',分度器:'ぶんどき',角度:'かくど',実験:'じっけん',
    都市:'とし',下水:'げすい',選ぶ:'えらぶ',植物:'しょくぶつ',液体:'えきたい',状態:'じょうたい',資料:'しりょう',主語:'しゅご',述語:'じゅつご',
    修飾語:'しゅうしょくご',段落:'だんらく',慣用句:'かんようく',国語辞典:'こくごじてん',短歌:'たんか',俳句:'はいく',引用:'いんよう',季節:'きせつ',
    方角:'ほうがく',集まる:'あつまる',鉄:'てつ',板:'いた',注文:'ちゅうもん',記録:'きろく',結果:'けっか',半分:'はんぶん',写真:'しゃしん',
    作業:'さぎょう',太陽:'たいよう',午前:'ごぜん',午後:'ごご',地面:'じめん',温度:'おんど',電球:'でんきゅう',電池:'でんち',
    地図:'ちず',工場:'こうじょう',駅:'えき',場所:'ばしょ',位置:'いち',時間:'じかん',部屋:'へや',方向:'ほうこう',材料:'ざいりょう',
    資源:'しげん',面積:'めんせき',体積:'たいせき',単位:'たんい',直角:'ちょっかく',長方形:'ちょうほうけい',正方形:'せいほうけい',
    浄水場:'じょうすいじょう',清そう工場:'せいそうこうじょう',水道管:'すいどうかん',地下:'ちか',都道府県:'とどうふけん',
    札幌市:'さっぽろし',名古屋市:'なごやし',北海道:'ほっかいどう',大阪府:'おおさかふ',青森県:'あおもりけん',沖縄県:'おきなわけん',
    東京都:'とうきょうと',九州:'きゅうしゅう',南西:'なんせい',災害:'さいがい',防災訓練:'ぼうさいくんれん',危険:'きけん',地域:'ちいき',
    世代:'せだい',伝とう:'でんとう',演奏:'えんそう',献立:'こんだて',反対:'はんたい',変わる:'かわる',電流:'でんりゅう',気圧:'きあつ',
    客席:'きゃくせき',登場:'とうじょう',観察:'かんさつ',理由:'りゆう',説明:'せつめい',小数点:'しょうすうてん'
  };
  const rubyPattern=new RegExp(Object.keys(readings).sort((a,b)=>b.length-a.length).join('|'),'g');
  function readText(text){
    if(!state.reading||screen==='learn'&&['trip0','garden0'].includes(task()?.id)||screen==='practice'&&Lessons.bank[task()?.qid]?.noRuby)return text;
    return text.replace(rubyPattern,w=>`<ruby>${w}<rt>${readings[w]}</rt></ruby>`)
  }
  const run=()=>screen==='practice'?Study.active(state.study):state.runs[state.selected],task=()=>run()?.tasks[run().pos];
  let state=G.initial(),screen='title',section,activeProp='',undo=[],choice='',drag=null,bookGrade=3,parentTab='record',timer,audio,storageFailed=false;
  function warn(s){
    $('#storage-error').textContent=s;$('#storage-error').hidden=false;
  }
  let lastRecord=null, activeSlot=-1, visit=0, eraseRequest=null;
  // The old entry is a fallback backup only. Import it once, before any slots are opened.
  function migrateSlots(){
    try{
      if(localStorage.getItem(migrationKey))return;
      const raw=localStorage.getItem(legacyKey);
      if(raw&&!localStorage.getItem(slotKeys[0])) localStorage.setItem(slotKeys[0],raw);
      localStorage.setItem(migrationKey,'1');
    }catch{warn('前の記録を移せませんでした。ブラウザの保存設定を確認してください。')}
  }
  function summary(i){
    try{
      const raw=localStorage.getItem(slotKeys[i]);
      return raw?{data:G.restore(raw)}:{};
    }catch{return {damaged:true}}
  }
  function titleView(){
    const cards=slotKeys.map((_,i)=>{
      const {data,damaged}=summary(i), gifts=data?data.gifts.length+data.studyGifts.length:0;
      const stars=data?StarShop.wallet(data).balance:0;
      const detail=damaged?'記録を読みこめません':data?'星 '+stars.toLocaleString('ja-JP')+'こ ・ ごほうび '+gifts+'こ':'新しいへやを つくれるよ';
      return `<article class="save-card save-${i+1}"><div class="save-art" aria-hidden="true">${data?Art.doll(data.room):Art.icon('home',40)}</div>
      <h2>セーブ ${i+1}</h2><p>${detail}</p>
      ${btn('openSave',data?'つづきから':'はじめる','save-play',i,('aria-label="セーブ '+(i+1)+' '+(data?'つづきから':'はじめる')+'"'+(damaged?' disabled':'')))}</article>`;
    }).join('');
    return `<section class="title-world" aria-labelledby="title-name"><div class="title-sign">
      <span class="title-mark" aria-hidden="true">${Art.logo}</span><p class="title-kicker">きせかえ × べんきょう</p>
      <h1 id="title-name" tabindex="-1">わたしのアトリエ</h1><p>星をあつめて、すきなへやを つくろう。</p></div>
      <div class="save-board"><h2>どのセーブで あそぶ？</h2><div class="save-grid">${cards}</div>
      <p>きょうだいで あそぶときは、いつも じぶんの番号を えらんでね。</p>
      ${btn('saveManager','おうちの方：セーブデータの管理','save-manage')}</div></section>`;
  }
  function saveManager(){
    if(screen!=='title')return;
    eraseRequest=null;
    let slots;
    try{slots=slotKeys.map(key=>localStorage.getItem(key))}
    catch{warn('セーブの一覧を読み込めません。ブラウザの保存設定を確認してください。');return}
    dialog('セーブデータの管理',`<p>消す前に「書き出す」でバックアップを残せます。</p>
      ${slots.map((raw,i)=>`<div class="save-manage-row"><b>セーブ ${i+1}</b>${raw===null?' <span>空き</span>':
        btn('backupSlot','書き出す','save-secondary',i,`aria-label="セーブ ${i+1} を書き出す"`)+
        btn('askErase','削除する','save-danger',i,`aria-label="セーブ ${i+1} を削除する"`)}</div>`).join('')}`,'save-manager');
  }
  function backupSlot(id){
    const n=Number(id);
    if(screen!=='title'||!modal.open||!slotKeys[n])return;
    try{
      const raw=localStorage.getItem(slotKeys[n]);
      if(raw!==null)downloadRecord(raw,n);
    }catch{warn('記録を書き出せませんでした。')}
  }
  function askErase(id){
    const n=Number(id);
    if(screen!=='title'||!modal.open||!slotKeys[n])return;
    try{
      const raw=localStorage.getItem(slotKeys[n]);
      if(raw===null){saveManager();return}
      eraseRequest={n,raw,legacy:n===0?localStorage.getItem(legacyKey):null};
      dialog('セーブ '+(n+1)+' を削除しますか？',`<p>この枠の学習記録、集めたアイテムと設定が消えます。削除は取り消せません。ほかのセーブは残ります。</p>
        <div class="save-manage-row">${btn('saveManager','キャンセル','save-secondary save-cancel')}${btn('eraseSlot','セーブ '+(n+1)+' を削除する','save-danger')}</div>`,'save-confirm');
      $('.save-cancel')?.focus();
    }catch{warn('記録を読み込めなかったため、削除していません。')}
  }
  function eraseSlot(){
    if(screen!=='title'||!modal.open||!modal.classList.contains('save-confirm')||!eraseRequest)return;
    const {n,raw,legacy}=eraseRequest;eraseRequest=null;
    const key=slotKeys[n];
    try{
      if(localStorage.getItem(key)!==raw||(n===0&&localStorage.getItem(legacyKey)!==legacy)){
        show('title');say('記録が変わりました。もう一度確認してください');return;
      }
      if(n===0){
        // Retire the single-save backup so this slot cannot be restored by migration.
        localStorage.setItem(migrationKey,'1');
        localStorage.removeItem(legacyKey);
      }
      localStorage.removeItem(key);
    }catch{show('title');warn('削除を完了できませんでした。ブラウザの保存設定を確認してください。');return}
    show('title');$('#storage-error').hidden=true;
    $('.save-manage')?.focus({preventScroll:true});
    say('セーブ '+(n+1)+' を削除しました');
  }
  function save(){
    if(storageFailed||activeSlot<0)return false;
    try{
      const key=slotKeys[activeSlot];
      if(localStorage.getItem(key)!==lastRecord){
        syncRecord();return false;
      }
      const raw=JSON.stringify(state);
      localStorage.setItem(key,raw);lastRecord=raw;$('#storage-error').hidden=true;return true;
    }catch{warn('このブラウザでは記録を保存できません。「おうちの方」で記録を書き出せます。');return false}
  }
  function openSave(id){
    const n=Number(id);
    if(screen!=='title'||!Number.isInteger(n)||n<0||n>=slotKeys.length)return;
    migrateSlots();
    try{
      const raw=localStorage.getItem(slotKeys[n]);
      state=raw?G.restore(raw):G.initial();lastRecord=raw;
    }catch{warn('このセーブを読みこめませんでした。記録は上書きしていません。');return}
    visit++;activeSlot=n;storageFailed=false;$('#storage-error').hidden=true;
    section='';activeProp='';undo=[];choice='';drag=null;audio?.suspend().catch(()=>{});outcome=null;searchTerm='';catalogY=0;
    dailyFrom='home';dailyY=0;month='';pickedDay='';setIndex=0;setChoice='';yearRound=0;setFrom={view:'home',y:0,shelf:0};
    crownPick=[];crownMemory={};crownMine=false;crownFrom={view:'home',y:0,shelf:0};
    product='';onlyAffordable=false;shopFrom={view:'home',y:0,shelf:0};giftChoice='';previousView='home';previousY=0;previousShelf=0;prepared='';mixMode='next';
    show('home');
    if(lastRecord===null&&!save())return;
    sound();followLink();main.querySelector('.brand')?.focus({preventScroll:true});
  }
  function leaveSave(){
    visit++;activeSlot=-1;lastRecord=null;state=G.initial();audio?.suspend().catch(()=>{});
    if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
    show('title');$('#title-name')?.focus({preventScroll:true});
  }
  migrateSlots();
  function sound(type='tap'){
    if(!state.sound)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume();
      const notes={tap:[665],correct:[523,659,784],prize:[523,659,784,1047],wear:[780,1040]}[type];
      notes.forEach((f,i)=>{
        const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+.095*i;
        o.frequency.value=f;g.gain.setValueAtTime(.001,t);
        g.gain.exponentialRampToValueAtTime(.065,t+.012);
        g.gain.exponentialRampToValueAtTime(.001,t+.21);
        o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.24);
      });
    }catch{}
  }
  function say(s){
    clearTimeout(timer);const el=$('#message');el.textContent=s;el.classList.add('show');
    timer=setTimeout(()=>el.classList.remove('show'),2350)
  }
  function burst(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    for(let i=0;i<22;i++){
      const p=document.createElement('i');p.className='confetti';
      p.style.cssText=`left:${Math.random()*95}vw;animation-delay:${Math.random()*.27}s;background:${['#e98d9c','#ffca52','#80cbb2','#ae83de'][i%4]}`;
      document.body.append(p);setTimeout(()=>p.remove(),2000);
    }
  }
  function btn(act,label,cls='',arg='',extra=''){
    return `<button type="button" class="${cls}" data-do="${act}" ${arg!==''?`data-id="${esc(arg)}"`:''} ${extra}>${label}</button>`
  }
  function top(){
    const home=screen==='home',picking=screen==='giftPicker'||screen==='giftDone',shopping=screen==='shop'||screen==='shopDone';
    const ready=home&&G.giftInfo(state).available+weekly.info(state).available+monthly.info(state).available;
    return `<header class="header">
      ${home?`<h1 class="brand" tabindex="-1">${Art.logo}わたしのアトリエ</h1>`:
        setPages[screen]?btn(setPages[screen].prefix+'Back',icon('back',18)+setBackText(),'back plain'):
        screen==='daily'&&dailyFrom!=='home'?btn('dailyBack',icon('back',18)+(dailyFrom==='studyEnd'?'まとめにもどる':'単元にもどる'),'back plain'):
        atCrown()?btn('crownBack',icon('back',18)+crownBackText(),'back plain'):
        shopping?btn('shopBack',icon('back',18)+shopBackText(),'back plain'):
        picking?btn('giftBack',icon('back',18)+backLabel(),'back plain'):btn('home',icon('home')+'へやにもどる','back plain')}
      <div class="header-right">
        ${['learn','study','studyEnd'].includes(screen)||screen==='practice'&&!G.question(task()).noRuby?btn('reading','ふりがな','plain reading','',`aria-pressed="${state.reading}"`):''}
        ${home?btn('album',icon('gift',23)+`<b>${state.gifts.length+state.studyGifts.length+state.weekly.claimed.length+state.monthly.claimed.length+Annual.earned(state)}</b><small> / ${Object.keys(G.rewards).length+G.prizes.length+Weekly.ids.length+Monthly.ids.length+Annual.ids.length}</small>`,'plain count'+(ready?' has-gifts':''),'',`aria-label="プレゼントずかん${ready?'・ごほうび'+ready+'こ':''}"`):''}
        ${screen==='daily'?btn('weekly',icon('gift',18)+'今週へ','plain to-week'):''}
        ${(picking&&previousView!=='home')||(shopping&&shopFrom.view!=='home')||(atCrown()&&crownFrom.view!=='home')||(screen==='daily'&&dailyFrom!=='home')||(setPages[screen]&&setFrom.view!=='home')?btn('home',icon('home',21),'plain round','','aria-label="へやにもどる"'):''}
        ${btn('audio',icon(state.sound?'sound':'mute',21),'round plain','',`aria-label="音を${state.sound?'消す':'出す'}" aria-pressed="${state.sound}"`)}
        ${home?btn('title','<span>タイトルへ<small>セーブ '+(activeSlot+1)+'</small></span>','plain slot-return','','aria-label="タイトルへもどる（セーブ '+(activeSlot+1)+'）"'):''}
        ${home?btn('parent',icon('parent',21)+'<span>おうちの方</span>','plain adults','','aria-label="おうちの方"'):''}
      </div></header>`
  }
  function homeView(){
    const entry=run(),s=story(), who=entry?entry.pos===4?'プレゼントを えらぶ':'つづきから':'お話を はじめる';
    const {available}=G.giftInfo(state);
    return `${missions()}<div class="frame home-scene">${room(state.room,false,'',true)}
        <div class="scene-menu">${btn('book',icon('book',20)+`<span><span class="grade-prefix">${s.grade}年生・</span>お話をえらぶ</span>`+icon('down',15),'story-switch plain')}
        <div class="shops">${shop.door(state)}${crowns.door(state)}</div></div>
      </div>
      <nav class="actions" aria-label="メニュー">
        ${btn('start',sprite('letter')+`<span class="cta-copy"><small>${s.title}　${entry?entry.pos===4?'４もん おわり':(entry.pos+1)+' / 4':'４もん'}</small><b>${who}</b></span>`+icon('right',28),'primary adventure')}
        ${btn('study',school.book+`<span class="cta-copy"><small>${available?'ごほうび '+available+'こ！':'えらんで れんしゅう'}</small><b>教科・単元</b></span>`,'study-link')}
        ${btn('dress',sprite('dressIcon')+'<b>きせかえ</b>','wardrobe')}
        ${btn('decorate',sprite('sofa')+'<b>もようがえ</b>','decorate')}
      </nav>`
  }
  function show(view,reset=true){
    if(modal.open)modal.close();
    screen=view;drag=null;
    document.body.dataset.view=view;
    if(view==='title'){
      main.innerHTML=titleView();Pencil.attach(null);
      if(reset)window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    const body={home:homeView,learn:quiz,reward:rewardView,edit:editView,done:finished,
      giftPicker:()=>gifts.picker(state,giftChoice),giftDone:()=>gifts.received(state,giftChoice,backLabel()),
      crown:()=>crowns.catalog(state,crownPick,crownMine),crownDone:()=>crowns.done(state,crownPick,crownBackText()),
      shop:()=>shop.catalog(state,product,onlyAffordable)+crowns.link(state),shopDone:()=>shop.done(state,product,shopBackText()),
      daily:()=>daily.page(state,month,pickedDay),
      weekly:()=>weekly.page(state,setIndex,setChoice),monthly:()=>monthly.page(state,setIndex,setChoice),
      annual:()=>annual.page(state,setIndex,setChoice,yearRound),
      study:()=>school.portal(state.study),practice:quiz,studyEnd:()=>school.end(state.study,outcome)}[view]();
    main.innerHTML=`<div class="shell">${top()}${body}</div>`;
    Pencil.attach(view==='practice'?task():null);
    if(view==='study'&&searchTerm&&$('#unit-search')){$('#unit-search').value=searchTerm;school.filter(searchTerm)}
    if(reset)window.scrollTo({top:0,behavior:'instant'});
  }
  function dialog(title,body,cls='',show=true){
    modal.className=cls;
    modal.innerHTML=`<div class="dlg-top"><h2 id="modal-title">${title}</h2>${btn('close',icon('close'),'round plain','','aria-label="とじる"')}</div><div class="dlg-body">${body}</div>`;
    if(show&&!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  function chapterBook(){
    dialog(icon('book',26)+'お話をえらぶ',`<div class="tabs">${[3,4].map(g=>btn('grade',g+'年生',g===bookGrade?'on':'',g)).join('')}</div>
      <div class="chapters">${stories.filter(s=>s.grade===bookGrade).map((s,i)=>{
        const r=state.runs[s.id],done=state.completed[s.id],selected=s.id===state.selected;
        const status=r?r.pos===4?'プレゼントをえらぼう':`${r.pos+1}もん目から`:done?'クリア！ もう一度あそぶ':'４教科・４もん';
        return btn('read',`<span class="chap-num">${done?icon('check',19):i+1}</span><span class="chap-copy"><b>${s.title}</b><small>${status}</small></span><span class="pair">${s.prizes.map(id=>`<i class="${G.owned(state,id)?'owned':''}">${tile(id)}</i>`).join('')}</span>${icon('right',18)}`,'chapter '+(selected?'selected':''),s.id)
      }).join('')}</div><p class="fine">もう一度 あそぶと、もう１つの プレゼントも えらべるよ。</p>`,'book');
  }
  function album(){
    dialog(icon('gift',27)+'プレゼントずかん',`<p class="summary">単元のごほうび　<b>${state.studyGifts.length} / ${G.prizes.length}</b></p>
      ${gifts.meter(state)}${shop.link(state)}
      <p class="summary">今週の限定品　<b>${state.weekly.claimed.length} / ${Weekly.ids.length}</b></p>${weekly.entry(state,true)}
      <p class="summary">季節の限定品　<b>${state.monthly.claimed.length} / ${Monthly.ids.length}</b></p>${monthly.entry(state,true)}
      <p class="summary">年間の特別なプレゼント　<b>${Annual.earned(state)} / ${Annual.ids.length}</b></p>${annual.entry(state,true)}${crowns.link(state)}
      <p class="summary">お話のプレゼント　<b>${state.gifts.length} / ${Object.keys(G.rewards).length}</b></p><div class="collection">${stories.map(s=>btn('read',`<span class="pair">${s.prizes.map(id=>`<i class="${G.owned(state,id)?'owned':''}">${tile(id)}</i>`).join('')}</span><small>${s.grade}年生</small><b>${s.title}</b>`,'album-item',s.id)).join('')}</div><p class="fine">お話を えらんで あそぼう。チェックは もっている しるしだよ。</p>`,'book')
  }
  function start(id=state.selected){
    const r=G.begin(state,id);
    if(r.missing){
      state.selected=id;save();show('home');
      dialog('おうちの方と かくにん',`<p>${r.missing}で 出せる もんだいが ありません。おうちの方に「学習の設定」を 見てもらおう。</p>${btn('settings','学習の設定','primary')}`);return;
    }
    save();if(r.pos===4)return prizes();
    show('learn')
  }
  function quiz(){
    const r=run(),t=task(),q=G.question(t),unit=Lessons.byId[q.unitId],topic=unit||topics[t.id],subject=topic.subject,final=!!t.status;
    const writing=q.figure?.type==='blank';
    const display=v=>unit&&subject==='算数'?Diagrams.fraction(readText(v)):readText(v);
    const note=q.note?`<div class="note ${q.art==='letter'?'paper':''}">${q.art==='letter'?sprite('letter'):''}<span>${readText(q.note).replaceAll('\n','<br>')}</span></div>`:'';
    const banner=unit?'':t.recap?'前のお話の ふくしゅう':t.review?'もうひとつの もんだい':topic.story.id!==state.selected?topic.story.title:'';
    const helper=final?'':`<div class="helpers">${btn('hint',icon('hint')+(t.hintOpen?'ヒントを とじる':'ヒント'),'hint-btn')}${unit?'':btn('skip','まだ ならっていない','subtle')}${btn('explain','答えをみる','subtle')}</div>`;
    const options=()=>{
      if(!q.choices)return keypad(t,q);
      const order=unit?Study.order(state.study,q):q.choices.map((_,i)=>i);
      const long=q.choices.some(v=>v.length>(unit?9:12));
      return `<div class="options ${long?'long':''} ${writing?'kanji-options':''}">${order.map(i=>{
        const v=q.choices[i];
        return btn('answer',(unit?'':Figures.choice(t,i))+`<span>${display(v)}</span>`,'option',i,`aria-label="${esc(v)}"`);
      }).join('')}</div>`;
    };
    return `<section class="lesson ${sub[subject]}">
      <div class="lesson-top">${unit?school.heading(state.study,r,t):`<div class="lesson-title"><b>${story().title}</b><span>${r.pos+1} / 4 もん</span></div>
      <ol class="steps">${r.tasks.map((x,i)=>`<li class="${sub[topics[x.id].subject]} ${i===r.pos?'now':i<r.pos?'past':''}" ${i===r.pos?'aria-current="step"':''}>${i<r.pos?icon('check',17):''}${topics[x.id].subject}</li>`).join('')}</ol>`}</div>
      <article class="sheet">
        ${banner?`<div class="review">${banner}</div>`:''}
        ${note}<h2>${display(q.title)}</h2>
        ${unit?Diagrams.visual(q):Figures.visual(t)}
        ${writing?Pencil.view(q,t,btn):''}
        ${final?feedback(t,q):`${t.miss?`<p class="again" role="status">「${esc(t.miss)}」だったね。もう一度 考えてみよう。</p>`:''}
        ${t.hintOpen?`<p class="hint" role="status">${icon('hint')}${display(q.hint)}</p>`:''}
        ${writing&&!t.optionsOpen?'':options()}`}
        ${helper}
      </article>
    </section>`;
  }
  function keypad(t,q){
    const dec=q.answer.includes('.');
    return `<div class="numbers">
      <div class="num-answer"><output aria-label="入力した数" aria-live="polite">${t.value||'？'}</output><b>${q.unit}</b>${btn('digit',icon('delete'),'erase','erase','aria-label="１文字けす"')}</div>
      <div class="keypad">${['1','2','3','4','5','6','7','8','9','0',...(dec?['.']:[])].map(ch=>btn('digit',ch,'key',ch)).join('')}</div>
      ${btn('check','こたえる'+icon('arrow'),'primary check','',G.validInput(t)?'':'disabled')}</div>`
  }
  function feedback(t,q){
    const display=v=>t.qid?Diagrams.fraction(readText(v)):readText(v);
    const nextText=run().pos+1===run().tasks.length?(t.qid?'まとめへ':'プレゼントへ'):'つぎへ';
    const label=t.status==='skip'?'こんな 考え方だよ':t.status==='explain'?'答えを 見てみよう':t.status==='help'?'できたね！':'せいかい！';
    return `<section role="status" class="feedback ${['solo','help'].includes(t.status)?'yay':''}"><h3>${icon(t.status==='skip'||t.status==='explain'?'book':'star',27)}${label}</h3>
     <b>${display(q.answer)}${q.unit||''}</b><p>${display(q.why)}</p>
     ${gifts.earned(state,t)}${daily.notice(t)}<div class="set-notices">${annual.notice(t)}${monthly.notice(state,t)}${weekly.notice(state,t)}</div>
     ${t.status==='skip'?'<small>このもんだいは しばらく お休みにするね。</small>':''}
     </section>${btn('next',nextText+icon('arrow'),'primary next')}`;
  }
  function submit(action){
    const t=task();
    if(!t||t.status)return;
    const result=G.respond(state,t,action);
    if(result==='empty')return;
    if(result==='again')t.hintOpen=true,t.hint=true;
    if(result==='solo'||result==='help'){
      const award=Daily.notice(t),week=Weekly.notice(t),season=Monthly.notice(t);
      sound(award?.bonus||award?.complete||week||season?'prize':'correct');
      if(award?.bonus===7||week?.complete||season?.complete)burst();
    }
    save();show(screen,false);
    requestAnimationFrame(()=>{
      const focus=$('.next')||$('.again');
      if(focus&&focus.getBoundingClientRect().bottom>innerHeight-15)focus.scrollIntoView({block:'nearest'});
    });
  }
  function digit(value){
    const t=task();if(!t||t.status||G.question(t).choices)return;
    if(value==='erase')t.value=t.value.slice(0,-1);
    else if(value==='.'&&G.question(t).answer.includes('.')&&!t.value.includes('.'))t.value=(t.value||'0')+'.';
    else if(/^\d$/.test(value)&&t.value.length<5)t.value=(t.value==='0'?'':t.value)+value;
    $('.num-answer output').textContent=t.value||'？';$('.check').disabled=!G.validInput(t);
    save();
  }
  function advance(){
    if(!task()?.status)return;
    if(screen==='practice'){
      outcome=Study.advance(state.study);save();
      if(outcome){show('studyEnd');sound('prize');burst()}
      else show('practice');
      return;
    }
    const r=run();r.pos++;save();
    if(r.pos===4)return prizes();
    show('learn')
  }
  function prizes(){
    choice=story().prizes.find(id=>!G.owned(state,id))||story().prizes[0];show('reward');burst();sound('prize')
  }
  function rewardView(){
    const all=story().prizes.every(id=>G.owned(state,id));
    const look=G.copy(state.room);
    const hidden=G.previewGift(look,choice);
    return `<div class="reward"><div class="reward-title"><h1>${all?'４もん おつかれさま！':'プレゼントを えらぼう！'}</h1><p>${all?'２つとも もっているよ。きょうは どっちを つかう？':'４もん おしまい！　えらんだ １つが もらえるよ。'}</p></div>
      <div class="frame">${room(look)}</div>
      ${hidden.length?`<p class="put-away">${hidden.map(item).join('、')}は しまうよ。「もようがえ」で また 出せるよ。</p>`:''}
      <div class="reward-actions">${story().prizes.map(id=>btn('preview',`<i>${tile(id)}</i><span>${item(id)}${G.owned(state,id)?'<small>もっているよ</small>':''}</span>${choice===id?icon('check'):''}`,'prize '+(choice===id?'selected':''),id,`aria-pressed="${choice===id}" ${!all&&G.owned(state,id)?'disabled':''}`)).join('')}
        ${btn('claim',(all?'これにする':'これを もらう')+icon('gift'),'primary next')}</div></div>`
  }
  function finished(){
    return `<div class="done"><h1>${item(choice)}を つかったよ！</h1>
    <div class="frame">${room(state.room)}</div><div class="done-bar">${btn('home',icon('home')+'おへやへ','primary next')+btn('book',icon('book')+'ほかのお話','plain next')}</div></div>`
  }
  // ごほうび選びで練習や着せ替えの続きが消えないように、戻り先を覚える。
  function openGifts(id){
    if(!['giftPicker','giftDone'].includes(screen)){
      previousView=screen;previousY=window.scrollY;previousShelf=$('.inventory')?.scrollTop||0;
    }
    giftChoice=id||gifts.first(state);
    show('giftPicker');
    const selected=$('.gift-picker .item.selected');
    if(selected&&$('.inventory').scrollHeight>$('.inventory').clientHeight){
      $('.inventory').scrollTop=selected.getBoundingClientRect().top-$('.inventory').getBoundingClientRect().top-7;
    }
  }
  function giftBack(){
    show(previousView);
    if(previousView==='edit')$('.inventory').scrollTop=previousShelf;
    window.scrollTo({top:previousY,behavior:'instant'});
  }
  function tryGift(id){
    const shelf=$('.inventory').scrollTop;
    giftChoice=id;show('giftPicker',false);sound('wear');
    $('.inventory').scrollTop=shelf;
    $('.gift-picker .item.selected').focus({preventScroll:true});
  }
  function applyGift(claim){
    if(screen!=='giftPicker')return;
    const before=G.copy(state.room);
    if(claim){
      if(!G.claimStudy(state,giftChoice))return;
    }else{
      if(!G.owned(state,giftChoice))return;
      G.previewGift(state.room,giftChoice);
    }
    if(previousView==='edit'){
      record(before);
      activeProp=section==='furniture'&&G.pieces[giftChoice]?giftChoice:'';
    }else save();
    if(claim){show('giftDone');sound('prize');burst()}
    else{giftBack();sound('wear');say(item(giftChoice)+'を つかったよ！')}
  }
  // 王冠のお店では、３点をまとめて確認してから、持ち物と部屋を一度に保存する。
  const crownGroup=()=>C.groupOf(crownPick[0]);
  function resetCrown(id,group=C.groupOf(id)||C.preferred(state)){
    crownMemory={};
    crownMine=C.full(state,group);
    crownPick=C.first(state,crownMine,id,group);
  }
  function openCrown(id,group){
    if(screen==='annual'&&setFrom.view==='crown'){
      setBack();
      if(group)switchCrown(group);
      return;
    }
    if(!atCrown()){
      const view=['edit','annual','shop'].includes(screen)?screen:'home';
      crownFrom={view,y:window.scrollY,shelf:$('.inventory')?.scrollTop||0};
    }else if(screen==='crownDone'&&!group&&!C.full(state,crownGroup())){
      group=crownGroup();
    }
    resetCrown(id,group);
    show('crown');
  }
  function crownBack(){
    show(crownFrom.view);
    if($('.inventory'))$('.inventory').scrollTop=crownFrom.shelf;
    window.scrollTo({top:crownFrom.y,behavior:'instant'});
  }
  function crownSelect(ids,mine,focus){
    if(screen!=='crown'||!C.matches(state,ids,mine))return;
    // 売り場と「お店の品／もってる品」を切り替えても選びかけの３点を残す。
    const memory=crownMemory[crownGroup()]??={};
    memory.mine=crownMine;
    memory[crownMine?'owned':'stock']=crownPick;
    crownPick=[...ids];crownMine=mine;
    show('crown',!!modal.open);
    if(focus)$(focus)?.focus({preventScroll:true});
    sound('wear');
  }
  function switchCrown(group,mode){
    if(!C.groups.includes(group))return;
    const memory=crownMemory[group],mine=mode===undefined?(memory?.mine??C.full(state,group)):mode==='mine';
    if(group===crownGroup()&&mine===crownMine)return;
    const ids=memory?.[mine?'owned':'stock']||C.first(state,mine,'',group);
    crownSelect(ids,mine,mode?'.crown-modes .on':'.crown-dept[aria-pressed="true"]');
  }
  function crownWish(){
    if(screen!=='crown'||crownMine||syncRecord()||!C.target(state,crownPick))return;
    save();show('crown',false);
    $('.crown-wish').focus({preventScroll:true});
    say(C.wish(state,crownGroup()).length?'ほしいセットを おぼえたよ！':'ほしいものから はずしたよ');
  }
  function crownCheckout(){
    if(screen!=='crown'||crownMine||syncRecord()||!C.matches(state,crownPick,false)||!C.wallet(state).balance)return;
    dialog('この３点を 買う？',crowns.confirm(state,crownPick),'crown-checkout');
  }
  function crownApply(buy,token){
    if(screen!=='crown'||buy===crownMine||syncRecord()||!C.matches(state,crownPick,crownMine))return;
    if(buy&&(!modal.open||!modal.classList.contains('crown-checkout')||token!==crownPick.join('-')))return;
    const before=state.room,{look}=crowns.preview(state,crownPick);
    if(buy&&!C.buy(state,crownPick))return;
    state.room=look;
    const from=crownFrom.view==='annual'?(setFrom.previous||setFrom):crownFrom.view==='shop'?shopFrom:crownFrom;
    if(from.view==='edit'){
      record(before);
      activeProp=section==='furniture'&&G.pieces[crownPick[2]]?crownPick[2]:'';
    }else save();
    if(buy){show('crownDone');sound('prize');burst()}
    else{crownBack();sound('wear');say('３点を つかったよ！')}
  }
  // 別のタブの星や王冠を店に反映する。確認中に残高が変わったら買い物を確定しない。
  function syncRecord(){
    if(storageFailed||activeSlot<0)return false;
    let raw,next;
    try{
      raw=localStorage.getItem(slotKeys[activeSlot]);
      if(raw===lastRecord)return false;
      if(raw===null){leaveSave();say('このセーブは ほかの画面で変更されました');return true}
      next=G.restore(raw);
    }catch{storageFailed=true;warn('記録を読みこめません。上書きはしていません。');return true}
    state=next;lastRecord=raw;
    activeProp='';undo=[];onlyAffordable=false;
    const atShop=screen==='shop'||screen==='shopDone';
    if(atCrown()){
      crownFrom={view:'home',y:0,shelf:0};
      const group=crownGroup();
      resetCrown('',C.full(state,group)?C.preferred(state):group);
    }
    if(atShop)shopFrom={view:shopFrom.view==='study'?'study':'home',y:0,shelf:0};
    if(screen==='daily')dailyFrom='home';
    if(setPages[screen])setFrom={view:'home',y:0,shelf:0};
    show(atCrown()?'crown':atShop?'shop':['home','study','edit','daily','weekly','monthly','annual'].includes(screen)?screen:'home',false);
    say('ほかの画面の 記録を よみこんだよ');
    return true;
  }
  window.addEventListener('storage',e=>{
    if(e.key===null||slotKeys.includes(e.key)){if(screen==='title')show('title',false);else if(e.key===null||e.key===slotKeys[activeSlot])syncRecord()}
  });
  function openShop(id){
    if(!['shop','shopDone'].includes(screen)){
      shopFrom={view:screen,y:window.scrollY,shelf:$('.inventory')?.scrollTop||0};
    }
    product=StarShop.has(id)?id:shop.first(state);
    onlyAffordable=false;
    show('shop');
    const shelf=$('.store .inventory'),selected=shelf.querySelector('.selected');
    if(shelf.scrollHeight>shelf.clientHeight){
      shelf.scrollTop=selected.getBoundingClientRect().top-shelf.getBoundingClientRect().top-7;
    }
  }
  function shopBack(){
    show(shopFrom.view);
    if(shopFrom.view==='edit')$('.inventory').scrollTop=shopFrom.shelf;
    window.scrollTo({top:shopFrom.y,behavior:'instant'});
  }
  function redrawShop(selector,resetShelf=false){
    const top=$('.store .inventory').scrollTop;
    show('shop',false);
    if(!resetShelf)$('.store .inventory').scrollTop=top;
    $(selector)?.focus({preventScroll:true});
  }
  function filterShop(){
    const now=StarShop.wallet(state);
    const group=shop.available(state,G.kind(product),now.balance);
    onlyAffordable=!onlyAffordable&&group.length>0;
    if(onlyAffordable&&!group.includes(product))product=group[0];
    redrawShop('.stock-filter',true);
  }
  function wish(id){
    if(screen!=='shop'||product!==id)return;
    const goal=id===state.shop.goal?'':id;
    if(!StarShop.target(state,goal))return;
    save();redrawShop('.wish');
    say(goal?item(id)+'を めあてにしたよ！':'めあてを はずしたよ');
  }
  function checkout(){
    if(screen!=='shop'||G.owned(state,product)||StarShop.items[product].price>StarShop.wallet(state).balance)return;
    dialog('これを 買う？',shop.checkout(state,product),'checkout');
  }
  function takeProduct(id,purchase){
    if(screen!=='shop'||id!==product||!StarShop.has(id))return;
    if(syncRecord())return;
    if(purchase){
      if(!modal.open||!modal.classList.contains('checkout')||!StarShop.buy(state,id))return;
    }else if(!G.owned(state,id))return;
    const before=G.copy(state.room);
    G.previewGift(state.room,id);
    if(shopFrom.view==='edit'){
      record(before);
      activeProp=section==='furniture'&&G.pieces[id]?id:'';
    }else save();
    if(purchase){show('shopDone');sound('prize');burst()}
    else{shopBack();sound('wear');say(item(id)+'を つかったよ！')}
  }
  const sections={dress:'おようふく',hairstyle:'かみがた',hair:'かみかざり',furniture:'家具',theme:'おへや',mat:'マット',decoration:'まど'};
  const dressTabs=['dress','hairstyle','hair'];
  const dressing=()=>dressTabs.includes(section);
  function editor(key){
    section=key;activeProp='';undo=[];show('edit')
  }
  function editView(){
    const r=state.room,isDress=dressing();
    const items={dress:G.outfits,hairstyle:G.hairstyles,hair:G.hair,furniture:Object.keys(G.pieces),theme:G.themes,mat:G.mats,decoration:['none','garland']}[section];
    const selected=id=>section==='furniture'?activeProp===id:section==='decoration'?(id==='garland')===r.decoration:r[section]===id;
    const tabs=(isDress?dressTabs:['furniture','theme','mat','decoration']).map(k=>btn('section',sections[k],section===k?'on':'',k,`aria-pressed="${section===k}"`)).join('');
    const cards=[...items].sort((a,b)=>Number(G.owned(state,b))-Number(G.owned(state,a))).map(id=>{
      const locked=!G.owned(state,id),on=selected(id), placed=section==='furniture'&&r.furniture[id];
      const prize=locked&&G.prizes.includes(id),forSale=locked&&StarShop.has(id),limited=locked&&Weekly.has(id),seasonal=locked&&Monthly.has(id),yearly=locked&&Annual.has(id),royal=locked&&C.has(id);
      const tag=royal?'・王冠のお店、王冠１こで３点':yearly?'・年間ミッション、季節のシール12種類で入手':seasonal?`・今月のミッション、${Monthly.items[id].index+1}月の限定品`:limited?'・今週のミッション限定品':forSale?`・星のお店、星${StarShop.items[id].price}こ`:prize?'・単元のごほうび':locked?'・まだもっていない':placed?'・おいてある':'';
      const mark=locked?icon(royal||yearly?'crown':seasonal?'heart':forSale?'star':prize||limited?'gift':'lock',16):placed||on?icon('check',16):'';
      return btn('equip',`<i>${tile(id)}</i><b>${item(id)}</b>${mark}`,`item ${on?'selected':''} ${locked?'locked':''} ${prize?'study-item':''} ${forSale?'shop-item':''} ${limited?'week-locked':''} ${seasonal?'season-locked':''} ${yearly?'year-locked':''} ${royal?'crown-locked':''}`,id,`aria-pressed="${on}" aria-label="${item(id)}${tag}"`);
    }).join('');
    return `<div class="editor ${isDress?'dress-up':'room-edit'}">
      <div class="edit-main">
      <div class="frame">${room(r,section==='furniture',activeProp)}</div>
      <div class="toolrow">${btn('undo',icon('undo',18)+'もどす','plain tiny','',undo.length?'':'disabled')}
        ${section==='furniture'&&activeProp?btn('remove',icon('trash',18)+'しまう','plain tiny'):''}
        ${section==='furniture'?btn('rotate','ならべかえ','plain tiny'):''}
        ${btn('home',icon('check',21)+'できた','primary save-look')}</div>
      </div>
      <section class="closet">
        <h1>${isDress?'きせかえ':'もようがえ'}</h1>
        <div class="tabs">${tabs}</div>
        <p class="advice" aria-live="polite">${section==='furniture'?(activeProp?`「${item(activeProp)}」を うごかそう。おきたい ところを おしてもいいよ。`:'すきな 家具を えらんで、指で うごかそう。'):isDress?'すきなものを おして、ためしてみよう。':section==='theme'?'どんな おへやに する？':'すきな かざりを えらんでね。'}</p>
        <div class="inventory">${cards}</div>
      </section>
    </div>`
  }
  function redrawEditor(){
    const current=$('.inventory')?.scrollTop||0,focus=document.activeElement?.dataset?.id;
    show('edit',false);$('.inventory').scrollTop=current;
    if(focus)Array.from(document.querySelectorAll('.item')).find(e=>e.dataset.id===focus)?.focus({preventScroll:true});
  }
  function record(previous){
    if(JSON.stringify(previous)!==JSON.stringify(state.room)){
      undo.push(previous);if(undo.length>40)undo.shift();save()
    }
  }
  function choose(id){
    if(!G.owned(state,id)){
      if(Weekly.has(id))return openSets('weekly',id);
      if(Monthly.has(id))return openSets('monthly',id);
      if(Annual.has(id))return openSets('annual',id);
      if(C.has(id))return openCrown(id);
      if(StarShop.has(id))return openShop(id);
      if(G.prizes.includes(id)||id==='trophy')return openGifts(id);
      const s=byId[G.rewards[id]];
      dialog('プレゼント',`<div class="locked-info"><i>${tile(id)}</i><h3>${item(id)}</h3><p>${s.grade}年生の「${s.title}」を おわると えらべるよ。</p>${btn('read',s.title+'へ'+icon('arrow'),'primary',s.id)}</div>`);return;
    }
    const before=G.copy(state.room);
    if(section==='decoration')state.room.decoration=id!=='none';
    else G.equip(state.room,id,section);
    if(section==='furniture')activeProp=id;
    record(before);redrawEditor();sound('wear')
  }
  function position(id,x,y){
    const w=G.pieces[id][2];
    const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(v*10)/10));
    return [clamp(x,1+w/2,99-w/2),clamp(y,Math.max(71,2*w/Art.ratio(id)+1),99)];
  }
  function arrange(){
    const before=G.copy(state.room),f=state.room.furniture;
    // 主役のいる中央左を避け、左右を入れ替えても小物が見えるように並べる。
    const alt={table:[15,90],piano:[15,90],chair:[91,83],chair2:[91,83],tree:[91,83],
      bear:[73,90],cat:[73,90],bunny:[73,90],lamp:[56,80],pot:[56,80],books:[89,99],globe:[89,99],
      bed:[17,94],desk:[14,92],shell:[16,91],shelf:[89,81],vanity:[13,90],drawers:[70,81],
      easel:[69,88],record:[89,83],catbox:[89,86],fish:[70,83],tent:[15,90],kitchen:[15,92],trophy:[89,98],
      ...Object.fromEntries(StarShop.categories.furniture.map(id=>[id,StarShop.items[id].alternate])),
      ...Object.fromEntries(Weekly.categories.furniture.map(id=>[id,Weekly.items[id].alternate])),
      ...Object.fromEntries(Monthly.categories.furniture.map(id=>[id,Monthly.items[id].alternate])),
      ...Object.fromEntries(C.categories.furniture.map(id=>[id,C.items[id].alternate])),
      ...Object.fromEntries(Annual.categories.furniture.map(id=>[id,Annual.items[id].alternate]))};
    const reverse=!Object.keys(f).every(id=>position(id,...alt[id]).every((v,i)=>v===f[id][i]));
    for(const id in f){
      const [x,y]=reverse?alt[id]:G.pieces[id];
      f[id]=position(id,x,y);
    }
    activeProp='';record(before);redrawEditor()
  }
  function moveStart(e){
    if(screen!=='edit'||section!=='furniture'||e.button!==0||drag||!e.isPrimary)return;
    const node=e.target.closest('[data-prop]'),stage=e.target.closest('.scene');
    if(!stage||(!node&&!activeProp))return;
    const id=node?.dataset.prop||activeProp,bounds=stage.getBoundingClientRect();
    const [x,y]=state.room.furniture[id];
    drag={id,bounds,pointer:e.pointerId,refX:e.clientX,refY:e.clientY,x,y,tap:!node,before:G.copy(state.room),
      node:node||stage.querySelector('[data-prop="'+id+'"]')};
    activeProp=id;stage.setPointerCapture(e.pointerId);drag.node.classList.add('picked','moving');
    e.preventDefault()
  }
  function movePointer(e){
    if(!drag||drag.pointer!==e.pointerId)return;
    const {id,bounds,tap}=drag;
    const x=tap?100*(e.clientX-bounds.left)/bounds.width:drag.x+100*(e.clientX-drag.refX)/bounds.width;
    const y=tap?100*(e.clientY-bounds.top)/bounds.height+G.pieces[id][2]/Art.ratio(id):drag.y+100*(e.clientY-drag.refY)/bounds.height;
    state.room.furniture[id]=position(id,x,y);
    drag.node.style.cssText=Art.style(id,...state.room.furniture[id]);
  }
  function moveEnd(e){
    if(!drag||drag.pointer!==e.pointerId)return;
    if(e.type==='pointercancel')state.room=drag.before;
    else{movePointer(e);record(drag.before)}
    drag=null;redrawEditor();
  }
  main.addEventListener('pointerdown',moveStart);
  main.addEventListener('pointermove',movePointer);
  main.addEventListener('pointerup',moveEnd);
  main.addEventListener('pointercancel',moveEnd);
  function parentPage(tab=parentTab){
    parentTab=tab;
    const tabs=`<div class="tabs">${[['record','学習記録'],['settings','学習の設定'],['data','保存と移行']].map(([key,name])=>btn('parentTab',name,key===tab?'on':'',key)).join('')}</div>`;
    let body='';
    if(tab==='record'){
      const info={...G.giftInfo(state),wallet:StarShop.wallet(state),bought:state.shop.bought.length,goal:item(state.shop.goal)};
      const count=Object.values(state.completed).reduce((n,m)=>n+m,0);
      const stats=Object.values(state.stats);
      const sums=[['お話クリア',count+'回'],['取り組んだ問題',stats.reduce((n,t)=>n+t.count,0)+'問'],['復習候補',stats.filter(t=>t.due).length+'問']];
      const rec=state.log.find(x=>x.status==='solo'&&['help','explain'].includes(x.previous));
      const latest=state.log.find(x=>x.status!=='skip');
      const line=rec?`「${topics[rec.id].skill}」で、前は助けを借りた問題が、今度はひとりで解けました。`:latest?`最近取り組んだ単元は「${topics[latest.id].skill}」です。`:'最初のお話のあと、ここに記録が残ります。';
      const tip=latest?topics[latest.id][latest.review?'review':'base'].hint:'好きな服を選んで、どこがお気に入りか聞いてみてください。';
      body=daily.parent(state)+weekly.parent(state)+monthly.parent(state)+annual.parent(state)+crowns.parent(state)+school.parent(state.study,statusLabels,info)+`<div class="stats">${sums.map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join('')}</div><p>${line}</p><div class="tip"><b>声かけのヒント</b><br>${tip}</div>
        <h3>最近の記録</h3>${state.log.length?state.log.slice(0,20).map(x=>`<div class="history"><small>${x.day.slice(5).replace('-','/')}</small><b class="${sub[topics[x.id].subject]}">${topics[x.id].subject}</b><span>${topics[x.id].skill}${x.review?'（類題）':''}</span><small>${statusLabels[x.status]}</small></div>`).join(''):'<p>まだ記録がありません。</p>'}
        <p class="fine">解き直した問題やヒントを見た問題から、翌日以降の新しいお話に１問ずつ復習を入れます。「まだ習っていない」は正誤の記録から除きます。</p>`;
    }else if(tab==='settings'){
      body=school.settings(state.study)+`<h3>お話での教科ごとの出題範囲</h3><p>通常は選んだお話の学年から出題します。学年を指定すると、その教科だけ差し替えます。</p>
        ${G.subjectNames.map(k=>`<label class="option-line">${k}<select data-track="${k}">${[0,3,4].map(g=>`<option value="${g}" ${(state.tracks[k]||0)===g?'selected':''}>${g?g+'年生':'お話に合わせる'}</option>`).join('')}</select></label>`).join('')}
        <h3>お話で出題する単元</h3><p>まだ習っていない単元はチェックを外してください。変更は新しく始めるお話から反映されます。</p>
        ${[3,4].map(g=>`<details ${state.later.some(x=>topics[x].story.grade===g)?'open':''}><summary>${g}年生の単元</summary>${G.subjectNames.map(k=>`<p><b>${k}</b></p>${Object.values(topics).filter(t=>t.story.grade===g&&t.subject===k).map(t=>`<label class="topic"><input type="checkbox" data-topic="${t.id}" ${state.later.includes(t.id)?'':'checked'}>${t.skill}</label>`).join('')}`).join('')}</details>`).join('')}`;
    }else{
      body=`<h3>記録を持ち運ぶ</h3>
       <p>服・髪型・家具・ごほうび・星・王冠・２つのお店で買った品やほしいもの・毎日・毎週・毎月のミッション・年間ミッション・連続学習・限定品・季節のシール・お話や単元の続き・学習記録は、このブラウザ内に保存します。名前や写真は使いません。手書きの線は保存しません。アプリから学習記録を送信することはありません。</p>
       <p>公開ページとダウンロード版は別々に記録されます。別の端末へ移る前やブラウザのデータを消す前に、記録を書き出してください。</p>
       ${btn('export',icon('save')+'記録を書き出す','primary data-btn')}
       <h3>別の記録を使う</h3><p>書き出した JSON ファイルを選ぶと、今のセーブ ${activeSlot+1} だけに読み込めます。</p>
       <input type="file" accept=".json,application/json" id="take-in"><p role="status" class="import-msg"></p>
       ${location.protocol==='https:'?`<h3>パソコンでオフラインでも遊ぶ</h3>
       <p>アプリ本体を１つのHTMLファイルで保存できます。学習記録は含まれません。続きから遊ぶ場合は、上のボタンで記録も書き出してください。</p>
       <a class="primary data-btn offline-link" href="./わたしのアトリエ.html?v=14" target="_blank" rel="noopener">${icon('save')}オフライン版をダウンロード</a>`:''}`;
    }
    dialog(icon('parent',25)+'おうちの方へ',tabs+body,'parents')
  }
  function downloadRecord(raw,slot){
    const uri=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    const a=document.createElement('a');a.href=uri;a.download='アトリエ-セーブ'+(slot+1)+'-'+G.day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(uri),30000);
  }
  function download(){downloadRecord(JSON.stringify(state),activeSlot)}
  modal.addEventListener('change',async e=>{
    if(activeSlot<0||syncRecord())return;
    const {track,topic,unitSetting}=e.target.dataset;
    if(unitSetting){
      const s=state.study;s.paused=s.paused.filter(id=>id!==unitSetting);
      if(!e.target.checked)s.paused.push(unitSetting);
      save();
    }
    if(track){state.tracks[track]=Number(e.target.value);save()}
    if(topic){
      state.later=state.later.filter(id=>id!==topic);
      if(!e.target.checked){state.later.push(topic);if(state.stats[topic])state.stats[topic].due=''}
      save();
    }
    if(e.target.id==='take-in'&&e.target.files.length){
      const file=e.target.files[0], token=visit, record=lastRecord;
      try{
        if(file.size>1500000)throw Error();
        const replacement=G.restore(await file.text());
        if(token!==visit||record!==lastRecord||syncRecord())return;
        if(confirm('セーブ '+(activeSlot+1)+' の記録だけを、選んだファイルの記録に置き換えますか？')){
          const before=state;state=replacement;
          if(save()){show('home');say('記録を読みこみました')}else if(state===replacement){state=before}
        }
      }catch{if($('.import-msg'))$('.import-msg').textContent='アトリエの記録ファイルを読み込めませんでした。今の記録はそのままです。'}
      e.target.value='';
    }
  });
  // 週・月・年のプレゼントに共通の試着・受け取り。受取可否は各期間の達成記録で判定する。
  function openSets(page,id){
    const {model,view}=setPages[page];
    // 月と年を行き来しても、最初に開いた問題や着替え画面の戻り先を残す。
    if((screen==='monthly'&&page==='annual')||(screen==='annual'&&page==='monthly')){
      setFrom=setFrom.view===page?setFrom.previous:
        {view:screen,y:window.scrollY,previous:setFrom,index:setIndex,choice:setChoice,round:yearRound};
    }else if(screen!==page){
      const origin=['study','practice','studyEnd','learn','daily','edit','crown'].includes(screen)?screen:'home';
      setFrom={view:origin,y:window.scrollY,shelf:$('.inventory')?.scrollTop||0};
    }
    yearRound=page==='annual'&&Number.isInteger(+id)?+id:0;
    setChoice=model.has(id)?id:'';
    setIndex=setChoice?model.items[id].index:view.info(state).featured;
    // 解答後に日付が変わっていた場合も、達成時の月のセットを開く。
    const fromNotice=page==='monthly'&&!setChoice&&id!==undefined&&model.sets[+id];
    const previousMonth=fromNotice&&+id!==setIndex;
    if(previousMonth)setIndex=+id;
    show(page);
    if(setChoice||previousMonth)revealSet();
  }
  function setBack(){
    const from=setFrom;
    if(from.previous){
      setFrom=from.previous;setIndex=from.index;setChoice=from.choice;yearRound=from.round;
    }
    show(from.view);
    if(from.view==='edit')$('.inventory').scrollTop=from.shelf;
    window.scrollTo({top:from.y,behavior:'instant'});
  }
  function revealSet(){
    const shelf=$('.week-shelf');
    if(shelf.getBoundingClientRect().bottom>innerHeight||shelf.getBoundingClientRect().top<0){
      shelf.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function selectSet(index,id='',selector=''){
    const set=setPages[screen]?.model.sets[index];
    if(!set||(id&&!set.ids.includes(id)))return;
    setIndex=index;setChoice=id;
    show(screen,false);revealSet();
    if(selector)$(selector)?.focus({preventScroll:true});
  }
  function setAsk(id){
    const page=setPages[screen];
    if(!page?.model.claim||!id||id!==setChoice||G.owned(state,id)||!page.view.remaining(state,id))return;
    dialog('これを もらう？',page.view.confirm(state,id),page.prefix+'-ask');
  }
  function setApply(id,take){
    const page=setPages[screen];
    if(!page||id!==(setChoice||'set')||syncRecord())return;
    const {look,parts}=page.view.preview(state,setIndex,setChoice);
    if(take){
      if(!modal.open||!modal.classList.contains(page.prefix+'-ask')||!page.model.claim?.(state,id))return;
    }else if(!parts.every(k=>G.owned(state,k)))return;
    const before=state.room;state.room=look;
    if((setFrom.previous||setFrom).view==='edit'){
      if(JSON.stringify(before)!==JSON.stringify(look))record(before);
      else save();
      activeProp=section==='furniture'?parts.find(k=>G.pieces[k])||'':'';
    }else save();
    if(take){
      show(screen,false);
      dialog('もらったよ！',page.view.received(state,id,setBackText()),page.prefix+'-received');
      sound('prize');burst();
    }else{setBack();say('おへやで つかったよ！');sound('wear')}
  }
  function setActions(page){
    const {prefix,view,model}=setPages[page],len=model.sets.length;
    const focus=page==='annual'?'.year-shelf .week-item':'.week-all';
    const shared={
      [page]:id=>openSets(page,id),[prefix+'Back']:setBack,
      [prefix+'Show']:()=>{revealSet();$(focus).focus({preventScroll:true})},
      [prefix+'Try']:id=>selectSet(setIndex,id==='set'?'':id,id==='set'?focus:'.week-item.selected'),
      [prefix+'Use']:id=>setApply(id,false)
    };
    if(page==='annual')return shared;
    return {...shared,
      [prefix+'Move']:step=>selectSet((setIndex+Number(step)+len)%len,'',`[data-do="${prefix}Move"][data-id="${step}"]`),
      [prefix+'Collection']:()=>dialog(page==='monthly'?'季節の １２セット':'限定品の セット',view.collection(state,setIndex),'week-catalog '+prefix+'-library'),
      [prefix+'Select']:index=>selectSet(Number(index),'','.week-all'),
      [prefix+'Ask']:setAsk,[prefix+'Claim']:id=>setApply(id,true)
    };
  }
  function seasonHistory(year){
    dialog('季節のアルバム',monthly.history(state,+year),'season-album');
  }
  function openDaily(){
    dailyFrom=['study','studyEnd'].includes(screen)?screen:'home';
    dailyY=window.scrollY;month=G.day().slice(0,7);pickedDay='';
    show('daily');
  }
  function dailyBack(){
    show(dailyFrom);
    if(dailyFrom!=='home')window.scrollTo({top:dailyY,behavior:'instant'});
  }
  function dailyStart(day){
    if(day!==G.day()){refreshDay();return}
    const study=state.study,focus=Daily.status(state,day).focus;
    if(!Study.list(study,study.grade,focus).length)return catalog(false);
    study.subject=focus;
    const key=Study.key(study,''),r=study.runs[key];
    // 進行中のセットは消さない。あとから休止した単元があれば単元選択に戻す。
    if(r&&r.tasks.some(t=>study.paused.includes(Lessons.bank[t.qid].unitId))){
      save();catalog(false);say('つづきに お休み中の 単元が あるよ');return;
    }
    catalogY=0;searchTerm='';prepared='';mixMode='next';
    if(r)Study.resume(study,key);
    else{
      const oldSize=study.size;
      Study.begin(study,'','next',5);
      study.size=oldSize;
    }
    save();show('practice');
  }
  function refreshDay(){
    const now=new Date(),day=G.day(now);
    if(day!==localDay){
      localDay=day;month=day.slice(0,7);pickedDay='';
      // 入力中の数字、手書きや確認画面はそのままに、日付がある部分だけを更新。
      if(screen==='daily')show('daily',false);
      if(setPages[screen]){
        // 選択中の品は保持。日付変更時には確認中でもいったん閉じて再確認する。
        if(!setChoice)setIndex=setPages[screen].view.info(state).featured;
        show(screen,false);
      }
      if($('.mission-links'))$('.mission-links').outerHTML=missions(screen!=='home');
      if(modal.open&&modal.classList.contains('book')&&$('.book .week-entry'))album();
      if(modal.open&&modal.classList.contains('parents')&&parentTab==='record')parentPage('record');
    }
    clearTimeout(dayTimer);
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    dayTimer=setTimeout(refreshDay,Math.max(50,midnight-now+25));
  }
  function catalog(restore=true){
    if(!restore){searchTerm='';catalogY=0}
    show('study');
    if(restore&&catalogY)window.scrollTo({top:catalogY,behavior:'instant'});
  }
  function prepare(id='',mode='next',replace=false){
    const s=state.study,u=Lessons.byId[id];
    prepared=id;mixMode=mode;
    if(screen==='study'&&!modal.open)catalogY=window.scrollY;
    dialog(u?.name||(mode==='review'?'教科の ふくしゅう':'教科の おまかせ'),school.prepare(s,id,mode,replace),'prep-dialog');
  }
  function startPractice(mode,size,from=''){
    const s=state.study,k=Study.key(s,prepared);
    if(s.runs[k])Study.discard(s,k);
    if(!Study.begin(s,prepared,mode,size,from)){catalog();say('いま とける もんだいは ないよ');return}
    save();show('practice');
  }
  function mix(mode){
    const s=state.study;
    if(s.runs[Study.key(s,'')])return prepare('',mode);
    catalogY=window.scrollY;prepared='';
    startPractice(mode,s.size);
  }
  main.addEventListener('input',e=>{
    if(e.target.id==='unit-search'){searchTerm=e.target.value;school.filter(searchTerm)}
  });
  const actions={
    close:()=>modal.close(),home:()=>show('home'),
    ...setActions('weekly'),...setActions('monthly'),...setActions('annual'),
    yearMonth:i=>openSets('monthly',i),
    yearRound:n=>{
      if(screen!=='annual'||!Annual.status(state).rows[+n-1])return;
      yearRound=+n;show('annual',false);$('.year-round button:not(:disabled)')?.focus({preventScroll:true});
    },
    weekHistory:()=>dialog('週のきろく',weekly.history(state),'week-archive'),
    seasonHistory:()=>seasonHistory(G.day().slice(0,4)),seasonYear:seasonHistory,
    weekSubject:sub=>{if(Daily.subjects.includes(sub)){state.study.subject=sub;save();catalog(false)}},
    daily:openDaily,dailyBack,dailyStart,
    monthMove:n=>{month=daily.shiftMonth(month,+n);pickedDay='';show('daily',false)},
    dayInfo:id=>{pickedDay=id;show('daily',false);$('.calendar-day.is-picked')?.focus({preventScroll:true})},
    study:()=>catalog(false),catalog:()=>catalog(true),
    studyGrade:id=>{state.study.grade=+id;save();catalog(false)},
    subject:id=>{state.study.subject=id;save();catalog(false)},
    unit:id=>prepare(id),mix:()=>mix('next'),mixReview:()=>mix('review'),
    courseChange:()=>prepare(prepared,mixMode,true),
    courseResume:k=>{
      if(screen==='study'&&!modal.open)catalogY=window.scrollY;
      if(Study.resume(state.study,k)){save();show('practice')}
    },
    studyBegin:id=>{const [mode,n]=id.split('-');startPractice(mode,+n)},
    one:qid=>startPractice('from',1,qid),
    morePractice:()=>{prepared=outcome.id;if(outcome.mode==='from')prepare(prepared);else startPractice('next',state.study.size)},
    endReview:()=>{if(Study.retry(state.study,outcome)){save();show('practice')}},
    erasePad:()=>Pencil.clear(),
    openChoices:()=>{task().optionsOpen=true;save();show('practice',false);$('.options').scrollIntoView({block:'nearest'})},
    audio:()=>{state.sound=!state.sound;save();sound();$('.header').outerHTML=top();say(state.sound?'音を 出すよ':'音を 消したよ')},
    book:()=>{bookGrade=story().grade;chapterBook()},grade:id=>{bookGrade=+id;chapterBook()},album,
    start:()=>start(),read:id=>start(id),
    reading:()=>{state.reading=!state.reading;save();show(screen,false)},
    answer:id=>{if(task()?.status)return;task().value=G.question(task()).choices[+id]; submit('check')},
    digit,check:()=>submit('check'),next:advance,
    pack:()=>{const t=task(),n=Math.ceil(Number(G.question(t).art.slice(7))/5);t.packed=(t.packed+1)%(n+1);save();show('learn',false)},
    hint:()=>{const t=task();t.hintOpen=!t.hintOpen;t.hint=true;save();show(screen,false);$('.hint')?.scrollIntoView({block:'nearest'})},
    skip:()=>dialog('まだ ならっていない？',`<p>答えを 見て、つぎに すすめるよ。おうちの方が せっていするまで、この もんだいは お休みだよ。</p><div class="confirm">${btn('close','もどる','plain')+btn('skipOk','答えをみて すすむ','primary')}</div>`),
    skipOk:()=>submit('skip'),explain:()=>submit('explain'),
    preview:id=>{choice=id;show('reward',false);sound('wear')},
    claim:()=>{if(G.claim(state,choice)){save();show('done');sound('prize');burst()}},
    gifts:openGifts,giftBack,tryGift,giftTab:tab=>openGifts(gifts.first(state,tab)),
    claimStudy:()=>applyGift(true),wearGift:()=>applyGift(false),moreGifts:()=>openGifts(),
    editGift:()=>editor(G.kind(giftChoice)),
    crown:openCrown,crownBack,crownWish,crownCheckout,
    crownEarn:()=>crownFrom.view==='annual'?crownBack():openSets('annual'),
    crownWallet:()=>dialog('王冠のきろく',crowns.record(state),'crown-purse'),
    crownOrder:i=>crownSelect(state.crownShop.orders[i],true),
    crownZoom:()=>dialog('３点を 大きく見る',crowns.details(state,crownPick),'crown-detail-dlg'),
    crownRecall:()=>crownSelect(C.wish(state,crownGroup()),false,'.crown-wish'),
    crownShelf:group=>switchCrown(group),crownMode:mode=>switchCrown(crownGroup(),mode),
    crownTheme:i=>crownSelect(C.shelves[crownGroup()].sets[i]?.ids,crownMine,'.crown-theme[aria-pressed="true"]'),
    crownPick:id=>crownSelect(crownPick.map(k=>C.items[k].category===C.items[id]?.category?id:k),crownMine,
      '.crown-good[data-id="'+id+'"]'),
    crownBuy:id=>crownApply(true,id),crownUse:()=>crownApply(false),
    shop:openShop,shopBack,shopTab:category=>openShop(shop.first(state,category)),
    tryProduct:id=>{product=id;redrawShop('.store .item.selected');sound('wear')},
    wish,affordable:filterShop,checkout,buy:id=>takeProduct(id,true),useProduct:()=>takeProduct(product,false),
    wallet:()=>dialog('星のきろく',shop.record(state),'wallet-dlg'),
    editProduct:()=>editor(G.kind(product)),
    earnStars:()=>shopFrom.view==='study'?shopBack():catalog(false),
    dress:id=>editor(id==='hair'?'hair':'dress'),decorate:id=>editor(id==='theme'?'theme':'furniture'),
    section:id=>{section=id;activeProp='';show('edit',false)},
    equip:choose,rotate:arrange,
    undo:()=>{if(!undo.length)return;state.room=undo.pop();activeProp='';save();redrawEditor()},
    remove:()=>{const old=G.copy(state.room);delete state.room.furniture[activeProp];activeProp='';record(old);redrawEditor()},
    openSave,saveManager,backupSlot,askErase,eraseSlot,title:leaveSave,parent:()=>parentPage('record'),parentTab:parentPage,settings:()=>parentPage('settings'),export:download
  };
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-do]');
    if(!b||b.disabled||drag)return;
    if(activeSlot>=0&&b.dataset.do!=='title'&&syncRecord())return;
    if(activeSlot>=0&&!['openSave','equip','preview','audio','answer','check','claim','tryGift','claimStudy','wearGift','tryProduct','buy','useProduct','weekClaim','weekUse','seasonClaim','seasonUse','yearUse','crownBuy','crownUse','crownPick','crownTheme','crownOrder','crownShelf','crownMode','crownRecall'].includes(b.dataset.do))sound();
    actions[b.dataset.do]?.(b.dataset.id);
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
  });
  document.addEventListener('keydown',e=>{
    if(activeSlot<0||modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(syncRecord())return;
    if(e.key==='Escape'&&e.target.id==='unit-search'&&searchTerm)return;
    if(e.key==='Escape'&&['giftPicker','giftDone'].includes(screen))return giftBack();
    if(e.key==='Escape'&&['shop','shopDone'].includes(screen))return shopBack();
    if(e.key==='Escape'&&atCrown())return crownBack();
    if(e.key==='Escape'&&screen==='daily')return dailyBack();
    if(e.key==='Escape'&&setPages[screen])return setBack();
    if(e.key==='Escape'&&screen!=='home'){if(['practice','studyEnd'].includes(screen))catalog();else show('home');return}
    if((screen==='learn'||screen==='practice')&&!task()?.status&&!G.question(task()).choices){
      if(/^[0-9.]$/.test(e.key)){e.preventDefault();digit(e.key)}
      if(e.key==='Backspace'){e.preventDefault();digit('erase')}
      if(e.key==='Enter'&&(!e.target.closest('button')||e.target.matches('.key,.check'))){e.preventDefault();submit('check')}
    }
    const prop=e.target.closest('[data-prop]')?.dataset.prop;
    if(screen==='edit'&&prop&&/^Arrow/.test(e.key)){
      e.preventDefault();
      const old=G.copy(state.room),[x,y]=old.furniture[prop];
      state.room.furniture[prop]=position(prop,x+(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0),y+(e.key==='ArrowUp'?-2:e.key==='ArrowDown'?2:0));
      activeProp=prop;record(old);redrawEditor();$('[data-prop="'+prop+'"]').focus({preventScroll:true})
    }
  });
  // GitHubの単元一覧から、該当する単元の練習方法を開く。
  // URLに入れるのは画面名か教材IDのみ。学習の履歴・設定や解答は共有しない。
  function followLink(){
    if(activeSlot<0){show('title');return}
    const hash=location.hash.slice(1);
    if(Object.hasOwn(setPages,hash)){openSets(hash);return}
    if(hash==='daily'){openDaily();return}
    if(hash==='study'){catalog(false);return}
    if(hash==='crown-room'){openCrown('','decor');return}
    if(hash==='crown'){openCrown();return}
    if(hash==='shop'){openShop();return}
    if(hash==='gifts'){openGifts();return}
    const id=hash.startsWith('unit-')?hash.slice(5):'';
    const u=Lessons.byId[id];
    if(!u){show('home');return}
    state.study.grade=u.grade;state.study.subject=u.subject;
    catalog(false);
    if(state.study.paused.includes(id)){say('この単元は 今 お休み中だよ');return}
    const card=main.querySelector('.unit-card[data-id="'+u.id+'"]');
    card?.scrollIntoView({block:'center'});card?.focus({preventScroll:true});prepare(id);
  }
  window.addEventListener('hashchange',followLink);
  window.addEventListener('pageshow',refreshDay);
  window.addEventListener('focus',refreshDay);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
  followLink();
  refreshDay();
})();
