// 商品の表示とプレビュー。購入が確定するまで持ち物と部屋には手を加えない。
function ShopView({btn,icon,room,tile}){
  const {ids,items,categories,wallet}=StarShop;
  const labels={dress:'おようふく',hairstyle:'かみがた',furniture:'家具'};
  const format=n=>n.toLocaleString('ja-JP');
  const star=(n,size=20)=>`<span class="coin">${icon('star',size)}${format(n)}</span>`;
  const sign=`<svg viewBox="0 0 64 60" class="shop-sign" aria-hidden="true" stroke="#824652" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <rect x="8" y="19" width="48" height="37" rx="4" fill="#ffebcf"/>
    <rect x="14" y="31" width="14" height="24" rx="2" fill="#86d1c2"/><path d="M24 43h.3M6 56h52"/>
    <rect x="34" y="31" width="16" height="16" rx="3" fill="#bce9ef"/><path d="m39 38 3-3m-2 8 6-6" stroke="#fff"/>
    <path d="M11 7h42l7 13q0 12-11 5-6 7-11 .5-6 7-12 0-5 6.5-11-.5-11 7-11-5Z" fill="#f3939b"/>
    <path fill="#fff9df" d="M21 7h7l-2 18q-6 6-11 0l1-6Zm15 0h7l5 12 1 6q-5 6-11 0Z"/>
    <path d="M5 20h54" stroke-width="1.5" stroke-opacity=".55"/>
    <path d="m32 1 3.7 7 7.5 1-5.7 5.6 1.5 7.7-7-3.8-7 3.8 1.5-7.7L21 9l7.5-1Z" fill="#ffdb64" stroke="#ac5c23"/>
  </svg>`;
  const balance=s=>wallet(s).balance;
  const sorted=category=>[...categories[category]].sort((a,b)=>items[a].price-items[b].price);
  const available=(s,category,amount)=>sorted(category).filter(k=>!Game.owned(s,k)&&items[k].price<=amount);
  function first(s,category){
    if(!category&&s.shop.goal)return s.shop.goal;
    const types=category?[category]:Object.keys(categories);
    const amount=balance(s),order=types.flatMap(sorted);
    return order.find(k=>!Game.owned(s,k)&&items[k].price<=amount)||order.find(k=>!Game.owned(s,k))||order[0];
  }
  function door(s){
    const amount=balance(s),goal=items[s.shop.goal];
    return btn('shop',sign+'<b>星のお店</b>'+star(amount,18),'shop-door'+(goal&&amount>=goal.price?' reached':''),'',`aria-label="星のお店　使える星 ${amount}こ"`);
  }
  function link(s){
    const amount=balance(s),goal=items[s.shop.goal];
    if(!goal)return btn('shop',sign+'星のお店<span class="usable">使える星</span>'+star(amount,18)+icon('right',15),'shop-link');
    const left=goal.price-amount;
    return btn('shop',`<i>${tile(goal.id)}</i><span><b>${goal.name}</b><small>${left>0?`あと 星${left}こで 買えるよ`:'星が たまったよ！'}</small>
      <span class="goal-line"><span style="width:${Math.min(100,amount/goal.price*100)}%"></span></span></span>
      <span class="goal-price">${left>0?star(amount,17)+' / '+goal.price:star(goal.price,17)+'で 買う'}<small>星のお店へ</small></span>${icon('right',16)}`,'shop-link with-goal'+(left<=0?' reached':''));
  }
  const hiddenNote=hidden=>hidden.length?`<p class="away-note">${hidden.map(k=>Game.equipment[k]).join('、')}は しまうよ。「もようがえ」で また 出せるよ。</p>`:'';
  function catalog(s,choice,only){
    const product=items[choice],{category,name,price}=product;
    const amount=balance(s),owned=Game.owned(s,choice),goal=s.shop.goal===choice;
    const afford=available(s,category,amount);
    const group=only?afford:sorted(category);
    const preview=Game.copy(s.room),hidden=Game.previewGift(preview,choice);
    const tabs=Object.entries(labels).map(([k,v])=>btn('shopTab',v,category===k?'on':'',k,`aria-pressed="${k===category}"`)).join('');
    const cards=group.map(id=>{
      const item=items[id],has=Game.owned(s,id),wanted=s.shop.goal===id;
      const cls='item goods'+(has?' collected':'')+(choice===id?' selected':'')+(wanted?' wanted':'');
      const title=has?'もっているよ':`星${item.price}こ${wanted?'・ほしいもの':''}`;
      return btn('tryProduct',`<i>${tile(id)}</i><b>${item.name}</b>${has?'<small class="in-bag">もっているよ</small>':star(item.price,16)}
        ${has?icon('check',17):wanted?icon('heart',17):''}`,cls,id,`aria-pressed="${choice===id}" aria-label="${item.name}　${title}"`);
    }).join('');
    const wish=btn('wish',icon('heart',19)+(goal?'ほしいもの':'ほしい！'),'wish'+(goal?' chosen':''),choice,`aria-pressed="${goal}" aria-label="${name}を ほしいもの${goal?'からはずす':'にする'}"`);
    const action=owned?btn('useProduct',icon('check',20)+'これを つかう','primary'):
      price<=amount?btn('checkout','星で 買う'+icon('right',17),'primary buy'):btn('earnStars','星をあつめる'+icon('right',17),'primary');
    const status=owned?'もっているよ':price>amount?`あと 星${price-amount}こで 買えるよ`:'今 買えるよ！';
    return `<section class="store">
      <div class="market-top"><h1>${sign} 星のお店</h1>
        ${btn('wallet',`<span>使える星</span>${star(amount,25)}${icon('info',17)}`,'wallet','','aria-label="使える星 '+amount+'こ。星のきろくを見る"')}
      </div>
      <div class="editor shop-editor ${category==='furniture'?'room-edit':'dress-up'}">
        <section class="edit-main fitting">
          <div class="frame">${room(preview)}</div>
          <div class="product-buy">
            <div class="product-name" aria-live="polite"><div><b>${name}</b>${owned?'':star(price,19)}</div><small>${status}</small></div>
            <div class="buy-actions">${owned?'':wish}${action}</div>
          </div>
          ${hiddenNote(hidden)}
        </section>
        <section class="closet shop-shelf" aria-label="店の品物">
          <div class="awning" aria-hidden="true"></div>
          <div class="tabs" role="group" aria-label="品物のしゅるい">${tabs}</div>
          <div class="stock-row">
            <span>${group.length}点　おためしOK</span>
            ${btn('affordable',`<i>${only?icon('check',15):''}</i>買えるものだけ (${afford.length})`,'stock-filter','','aria-pressed="'+only+'"'+(!afford.length?' disabled':''))}
          </div>
          <div class="inventory">${cards}</div>
        </section>
      </div>
      <p class="shop-tip">${icon('heart',17)} 「ほしい！」で めあてを １つ きめよう。<wbr>単元や ミッションで 星を あつめよう。お金は いらないよ。</p>
    </section>`;
  }
  function checkout(s,id){
    const item=items[id],amount=balance(s),preview=Game.copy(s.room);
    const hidden=Game.previewGift(preview,id);
    return `<div class="purchase">
      <i>${tile(id)}</i><h3>${item.name}</h3>
      <div class="checkout-sum"><span>使える星${star(amount)}</span>−<span>ねだん${star(item.price)}</span>＝<span>のこり${star(amount-item.price)}</span></div>
      <p>${item.category==='furniture'?'買ったら お部屋に おくよ。':'買ったら すぐに きがえるよ。'}</p>${hiddenNote(hidden)}
      <div class="confirm">${btn('close','やめる','plain')+btn('buy',`星${item.price}こで 買う`,'primary buy',id)}</div>
    </div>`;
  }
  function record(s){
    const {earned,spent,balance}=wallet(s),goal=items[s.shop.goal];
    const bonus=Daily.ledger(s.daily);
    return `<div class="purse">
      <div class="checkout-sum"><span>集めた星${star(earned)}</span>−<span>使った星${star(spent)}</span>＝<span>使える星${star(balance)}</span></div>
      <div class="star-sources"><div>単元で 正解<b>${star(Study.stars(s.study),17)}</b></div><div>ミッション<b>${star(bonus.missionStars,17)}</b></div><div>れんぞく<b>${star(bonus.streakStars,17)}</b></div></div>
      <p>「教科・単元」で １もん 正解すると 星１こ。お話でも れんしゅうでも、ミッションや れんぞくで さらに 星が もらえるよ。</p>
      <p>お店で 星を つかっても、ごほうびや トロフィーの 星は へらないよ。</p>
      ${goal?`<h3>ほしいもの</h3>${link(s)}`:''}
      <h3>買ったもの　${s.shop.bought.length} / ${ids.length} 点</h3>
      ${s.shop.bought.length===ids.length?'<p>ぜんぶ そろったね！ おめでとう！</p>':''}
      <div class="shop-list">${[...s.shop.bought].reverse().map(k=>btn('shop',`<i>${tile(k)}</i><span>${items[k].name}</span>${star(items[k].price,17)}${icon('right',16)}`,'',k)).join('')}</div>
      ${s.shop.bought.length?'':'<p>買ったものは ここに ならぶよ。</p>'}
      ${btn('close','お店に もどる','plain')}
    </div>`;
  }
  function done(s,id,back){
    const {category,name,price}=items[id],all=s.shop.bought.length===ids.length;
    return `<section class="done market-done">
      <h1>${name}を 買ったよ！</h1>
      <div class="frame">${room(s.room)}</div>
      <p class="receipt">${all?'お店の品物が ぜんぶ そろったよ！':`使った星 ${star(price)}`}　のこり ${star(balance(s))}</p>
      <div class="done-bar">
        ${btn('shopBack',icon('back',17)+back,'primary next')}
        ${btn('shop',sign+'お店へ','plain next',id)}
        ${btn('editProduct',category==='furniture'?'もようがえ':'きせかえ','plain next')}
      </div></section>`;
  }
  return {first,available,door,link,catalog,checkout,record,done};
}
