// 学習用の図。数や並びはイラストと分けて、問題の条件から描画。
const Figures=(()=>{
  const wrap=(body,w,h,desc,cls='diagram')=>`<svg class="${cls}" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  function map(){
    return wrap(`<rect width="430" height="178" rx="16" fill="#dcefd9"/>
      <path d="M6 111H424M101 8V170M297 8V170" stroke="#fffdf3" stroke-width="23"/>
      <path d="M6 111H424M101 8V170M297 8V170" stroke="#e2c9a4" stroke-dasharray="7 6" stroke-width="2"/>
      <path d="M84 29v13m32-13v13M99 24v15" stroke="#92654b" stroke-width="6"/>
      <g stroke="#57985f" stroke-width="1.6" fill="#7fbf76"><circle cx="82" cy="26" r="13"/><circle cx="118" cy="26" r="13"/><circle cx="100" cy="20" r="16" fill="#99d57b"/></g>
      <g stroke-width="2.1"><rect x="73" y="97" width="56" height="37" rx="3" fill="#fff4d7" stroke="#966889"/>
      <path d="M65 99l36-25 36 25Z" stroke="#875888" fill="#ba86cb"/>
      <path d="M94 133v-15a7 7 0 0 1 14 0v15" fill="#b782b1"/><path d="M79 108h11v11H79zM113 108h11v11h-11z" fill="#ffc959"/>
      <rect x="265" y="92" width="63" height="43" rx="2" fill="#fff6e0" stroke="#b17648"/>
      <rect x="291" y="108" width="31" height="19" rx="3" fill="#a6d8e6"/><path d="M273 134v-26h13v26" fill="#af8258"/>
      ${Array.from({length:7},(_,i)=>`<path d="M${258+i*11} 83h11v14a5.5 5.5 0 0 1-11 0Z" fill="${i%2?'#fff3cf':'#f47d7b'}"/>`).join('')}</g>
      <path d="M383 70V37" stroke="#493957" stroke-width="3"/><path d="M383 30l-9 17 9-4 9 4Z" fill="#493957"/>
      <g fill="#42344c" font-size="19" font-weight="bold" text-anchor="middle" stroke="#fffdf3" stroke-width="5" paint-order="stroke">
      <text x="100" y="62">公園</text><text x="101" y="159">アトリエ</text><text x="297" y="159">お店</text><text x="383" y="22">北</text></g>`,430,178,'上が北の地図。アトリエの上に公園。お店はアトリエの右にある。','diagram map');
  }
  const cookie=wrap(`<path d="m15 2 4 8 9 2-7 6 1 9-7-4-8 4 1-9-7-6 9-2Z" fill="#ffcb65" stroke="#b96e25" stroke-width="1.4"/><path d="m14 7-2 5-6 1" fill="none" stroke="#fff4c6" stroke-width="2.4"/>`,30,30,'星','cookie');
  function cookies(t){
    const amount=Number(Game.question(t).art.slice(7)),max=Math.ceil(amount/5);
    const used=t.status?max:Math.min(t.packed,max),remaining=Math.max(0,amount-used*5);
    const bags=Array.from({length:used},(_,i)=>`<span class="bag">${cookie.repeat(Math.min(5,amount-5*i))}</span>`).join('');
    return `<div class="packing"><div class="cookies" aria-label="${used}ふくろ、のこり${remaining}まい">${bags}<span class="loose">${cookie.repeat(remaining)}</span></div>
      ${t.status?'':`<button class="tiny" data-do="pack">${used===max?'やりなおす':used===0?'ふくろに 入れてみる':remaining+'まい のこり・つぎを つつむ'}</button>`}</div>`;
  }
  function stars(i){
    const points=[[21,25],[43,42],[64,i===1?49:18],[78,34]];
    return wrap(`<rect width="136" height="90" rx="10" fill="#423c74"/><path d="M0 77 26 62l22 10 29-17 30 15 15-12 14 6v15q0 11-10 11H10Q0 90 0 79Z" fill="#837ac1"/><path d="M12 84l6-14 6 14m62-3 7-16 7 16" fill="#282751"/><g transform="translate(${i===2?43:0} 0)"><polyline fill="none" points="${points.join(' ')}" stroke="#c4caee" stroke-width="1.3"/>${points.map(([x,y])=>`<path transform="translate(${x} ${y})scale(.4)translate(-15 -15)" d="m15 2 4 8 9 2-7 6 1 9-7-4-8 4 1-9-7-6 9-2Z" fill="#ffe998" stroke="#fff6c5" stroke-width="1.9"/>`).join('')}</g>`,136,90,['夜７時の星','線の形が変わった','線の形が同じで右にうつった','夜７時と同じ位置、同じ形'][i],'starmap')
  }
  function clock(h){
    return wrap(`<circle cx="70" cy="70" r="64" fill="#fff8e2" stroke="#d99a59" stroke-width="7"/>${Array.from({length:12},(_,i)=>`<circle cx="${70+54*Math.sin(Math.PI*i/6)}" cy="${70+54*Math.cos(Math.PI*i/6)}" r="${i%3?2.4:4}" fill="#9e693c"/>`).join('')}<path d="M70 70V25" stroke="#95608d" stroke-width="5"/><path d="M70 70V35" transform="rotate(${30*h} 70 70)" stroke-width="8" stroke="#473658"/><circle cx="70" cy="70" r="6" fill="#e98563"/>`,140,140,h+'時の時計','clock')
  }
  function visual(t){
    const a=Game.question(t).art;
    if(!a||a==='letter'||a==='outfits'||a==='clock')return '';
    if(a==='map')return map();
    if(a.startsWith('cookies'))return cookies(t);
    if(a==='stars'||a==='night')return `<div class="night">${stars(0)}${a==='stars'?'<b>夜７時</b>':''}</div>`;
    if(a==='clock3'||a==='clock6')return clock(Number(a.slice(-1)));
    if(a==='board'||a==='rug'){
      const large=a==='board';
      return wrap(`<rect x="30" y="30" width="156" height="${large?104:94}" rx="3" stroke="#8855ac" stroke-width="2" fill="#eddefd"/><rect x="36" y="36" width="144" height="${large?92:82}" fill="none" stroke="#ae84c7" stroke-dasharray="5 4" stroke-width="2"/><g fill="#553b73" font-weight="bold" font-size="20"><text x="108" y="21" text-anchor="middle">${large?60:50} cm</text><text x="196" y="88">${large?40:30} cm</text></g>`,270,142,'たてと横の長さを示す長方形','board');
    }
    if(a==='bars')return wrap(`<rect x="0" width="370" height="140" rx="9" fill="#fffbf4"/>${[0,1,2,3,4,5].map(i=>`<path d="M${64+55*i} 7v100" stroke="#bcb1b3" stroke-width="1.4"/><text x="${64+55*i}" y="130" font-size="17" text-anchor="middle">${2*i}</text>`).join('')}${['赤','青','黄色'].map((n,i)=>`<rect x="64" y="${11+35*i}" width="${[165,275,220][i]}" height="20" fill="${['#d95660','#5293c9','#efb727'][i]}"/><text text-anchor="end" x="50" y="${28+35*i}" font-size="17">${n}</text>`).join('')}`,370,140,'赤３目もり、青５目もり、黄色４目もり','diagram bars')
    const custom={
      sun:'<circle cx="50" cy="50" r="30" fill="#ffd870" stroke="#df8b40" stroke-width="3"/>'+Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 50 50)" d="M50 4v8" stroke="#eda43c" stroke-width="5"/>`).join(''),
      magnet:'<path d="M21 12v40a29 29 0 0 0 58 0V12" stroke="#de5d70" fill="none" stroke-width="22" stroke-linecap="butt"/><path d="M21 8v19M79 8v19" stroke="#9cabc7" stroke-width="22" stroke-linecap="butt"/><path d="M43 10l8 12 8-12" stroke="#efa73d" fill="none" stroke-width="5"/>',
      rain:'<path d="M22 60a17 17 0 0 1 2-34 24 24 0 0 1 46-2 18 18 0 0 1 8 36Z" fill="#b5e1fc" stroke="#6397c9" stroke-width="4"/><path d="M29 71l-7 15m29-15-7 15m29-15-7 15" stroke="#54aad1" stroke-width="6"/>',
      wind:'<path d="M12 32h42a11 11 0 1 0-12-11M4 50h73a12 12 0 1 0-12-12M19 67h39a11 11 0 1 1-11 12" fill="none" stroke="#63b6b0" stroke-width="7"/>'
    };
    if(custom[a])return wrap(custom[a],100,100,'イラスト','figure');
    if(a==='map2')return '';
    return `<span class="qpic">${Art.sprite(a==='plant'?'pot':a)}</span>`;
  }
  function choice(t,i){
    const art=Game.question(t).art;
    if(art==='stars')return stars(i+1);
    if(art==='outfits')return Art.tile(['mint','berry','violet'][i]);
    return '';
  }
  return {visual,choice,cookie};
})();
