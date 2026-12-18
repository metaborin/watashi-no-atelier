// 単元のごほうび。プレビュー中の服・家具は持ち物に加えず、部屋のコピーで試す。
'use strict';
function GiftView({btn,icon,room,tile}){
  const G=Game,name=id=>G.equipment[id],per=Study.perGift;
  const labels={dress:'おようふく',hairstyle:'かみがた',furniture:'家具'};
  const categories={...G.studyPrizes,furniture:[...G.studyPrizes.furniture,'trophy']};
  function first(s,tab){
    const pool=tab?categories[tab]:G.prizes;
    return pool.find(id=>!G.owned(s,id)&&id!=='trophy')||(!tab?'trophy':pool[0]);
  }
  const stars=n=>`<span class="star-strip" aria-label="星 ${n}こ / ${per}こ">${Array.from({length:per},(_,i)=>`<i class="${i<n?'lit':''}">${icon('star',24)}</i>`).join('')}</span>`;
  const total=g=>`<span class="all-stars">${icon('star',23)} 合計 ${g.correct.toLocaleString('ja-JP')}こ</span>`;
  function meter(s,run){
    const g=G.giftInfo(s),reached=g.available+g.used===g.total;
    const plus=run?.tasks.filter(t=>['solo','help'].includes(t.status)).length;
    const bonus=run?.tasks.filter(t=>t.firstClear).length;
    const extra=g.earned<=g.total?` ごほうび ＋${bonus}こ`:'';
    const news=run?`<p class="gift-news">${plus?'こんかいの 正解で 星 ＋'+plus+'こ':'つぎは 星を あつめよう'}${bonus?`<span>はじめてクリア！${extra}</span>`:''}</p>`:'';
    const lead=g.complete?'ぜんぶ あつめたよ！':reached?'ぜんぶ えらべるよ！':
      g.available&&!g.progress?'星が たまったよ！':`あと ${per-g.progress}もん 正解で １つ`;
    const action=g.available?`ごほうび ${g.available}こ`:'ごほうびを見る';
    return `${news}<div class="gift-meter ${g.available?'ready':''}">
      <div class="gift-track">${reached?total(g):stars(g.progress||(g.available?per:0))}<span>${lead}</span></div>
      ${btn('gifts',icon('gift',22)+action+icon('right',15),'gift-link')}</div>`;
  }
  function earned(s,t){
    if(!['solo','help'].includes(t.status))return '';
    const g=G.giftInfo(s),ready=(t.milestone||t.firstClear)&&g.available;
    const target=StarShop.items[s.shop.goal];
    const extra=Daily.notice(t)?.stars||0;
    const balance=target&&StarShop.wallet(s).balance;
    const reached=target&&balance>=target.price&&balance-extra-Number(!!t.qid)<target.price;
    const link=reached?btn('shop',icon('heart',17)+target.name+'が 買えるよ！','plain tiny ready-goal'):'';
    if(!t.qid)return link?`<div class="star-gain">${link}</div>`:'';
    return `<div class="star-gain">${icon('star',22)} 星 ＋１こ
      ${t.firstClear?'<span>はじめての 単元クリア！</span>':''}
      ${ready?btn('gifts',icon('gift',18)+'ごほうびをえらぶ','plain tiny'):g.complete?total(g):''}
      ${link}</div>`;
  }
  const caption=hidden=>hidden.length?`<p class="away-note">${hidden.map(name).join('、')}は しまうよ。「もようがえ」で また 出せるよ。</p>`:'';
  function picker(s,id){
    const g=G.giftInfo(s),tab=G.kind(id),owned=G.owned(s,id),special=id==='trophy';
    const preview=G.copy(s.room),hidden=G.previewGift(preview,id);
    const lead=g.complete?'ぜんぶ あつめたよ！':g.available?`あと ${g.available}こ えらべるよ`:`あと ${per-g.progress}もん 正解で １つ`;
    const tabs=Object.entries(labels).map(([k,label])=>btn('giftTab',label,tab===k?'on':'',k,`aria-pressed="${tab===k}"`)).join('');
    const cards=categories[tab].map(k=>{
      const has=G.owned(s,k),selected=k===id;
      const mark=has?icon('check',16):k==='trophy'?icon('lock',16):'';
      return btn('tryGift',`<i>${tile(k)}</i><b>${name(k)}</b>${mark}`,'item '+(selected?'selected ':'')+(has?'collected':''),k,
        `aria-pressed="${selected}" aria-label="${name(k)}${has?'・もっているよ':k==='trophy'?'・ぜんぶ あつめると もらえるよ':''}"`);
    }).join('');
    const take=owned?btn('wearGift','これを つかう'+icon('check',20),'primary'):
      special?'<span class="special-tip">ぜんぶ あつめると もらえるよ</span>':
      g.available?btn('claimStudy','これを もらう'+icon('gift',22),'primary'):
      btn('study','れんしゅうへ'+icon('arrow',20),'primary');
    return `<section class="gift-picker">
      <div class="gift-title"><h1>${icon('gift',29)}単元のごほうび</h1>
        <div class="gift-balance">${total(g)}<b>${lead}</b></div>
      </div>
      <div class="editor ${tab==='furniture'?'room-edit':'dress-up'}">
        <div class="edit-main"><div class="frame">${room(preview)}</div>
          <div class="try-bar" aria-live="polite"><div><small>${owned?'もっているよ':'おためし中'}</small><b>${name(id)}</b></div>${take}</div>
          ${caption(hidden)}
        </div>
        <section class="closet">
          <div class="shelf-head"><b>すきなものを おしてね</b><span>${g.used} / ${g.total} こ</span></div>
          <div class="tabs" role="group" aria-label="ごほうびのしゅるい">${tabs}</div>
          <div class="inventory">${cards}</div>
        </section>
      </div>
      <p class="gift-rule">${icon('star',20)}${g.complete?'１もん 正解するたびに、トロフィーの 星の数が ふえるよ！':`１もん 正解で 星１こ。星${per}こで ごほうび１つ。<wbr>はじめての 単元クリアで、もう１つ！`}</p>
      ${g.complete?btn('shop',icon('star',18)+'星のお店へ'+icon('right',16),'shop-link after-gifts'):''}
    </section>`;
  }
  function received(s,id,back){
    const g=G.giftInfo(s),furniture=G.kind(id)==='furniture';
    return `<section class="done gift-done"><h1>${name(id)}を もらったよ！</h1>
      <div class="frame">${room(s.room)}</div>
      ${g.complete?`<p class="trophy-unlocked"><i>${tile('trophy')}</i>ぜんぶ あつめたね！ 星のトロフィーも もらえたよ。${btn('gifts','かざる','plain','trophy')}</p>`:
        `<p class="gift-stored">${furniture?'「もようがえ」で すきな ところに おけるよ。':'「きせかえ」で いつでも えらべるよ。'}</p>`}
      <div class="done-bar">
      ${g.available?btn('moreGifts',icon('gift')+`あと ${g.available}こ えらぶ`,'primary next'):''}
      ${g.complete?btn('shop',icon('star',19)+'星のお店へ','shop-link next'):''}
      ${btn('giftBack',icon('back',18)+back,(g.available?'plain':'primary')+' next')}
      ${btn('editGift',furniture?'もようがえ':'きせかえ','plain next')}
      </div></section>`;
  }
  return {first,meter,earned,picker,received};
}
