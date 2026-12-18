// 王冠のお店。２つの売り場で３点ずつ自由に組み合わせて、部屋のコピーで試す。
'use strict';
function CrownShopView({btn,icon,room,tile}){
  const C=CrownShop,{crown}=Art;
  const price='王冠１こで ３点';
  const headings={
    style:{title:'きせかえセット',summary:'服・かみがた・家具',badge:'sonata'},
    decor:{title:'おへやセット',summary:'はいけい・マット・かみかざり',badge:'coralhall'}
  };
  const labels={dress:'おようふく',hairstyle:'かみがた',furniture:'家具',theme:'はいけい',mat:'マット',hair:'かみかざり'};
  const titles=['海のお城','音楽会','いちご','こりゅう'];
  const amount=n=>`<span class="crown-coin">${crown}${n}</span>`;
  const names=ids=>ids.map(k=>C.items[k].name).join('・');
  // 狭い棚でも「いちご／エプロン」のように意味の切れ目で改行する。
  const tag=id=>C.items[id].name.replace(/^(真珠の|音楽会|いちご|金の|なみの|星の|木の葉の|お城の|星空の|こりゅう|貝がら|音符の|木の上の|りゅう|つばさの)/,'$1<wbr>');
  function door(s){
    const w=C.wallet(s);
    return btn('crown',crown+'<b>王冠のお店</b><span>'+w.balance+'</span>','crown-door'+(w.balance&&!w.full?' ready':''),'',
      `aria-label="王冠のお店　使える王冠 ${w.balance}こ"`);
  }
  function link(s){
    const w=C.wallet(s),hint=w.full?'ぜんぶ そろった！':C.groups.some(k=>C.wish(s,k).length)?'ほしいセットを 見る':C.full(s,'style')?'おへやセットを 見る':price;
    return btn('crown',`${crown}<span><b>王冠のお店</b><small>${hint}</small></span><strong>つかえる ${w.balance}こ</strong>${icon('right',16)}`,
      'crown-link'+(w.balance&&!w.full?' ready':''));
  }
  function preview(s,choice){
    const look=Game.copy(s.room),hidden=choice.flatMap(id=>Game.previewGift(look,id));
    return {look,hidden};
  }
  const note=hidden=>hidden.length?`<p class="crown-away">${hidden.map(k=>Game.equipment[k]).join('、')}は しまうよ。あとで また出せるよ。</p>`:'';
  function row(ids){
    return `<div class="crown-basket">${ids.map(id=>`<span><i>${tile(id)}</i><b>${tag(id)}</b></span>`).join('')}</div>`;
  }
  function shelves(s,active){
    const tabs=C.groups.map(group=>{
      const shelf=C.shelves[group],n=C.count(s,group),total=shelf.ids.length;
      const {title,badge,summary}=headings[group];
      const heart=C.wish(s,group).length?icon('heart',15):'';
      const mark=n===total?icon('check',16):heart;
      return btn('crownShelf',`<i>${tile(badge)}</i><span><strong>${title.replace(/セット$/,'')}<span class="dept-suffix">セット</span></strong><small>${summary}</small></span>
        <b class="${heart?'saved':''}">${mark}${n} / ${total}</b>`,'crown-dept '+group,group,
        `aria-pressed="${group===active}" aria-label="${title}　${summary}。${total}点のうち${n}点もってる${heart?'。ほしいものあり':''}"`);
    }).join('');
    return `<div class="crown-depts" role="group" aria-label="売り場をえらぶ">${tabs}</div>`;
  }
  const readings={真珠:'しんじゅ',宮殿:'きゅうでん',音符:'おんぷ'};
  // お部屋で家具が重なる部分も、品物だけを大きくして確認できる。
  function details(s,choice){
    const {look}=preview(s,choice),[bg,rug,pin]=choice;
    const name=id=>s.reading?C.items[id].name.replace(/真珠|宮殿|音符/g,
      word=>`<ruby>${word}<rt>${readings[word]}</rt></ruby>`):C.items[id].name;
    return `<div class="crown-details">
      <figure>${tile(bg)}<figcaption>${name(bg)}</figcaption></figure>
      <figure>${tile(rug)}<figcaption>${name(rug)}</figcaption></figure>
      <figure><div class="crown-pin-detail"><div class="crown-portrait">${Art.doll(look)}</div>${tile(pin)}</div>
        <figcaption>${name(pin)}</figcaption></figure>
      ${btn('close','お店に もどる','plain')}
    </div>`;
  }
  function stock(s,choice,mine,group){
    const shelf=C.shelves[group],count=C.count(s,group);
    const mode=(isMine,title,n)=>btn('crownMode',`${title}<b>${n}</b>`,isMine===mine?'on':'',isMine?'mine':'new',
      `aria-pressed="${isMine===mine}" ${n?'':'disabled'}`);
    const theme=shelf.sets.map((set,i)=>{
      const selected=C.same(set.ids,choice),ok=C.matches(s,set.ids,mine);
      return btn('crownTheme',titles[i]+icon('down',13),'crown-theme ct-'+i,i,
        `aria-pressed="${selected}" aria-label="${set.title}の３点をえらぶ" ${ok?'':'disabled'}`);
    }).join('');
    const rows=shelf.kinds.map((kind,j)=>{
      const cards=shelf.categories[kind].map(id=>{
        const it=C.items[id],owned=C.owned(s,id),ok=owned===mine,selected=choice[j]===id;
        const status=ok?(selected?'えらんだよ':'えらべるよ'):owned?'もってる':'お店の品';
        const badge=selected?icon('check',17):!ok?`<small>${status}</small>`:'';
        return btn('crownPick',`<i>${tile(id)}</i><b>${tag(id)}</b>${badge}`,
          'crown-good ct-'+it.index+(selected?' chosen':''),id,
          `aria-label="${it.name}・${status}" aria-pressed="${selected}" ${ok?'':'disabled'}`);
      }).join('');
      return `<section class="crown-row"><h3>${labels[kind]}</h3><div class="crown-grid">${cards}</div></section>`;
    }).join('');
    return `<section class="crown-stock" aria-label="王冠のお店の品物">
      <div class="crown-awning" aria-hidden="true"></div>
      <div class="crown-modes" role="group" aria-label="品物の切りかえ">
        ${mode(false,'お店の品',shelf.ids.length-count)}${mode(true,'もってる品',count)}
      </div>
      <div class="crown-grid themes" role="group" aria-label="テーマで３点まとめて選ぶ">${theme}</div>
      ${rows}
    </section>`;
  }
  function catalog(s,choice,mine){
    const group=C.groupOf(choice[0]),decor=group==='decor';
    const w=C.wallet(s),wish=C.wish(s,group),chosen=C.same(choice,wish);
    const {look,hidden}=preview(s,choice),preset=C.shelves[group].sets.find(set=>C.same(choice,set.ids));
    const act=mine?btn('crownUse',icon('check',18)+'セットで つかう','primary'):
      w.balance?btn('crownCheckout',amount(1)+'で 買う'+icon('right',16),'primary buy','','aria-label="王冠１こで買う。確認画面へ"'):
      btn('crownEarn','王冠を あつめる'+icon('right',17),'primary');
    const goal=btn('crownWish',icon('heart',18)+(chosen?'ほしいもの':'ほしい！'),'crown-wish'+(chosen?' on':''),'',
      `aria-pressed="${chosen}" aria-label="この３点をほしいもの${chosen?'からはずす':'にする'}"`);
    const need=Annual.status(s).current;
    const left=need.complete?Annual.goal:Annual.goal-need.count;
    const hint=mine?'もっている ３点は 何度でも つかえるよ。':w.balance?'気に入ったら 王冠１こで 買えるよ。':
      `あと ${left}しゅるいの シールで 王冠１こ！`;
    return `<section class="crown-store">
      <div class="crown-top">
        <h1>${crown}<span><ruby>王冠<rt>おうかん</rt></ruby>のお店</span></h1>
        ${btn('crownWallet','<span>つかえる王冠</span>'+amount(w.balance)+icon('info',17),'crown-wallet','',`aria-label="使える王冠 ${w.balance}個。王冠のきろくを見る"`)}
      </div>
      ${shelves(s,group)}
      <div class="crown-panels">
        <section class="crown-fitting" aria-label="おためし">
          <div class="crown-name"><h2>${preset?preset.title:'わたしのセット'}</h2>
            <b>${mine?'もってる品':price}</b></div>
          <div class="frame">${room(look)}
            ${decor?btn('crownZoom',icon('zoom',17)+'大きく見る','crown-zoom','','aria-label="はいけい、マット、かみかざりを大きく見る"'):''}</div>
          <div class="crown-selection" role="status">${choice.map(id=>`<span>${C.items[id].name}</span>`).join('')}</div>
          <p class="crown-hint">${hint}</p>
          <div class="crown-buttons">${mine?'':goal}${act}</div>
          ${note(hidden)}
          ${!mine&&wish.length&&!chosen?btn('crownRecall',icon('heart',16)+'ほしいセットに もどす','plain tiny crown-recall'):''}
        </section>
        ${stock(s,choice,mine,group)}
      </div>
      <p class="crown-instructions">${headings[group].summary}を １つずつ。<wbr>ちがうテーマを まぜても OK！<br>
        年間ミッション １周で 王冠１こ。<wbr>星や シールは へらないよ！</p>
    </section>`;
  }
  function confirm(s,choice){
    const {balance}=C.wallet(s),{hidden}=preview(s,choice);
    return `<div class="crown-confirm">
      ${row(choice)}
      <div class="checkout-sum"><span>つかえる${amount(balance)}</span>−<span>ねだん${amount(1)}</span>＝<span>のこり${amount(balance-1)}</span></div>
      <p>${C.groupOf(choice[0])==='decor'?'はいけいと マットを かえて、かみかざりを つけるよ。<br>家具は うごかないよ。':'買うと きがえて、家具を おくよ。'}</p>${note(hidden)}
      <div class="confirm">${btn('close','やめる','plain')}${btn('crownBuy','王冠１こで 買う','primary buy',choice.join('-'))}</div>
    </div>`;
  }
  function record(s){
    const w=C.wallet(s),orders=s.crownShop.orders;
    return `<div class="crown-record">
      <div class="checkout-sum"><span>あつめた${amount(w.earned)}</span>−<span>つかった${amount(w.spent)}</span>＝<span>つかえる${amount(w.balance)}</span></div>
      <p>季節のシールを 12しゅるい あつめるたびに、王冠１こ。<wbr>最初の１こから つかえるよ！</p>
      ${btn('crownEarn',crown+'年間ミッションへ'+icon('right',16),'plain tiny crown-earn')}
      <h3>買ったセット　${orders.length} / ${C.sets.length}</h3>
      ${orders.length?'<p>セットを おすと また ためせるよ。</p>':'<p>買ったら ここに のこるよ。</p>'}
      ${orders.map((order,i)=>btn('crownOrder',row(order)+icon('right',17),'crown-order',i,`aria-label="${names(order)}をもう一度試す"`)).reverse().join('')}
      ${btn('close','お店に もどる','plain')}
    </div>`;
  }
  function done(s,choice,back){
    const w=C.wallet(s),group=C.groupOf(choice[0]),complete=C.full(s,group);
    const more=complete&&!w.full?headings[C.preferred(s)].title+'へ':'お店へ';
    const message=w.full?C.ids.length+'点 ぜんぶ そろったよ！':complete?headings[group].title+'が そろったよ！':'王冠１こを つかったよ。';
    return `<section class="done market-done crown-done">
      <h1>${crown}３点を 買ったよ！</h1><div class="frame">${room(s.room)}</div>
      <div class="crown-selection">${choice.map(id=>`<span>${C.items[id].name}</span>`).join('')}</div>
      <p class="receipt">${message}　のこり ${amount(w.balance)}</p>
      <div class="done-bar">${btn('crownBack',icon('back',17)+back,'primary next')+btn('crown',more,'plain next')}
        ${btn('dress',group==='decor'?'かみかざり':'きせかえ','plain next',group==='decor'?'hair':'')}${btn('decorate','もようがえ','plain next',group==='decor'?'theme':'')}</div></section>`;
  }
  function parent(s){
    const w=C.wallet(s),{orders}=s.crownShop;
    return `<h3>王冠のお店</h3>
      <div class="stats"><div><b>${w.earned}個</b>獲得</div><div><b>${w.spent}個</b>使用</div><div><b>${w.balance}個</b>残り</div></div>
      <p>王冠１個で、きせかえセット（服・髪型・家具）か、おへやセット（背景・マット・髪飾り）を選べます。星と季節のシールは減りません。</p>
      ${C.groups.map(k=>C.wish(s,k).length?`<p>ほしいもの（${headings[k].title}）　${names(C.wish(s,k))}</p>`:'').join('')}
      ${orders.map((order,i)=>`<p>購入${i+1}　${names(order)}</p>`).join('')}`;
  }
  return {door,link,preview,catalog,details,confirm,record,done,parent};
}
