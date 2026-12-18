// 週・月・年のプレゼントのプレビューでは部屋のコピーだけを変更する。
'use strict';
// ホームと単元一覧で同じ進み具合を表示。幅の狭い画面では短いヒントを使う。
function missionEntry(btn,icon,{action,label,art,done,total=3,hint,shortHint=hint,style='',compact}){
  const period={daily:'day',weekly:'week',monthly:'month',annual:'year'}[action];
  const word=action==='annual'?'ミッション':'のミッション';
  const cls=action==='daily'&&compact?'daily-progress':(action==='daily'?'daily':period)+'-entry';
  return btn(action,`${art}<span class="mission-copy ${period}-summary">
      <strong><span>${label}<span class="mission-word">${word}</span></span><em>${done}/${total}</em></strong>
      <small class="mission-hint">${hint}</small><small class="mission-short">${shortHint}</small>
    </span>${icon('right',17)}`,
    `mission-entry ${cls} ${style}${compact?' is-short':''}`,'',
    `aria-label="${label}${word}　${done}/${total}　${hint}"`);
}
function SetView({btn,icon,room,tile},catalog,prefix){
  const G=Game,{sets}=catalog;
  const button=(act,...args)=>btn(prefix+act,...args);
  function preview(s,index,id){
    const look=G.copy(s.room),parts=id?[id]:sets[index].ids;
    const hidden=parts.flatMap(part=>G.previewGift(look,part));
    return {look,hidden,parts};
  }
  const caption=hidden=>hidden.length?`<p class="week-hidden">${hidden.map(i=>G.equipment[i]).join('、')}は しまうよ。あとで また出せるよ。</p>`:'';
  function shelf(s,index,id,{available,claimed,title,art,label,subtitle,name,guide,links='',extra='',heading=''}){
    const set=sets[index],{look,hidden,parts}=preview(s,index,id);
    const owned=parts.every(k=>G.owned(s,k));
    const action=owned?button('Use',icon('check',20)+(id?'これを つかう':'セットで つかう'),'primary',id||'set'):
      id&&available?button('Ask',icon('gift',21)+'これを もらう','primary week-take',id):'';
    const cards=set.ids.map((k,i)=>{
      const mine=G.owned(s,k),active=k===id;
      return button('Try',`<i>${tile(k)}</i><b>${G.equipment[k]}</b><small>${mine?icon('check',15)+'もってる':['服','かみがた','家具'][i]}</small>`,
        'week-item'+(active?' selected':'')+(mine?' mine':''),k,`aria-pressed="${active}"`);
    }).join('');
    const help=id?guide:available?'すきなものを １つ えらんでね。':'気になる ものを おして ためそう！';
    const head=heading||`<div class="week-section-head"><h2>${art}${title}</h2>
        ${button('Collection',`ぜんぶ ${claimed}/${catalog.ids.length}`+icon('down',15),'week-all','',`aria-label="${sets.length}セットの一覧。${claimed} / ${catalog.ids.length}点"`)}</div>
      <div class="week-switch">
        ${button('Move',icon('back',21),'month-arrow','-1','aria-label="前のセット"')}
        <div aria-live="polite"><small>${subtitle}</small><h3>${name||set.title}</h3></div>
        ${button('Move',icon('right',21),'month-arrow','1','aria-label="次のセット"')}</div>`;
    return `<section class="week-shelf week-panel ${extra}" aria-label="${label}">
      ${head}
      <div class="week-scene">${room(look)}
        <span>${id?'おためし':'３点セット'}</span></div>
      <div class="week-items">${cards}</div>
      <div class="week-action">${id?button('Try','セットで見る','plain tiny','set'):''}${action||`<p>${help}</p>`}</div>
      ${(action||id)?caption(hidden):''}${links}
    </section>`;
  }
  function collection(s,index,count,describe){
    return `<div class="week-library"><p>${count} / ${catalog.ids.length}こ あつめたよ。すきな セットを おしてね。</p>
      <div class="week-grid">${sets.map((set,i)=>{
        const [dress,hairstyle,prop]=set.ids,got=set.ids.filter(k=>G.owned(s,k)).length;
        const sample=Art.doll({dress,hairstyle,hair:'none'});
        const {title,tag,cls=''}=describe(set,i);
        return button('Select',`<span class="set-mini"><i>${sample}</i><i>${tile(prop)}</i></span>
          <b>${title}</b><small>${got===3?icon('check',15)+'そろった！':got+' / 3'}${tag?'　'+tag:''}</small>`,
          'set-choice '+cls+(i===index?' selected':'')+(got===3?' collected':''),i,`aria-pressed="${i===index}"`);
      }).join('')}</div></div>`;
  }
  function confirm(s,id,available,when=''){
    const {hidden}=preview(s,catalog.items[id].index,id);
    return `<div class="week-confirm"><i>${tile(id)}</i><h3>${G.equipment[id]}</h3>
      <p>${when}もらえる数　<b>${available}こ → ${available-1}こ</b></p>
      <p>星は へらないよ。</p>${caption(hidden)}
      <div class="confirm">${btn('close','もどる','plain')+button('Claim',icon('gift',21)+'もらう！','primary',id)}</div></div>`;
  }
  function received(s,id,back,message,forward){
    return `<div class="week-confirm"><div class="week-scene">${room(s.room)}</div>
      <h3>${G.equipment[id]}</h3><p>${message}</p>
      <div class="confirm">${button('Back',back,'plain')+btn('close',forward,'primary')}</div></div>`;
  }
  return {preview,shelf,collection,confirm,received};
}
