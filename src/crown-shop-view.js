// 王冠のお店。服、髪型、家具を自由に組み合わせて、部屋のコピーで試す。
'use strict';
function CrownShopView({btn,icon,room,tile}){
  const C=CrownShop,{crown}=Art;
  const price='王冠１こで ３点';
  const labels=['おようふく','かみがた','家具'];
  const titles=['海のお城','音楽会','いちご','こりゅう'];
  const amount=n=>`<span class="crown-coin">${crown}${n}</span>`;
  const names=ids=>ids.map(k=>C.items[k].name).join('・');
  // 狭い棚でも「いちご／エプロン」のように意味の切れ目で改行する。
  const tag=id=>C.items[id].name.replace(/^(真珠の|音楽会|いちご|金の|なみの|星の|木の葉の|お城の|星空の|こりゅう)/,'$1<wbr>');
  function door(s){
    const w=C.wallet(s);
    return btn('crown',crown+'<b>王冠のお店</b><span>'+w.balance+'</span>','crown-door'+(w.balance&&!w.full?' ready':''),'',
      `aria-label="王冠のお店　使える王冠 ${w.balance}こ"`);
  }
  function link(s){
    const w=C.wallet(s),hint=w.full?'ぜんぶ そろった！':s.crownShop.wish.length?'ほしいセットを 見る':price;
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
  function stock(s,choice,mine){
    const count=s.crownShop.orders.length*3;
    const mode=(isMine,title,n)=>btn('crownMode',`${title}<b>${n}</b>`,isMine===mine?'on':'',isMine?'mine':'new',
      `aria-pressed="${isMine===mine}" ${n?'':'disabled'}`);
    const theme=C.sets.map((set,i)=>{
      const selected=C.same(set.ids,choice),ok=C.matches(s,set.ids,mine);
      return btn('crownTheme',titles[i]+icon('down',13),'crown-theme ct-'+i,i,
        `aria-pressed="${selected}" aria-label="${set.title}の３点をえらぶ" ${ok?'':'disabled'}`);
    }).join('');
    const rows=C.kinds.map((kind,j)=>{
      const cards=C.categories[kind].map(id=>{
        const it=C.items[id],owned=C.owned(s,id),ok=owned===mine,selected=choice[j]===id;
        const status=ok?(selected?'えらんだよ':'えらべるよ'):owned?'もってる':'お店の品';
        const badge=selected?icon('check',17):!ok?`<small>${status}</small>`:'';
        return btn('crownPick',`<i>${tile(id)}</i><b>${tag(id)}</b>${badge}`,
          'crown-good ct-'+it.index+(selected?' chosen':''),id,
          `aria-label="${it.name}・${status}" aria-pressed="${selected}" ${ok?'':'disabled'}`);
      }).join('');
      return `<section class="crown-row"><h3>${labels[j]}</h3><div class="crown-grid">${cards}</div></section>`;
    }).join('');
    return `<section class="crown-stock" aria-label="王冠のお店の品物">
      <div class="crown-awning" aria-hidden="true"></div>
      <div class="crown-modes" role="group" aria-label="品物の切りかえ">
        ${mode(false,'お店の品',C.ids.length-count)}${mode(true,'もってる品',count)}
      </div>
      <div class="crown-grid themes" role="group" aria-label="テーマで３点まとめて選ぶ">${theme}</div>
      ${rows}
    </section>`;
  }
  function catalog(s,choice,mine){
    const w=C.wallet(s),wish=s.crownShop.wish,chosen=C.same(choice,wish);
    const {look,hidden}=preview(s,choice),preset=C.sets.find(set=>C.same(choice,set.ids));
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
      <div class="crown-panels">
        <section class="crown-fitting" aria-label="おためし">
          <div class="crown-name"><h2>${preset?preset.title:'わたしのセット'}</h2>
            <b>${mine?'もってる品':price}</b></div>
          <div class="frame">${room(look)}</div>
          <div class="crown-selection" role="status">${choice.map(id=>`<span>${C.items[id].name}</span>`).join('')}</div>
          <p class="crown-hint">${hint}</p>
          <div class="crown-buttons">${mine?'':goal}${act}</div>
          ${note(hidden)}
          ${!mine&&wish.length&&!chosen?btn('crownRecall',icon('heart',16)+'ほしいセットに もどす','plain tiny crown-recall'):''}
        </section>
        ${stock(s,choice,mine)}
      </div>
      <p class="crown-instructions">服・かみがた・家具を １つずつ。<wbr>ちがうテーマを まぜても OK！<br>
        年間ミッション １周で 王冠１こ。<wbr>星や シールは へらないよ！</p>
    </section>`;
  }
  function confirm(s,choice){
    const {balance}=C.wallet(s),{hidden}=preview(s,choice);
    return `<div class="crown-confirm">
      ${row(choice)}
      <div class="checkout-sum"><span>つかえる${amount(balance)}</span>−<span>ねだん${amount(1)}</span>＝<span>のこり${amount(balance-1)}</span></div>
      <p>買うと きがえて、家具を おくよ。</p>${note(hidden)}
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
    const w=C.wallet(s);
    return `<section class="done market-done crown-done">
      <h1>${crown}３点を 買ったよ！</h1><div class="frame">${room(s.room)}</div>
      <div class="crown-selection">${choice.map(id=>`<span>${C.items[id].name}</span>`).join('')}</div>
      <p class="receipt">${w.full?'ぜんぶ そろったよ！':'王冠１こを つかったよ。'}　のこり ${amount(w.balance)}</p>
      <div class="done-bar">${btn('crownBack',icon('back',17)+back,'primary next')+btn('crown','お店へ','plain next')}
        ${btn('dress','きせかえ','plain next')}${btn('decorate','もようがえ','plain next')}</div></section>`;
  }
  function parent(s){
    const w=C.wallet(s),{orders,wish}=s.crownShop;
    return `<h3>王冠のお店</h3>
      <div class="stats"><div><b>${w.earned}個</b>獲得</div><div><b>${w.spent}個</b>使用</div><div><b>${w.balance}個</b>残り</div></div>
      <p>王冠１個で服・髪型・家具を各１点ずつ選べます。星と季節のシールは減りません。</p>
      ${wish.length?`<p>ほしいもの　${names(wish)}</p>`:''}
      ${orders.map((order,i)=>`<p>購入${i+1}　${names(order)}</p>`).join('')}`;
  }
  return {door,link,preview,catalog,confirm,record,done,parent};
}
