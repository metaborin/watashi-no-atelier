// 教材の図は問題と同じ数値から作図する。大きさが変わっても文字の位置を保つ。
const Diagrams=(()=>{
  const ink='#504257',line='#706185',pale='#e5f1ff',blue='#3566ab',pink='#c34169';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const svg=(w,h,body,alt,size=w)=>`<svg role="img" aria-label="${alt}" viewBox="0 0 ${w} ${h}" style="width:min(100%,${size}px);margin:0" class="diagram" fill="${ink}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const txt=(x,y,label,f=17,col=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${col}" font-size="${f}" font-weight="700">${label}</text>`;
  const path=(d,stroke=line,fill='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${w}"/>`;
  const dot=(x,y,r,fill,stroke='none',sw=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const box=(x,y,w,h,fill=pale,stroke=line)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const polar=(x,y,r,a)=>[x+r*Math.cos(Math.PI*a/180),y-r*Math.sin(Math.PI*a/180)];
  const clock=({h,min})=>{
    const p=(i,r)=>polar(100,100,r,90-6*i);
    let body=dot(100,100,96,'#fffdf6','#8d75af',5)+repeat(60,i=>path(`M${p(i,i%5?89:84)} L${p(i,92)}`,line,'none',i%5?1.4:3));
    body+=repeat(12,i=>{const [x,y]=p(i*5,69);return txt(x,y+6,i||12,19)});
    body+=path(`M100,100L${p(h*5+min/12,48)}`,ink,'none',7)+path(`M100,100L${p(min,82)}`,pink,'none',4)+dot(100,100,6,blue);
    return svg(200,200,body,`短いはりは${h}時${min?'をすぎたところ':'ちょうど'}、長いはりは${min/5||12}の目もり`,174);
  };
  const angle=({a})=>{
    const p=(r,d)=>polar(185,178,r,d);
    let body=path('M15 178A170 170 0 0 1 355 178Z',line,'#f4f7ff');
    body+=repeat(37,i=>{
      const d=i*5,[x,y]=p(135,d);
      return path(`M${p(170,d)} L${p(i%2?162:154,d)}`,line,'none',i%2?1.3:2)+(i%2?'':txt(x,y+(i===0||i===36?-6:5),d,14));
    });
    body+=path(`M236 178 A51 51 0 0 0 ${p(51,a)} L185 178Z`,pink,'#ffdfdf');
    body+=path(`M365 178 H185 L${p(121,a)} M${p(151,a)} L${p(177,a)}`,pink,'none',3.5)+dot(185,178,4,pink);
    return svg(370,190,body,`分度器。右に０度。赤い線は右から５度の小目もり${a/5}こ分。`,416);
  };
  function chart({type,scale,v}){
    const bars=type==='bars',labels=bars?['月','火','水']:['8','10','12','14','16'];
    const bottom=bars?0:Math.min(...v)-1,dx=bars?78:65;
    const x=i=>(bars?95:50)+dx*i,y=n=>160-21*(n-bottom);
    let g=repeat(8,i=>path(`M43 ${y(i+bottom)}H320`,i?'#d5d9e5':line,'none',1.5)+txt(21,y(i+bottom)+5,bars?i*scale:i+bottom,15));
    g+=path('M43 13V160')+txt(20,11,bars?'こ':'℃',12);
    if(bars)g+=repeat(3,i=>box(x(i)-22,y(v[i]),44,160-y(v[i]),'#9ddcf2',blue));
    else g+=path('M'+v.map((n,i)=>x(i)+','+y(n)).join('L'),pink,'none',3)+v.map((n,i)=>dot(x(i),y(n),4.6,pink)).join('');
    g+=labels.map((t,i)=>txt(x(i),182,t+(bars?'曜日':'時'),16)).join('');
    const desc=labels.map((t,i)=>t+(bars?'曜日'+(v[i]*scale)+'こ':'時'+v[i]+'度')).join('、');
    return svg(330,191,g,(bars?'ぼうグラフ、':'折れ線グラフ、')+desc,372);
  }
  function abacus({x,dec}){
    const digits=x.toFixed(dec).replace('.',''),w=digits.length*48+18;
    let body=box(5,5,w-10,167,'#fff6e5','#936641');
    const bead=(cx,y,on)=>path(`M${cx-19} ${y}l11 -8h16l11 8 -11 8h-16Z`,on?'#945320':'#8c7763',on?'#ffbe58':'#eddec8',1.4);
    const alt=[];
    body+=repeat(digits.length,i=>{
      const n=+digits[i],cx=i*48+33,five=n>=5,left=n%5;
      alt.push(`上${Number(five)}こ、下${left}こ`);
      return path(`M${cx} 6V171`,'#b49670','none',4)+bead(cx,five?43:17,five)+
        repeat(4,k=>bead(cx,(k<left?69:98)+k*18,k<left));
    });
    const one=(digits.length-1-dec)*48+33;
    body+=box(4,52,w-8,8,'#866345','#866345')+dot(one,56,3.4,'#fffbf3');
    return svg(w,178,body,'一の位は右から'+(dec+1)+'本目。左からはりについたたまは、'+alt.join('。'),w*1.1)+
      '<small class="fig-note">白い点が 一の位。まん中の はりに ついた たまを 読もう。</small>';
  }
  function fbar({a,b}){
    const w=288/b;
    return svg(304,80,repeat(b,i=>box(8+i*w,33,w,36,i<a?'#74c8d8':'#fff'))+
      path('M8 14V25M8 20H127M177 20H296M296 14V25')+txt(152,24,'1 m'),`テープ全体を${b}等分して、${a}こに色をぬった図`,340);
  }
  function table({heads,data}){
    return `<table class="fig-table"><thead><tr>${heads.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${data.map(([key,...row])=>`<tr><th scope="row">${key}</th>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function shape({key,x,y}){
    if(key==='circle')return svg(210,155,dot(105,76,69,pale,blue)+path('M36 76H174',blue)+path('M105 76H174',pink,'none',4)+dot(105,76,4,ink),'円の中心を通る直径と、その右半分の半径');
    if(key==='tri'){
      const h=116,b=h*y/Math.sqrt(x*x-y*y/4);
      return svg(320,165,path(`M160 14L${160-b/2} ${14+h}h${b}Z`,blue,pale)+txt(160-b/4-29,68,x+' cm')+txt(160+b/4+29,68,x+' cm')+txt(160,155,y+' cm'),`三角形の３辺は${x}cm、${x}cm、${y}cm`);
    }
    if(key==='rect'){
      const f=Math.min(196/x,117/y),w=x*f,h=y*f;
      return svg(302,165,box(130-w/2,12,w,h)+txt(130,h+38,x+' cm')+txt(130+w/2+36,h/2+18,y+' cm'),`横${x}cm、たて${y}cmの四角形`);
    }
    if(key==='net')return svg(210,150,[[0,1,'あ'],[1,1,'い'],[2,1,'う'],[3,1,'え'],[1,0,'お'],[1,2,'か']].map(([u,v,t])=>box(13+46*u,6+46*v,46,46)+txt(36+46*u,37+46*v,t,22)).join(''),'横に左からあいうえ、いの上にお、下にかの展開図');
    if(key==='place')return svg(215,176,repeat(12,i=>box(19+44*(i%4),7+44*Math.floor(i/4),44,44,'#fff'))+txt(19+44*x-22,40+44*(3-y),'★',31,pink)+txt(107,165,'手前'),`横４列、おくに３列。星は左から${x}番目、上から${4-y}番目`);
    const [d,alt]={
      parallel:['M20 72L222 20M36 125L238 73','同じかたむきの２直線'],
      right:['M30 68H230M130 6V131M130 55h13v13','たてと横の線が交わり、角に直角の印'],
      rhombus:['M130 6L248 68 130 130 12 68Z','４つの辺が同じ長さで直角のない四角形'],
      trapezoid:['M75 16H188L245 120H16Z','向かい合う１組だけが平行な四角形'],
      parallelogram:['M76 16H243L184 120H17Z','向かい合う辺がそれぞれ平行で、たてと横の長さがちがい、直角のない四角形'],
      cross:['M16 113L243 23M27 16L232 120','ななめに交わり直角でない２直線']
    }[key];
    return svg(260,138,path(d,blue,d.endsWith('Z')?pale:'none',3),alt);
  }
  function map({dir}){
    const x=[0,1,1,1,0,-1,-1,-1][dir],y=[-1,-1,0,1,1,1,0,-1][dir];
    let body=repeat(9,i=>box(17+72*(i%3),3+54*Math.floor(i/3),66,48,'#f1f6e8','#d3e4d2'));
    body+=box(89,57,66,48,'#ffe5d4','#d3967b')+txt(122,88,'学校',19);
    body+=box(89+72*x,57+54*y,66,48,'#bceecf','#58a884')+txt(122+72*x,88+54*y,'公園',19,'#21664b');
    body+=txt(263,29,'北',18)+path('M263 97V41l-8 18 8-4 8 4-8-18',ink,ink);
    return svg(290,168,body,'上が北。学校から見て公園は'+['上','右上','右','右下','下','左下','左','左上'][dir]);
  }
  function symbol({mark}){
    const circle=r=>dot(60,60,r,'none','#342f3b',4);
    const sign=d=>path(d,'#342f3b','none',5);
    const [sym,description]={
      school:[txt(60,87,'文',70,'#342f3b'),'文のしるし'],
      post:[circle(46)+sign('M37 36h46M37 51h46M60 51V88'),'丸の中に〒'],
      field:[sign('M32 30L60 91 88 30'),'下にとがったＶ字形'],
      rice:[sign('M43 30V90M77 30V90'),'２本のたて線'],
      city:[circle(46)+circle(30),'二重の丸'],
      police:[sign('M25 25L95 95M95 25L25 95'),'ばつのしるし']
    }[mark];
    return svg(120,120,sym,'地図記号。'+description);
  }
  function pref({index}){
    const [x,y]=Japan.points[index],p=Regions.places[index];
    const wide=index===0?1040:index<7?610:index===46?380:420;
    const draw=(whole)=>{
      const pen=whole?12:wide/210,point=whole?61:wide/49;
      const view=whole?'0 0 2090 2600':`${x-wide*.7} ${y-wide*.5} ${wide*1.4} ${wide}`;
      const frame=whole?path('M1570 2500v-215l160-195h270','#7895a5','none',9):'';
      return `<svg viewBox="${view}" aria-hidden="true" class="${whole?'country':'region'}">
        ${Japan.land.map(d=>path(d,'#518b80','#c3e6cc',pen)).join('')}${path(Japan.borders,'#518b80','none',pen)}
        ${frame}${dot(x,y,point,'#cc2456','white',point*.34)}${dot(x,y,point*1.9,'none','#cc2456',point*.2)}
      </svg>`;
    };
    return `<div class="pref-pair" role="img" aria-label="日本地図と点の周辺の拡大図。${p.hint}"><div>${draw(true)}<small>日本全体</small></div><div>${draw(false)}<small>赤い点の まわり</small></div></div>
      <small class="fig-note">上が北の 略図だよ。右下の わくは 九州の 南西の 島々の 一部。</small>`;
  }
  function word({text,char}){
    return `<div class="word-card">${text.replace(char,`<em>${char}</em>`)}</div>`;
  }
  function blank({text,yomi}){
    return `<div class="word-card"><small>${yomi}</small>${text.replace('□','<em>□</em>')}</div>`;
  }
  function axis({start,end,parts,index}){
    const gap=250/parts,x=38+gap*index;
    const body=path('M20 43H311m-9 -6 9 6-9 6')+
      repeat(parts+1,i=>path(`M${38+i*gap} ${i===0||i===parts?31:37}V51`))+
      path(`M${x} 9v26l-5 -8 5 8 5 -8`,pink,'none',3)+dot(x,43,4,pink)+txt(38,74,start)+txt(288,74,end);
    return svg(330,86,body,`数直線。${start}から${end}を${parts}等分して、左はしから右へ${index}目もりに印。`,394);
  }
  function tape({split,left,right,whole}){
    const w=284*split;
    const body=box(12,8,w,42,pale,blue)+box(12+w,8,284-w,42,'#ffefd5','#b68249')+
      txt(12+w/2,36,left,20)+txt(12+w+(284-w)/2,36,right,20)+
      path('M12 59V69H296V59M154 69v8')+txt(154,98,whole,20);
    return svg(308,103,body,`左${left}、右${right}、全体${whole}のテープ図`,352);
  }
  function pairChart({bar,a,b,names,base,scale}){
    const namesX=[68,213],colors=[blue,pink],n=a.length;
    const y=v=>193-21*v,x=i=>bar?95+87*i:52+62*i;
    const label=i=>bar?['月','火','水'][i]:8+i*2;
    let body=repeat(8,i=>path(`M43 ${y(i)}H317`,i?'#d5d9e5':line,'none',1.4)+txt(20,y(i)+5,base+i*scale,15));
    body+=path('M43 46V193')+repeat(n,i=>txt(x(i),215,label(i)+(bar?'曜日':'時'),15));
    [a,b].forEach((v,z)=>{
      const u=namesX[z],d=colors[z];
      const point=(px,py)=>z?box(px-4,py-4,8,8,d,d):dot(px,py,5,d);
      body+=txt(u+32,23,names[z],16,d)+point(u-8,17);
      if(bar)body+=repeat(n,i=>box(x(i)+(z?2:-25),y(v[i]),23,193-y(v[i]),z?'#ffc6d9':'#a7daf9',d));
      else body+=path('M'+v.map((k,i)=>[x(i),y(k)].join(',')).join('L'),d,'none',2.6)+v.map((k,i)=>point(x(i),y(k))).join('');
    });
    const alt=names.map((name,z)=>name+'は'+[a,b][z].map((k,i)=>label(i)+(bar?'曜日':'時')+(base+k*scale)).join('、')).join('。');
    return svg(330,224,body,alt,377);
  }
  function tiles({key}){
    const trap=key==='trapezoid',diamond=key==='rhombus',h=diamond?60:46,w=diamond?68:74,s=diamond?32:25;
    let body='';
    for(let r=0;r<2;r++)for(let i=0;i<3;i++){
      const fill=(i+r)%2?'#e0e4fd':'#ffe5bc';
      if(trap){
        const x=11+i*94,y=r?107:9,d=r?-49:49;
        body+=path(`M${x+15} ${y}h32l15 ${d}h-62Z`,line,fill)+path(`M${x+47} ${y}h62l-15 ${d}h-32Z`,line,r?'#ffe5bc':'#dfefdc');
      }else body+=path(`M${77+i*w-s*r} ${9+h*r}h${w}l-${s} ${h}h-${w}Z`,line,fill);
    }
    return svg(320,diamond?138:117,body,trap?'向かい合う１組だけが平行な図形が交互に並ぶ':diamond?'４辺が等しい斜めの四角形のくり返し':'向かい合う辺だけが平行で、となりの辺は長さがちがう斜めの四角形のくり返し');
  }
  function magnet({same}){
    const piece=(x,flip)=>[0,1].map(i=>{
      const n=!!i===flip;
      return box(x+54*i,15,54,40,n?'#dc6277':'#467cb9',ink)+txt(x+27+54*i,42,n?'Ｎ':'Ｓ',20,'white');
    }).join('');
    return svg(280,72,piece(7,false)+piece(165,same),'ぼうじしゃく。左はＮＳ、右は'+(same?'ＳＮ':'ＮＳ')+'の順');
  }
  function circuit({kind,device}){
    const reverse=kind==='reverse',parallel=kind==='parallel',series=kind==='series';
    const battery=(x,y)=>box(x-37,y-15,74,30,'#ffdf98',ink)+box(x+(reverse?37:-42),y-7,5,14,ink)+
      txt(x-20,y+7,reverse?'−':'＋',20)+txt(x+20,y+7,reverse?'＋':'−',20);
    const open=kind==='open',sw=open||kind==='closed';
    let body=path('M126 35H30V122H270V35H174',blue,'none',3);
    if(parallel)body+=path('M30 122V173H270V122',blue,'none',3)+dot(30,122,4,blue)+dot(270,122,4,blue);
    if(series)body+=battery(99,122)+battery(201,122);
    else body+=battery(150,122);
    if(parallel)body+=battery(150,173);
    if(sw)body+=path('M68 35H105','#fffffc','none',9)+path('M68 35L'+(open?'99 13':'105 35'),ink,'none',4)+dot(68,35,4,blue)+dot(105,35,4,blue);
    body+=dot(150,35,24,'#fffdf3',ink,2.5);
    body+=device==='bulb'?path('M133 18L167 52M133 52L167 18',ink):txt(150,43,'Ｍ',22);
    body+=txt(150,84,device==='bulb'?'豆電球':'モーター',16);
    const desc=series?'電池２この ＋と−を ひと続きに つないだ':parallel?'電池２この ＋どうし、−どうしが つながる':'電池の＋が'+(reverse?'右':'左');
    return svg(300,parallel?198:155,body,(device==='bulb'?'豆電球':'モーター')+'への 回路。'+desc+(sw?open?'。スイッチにすきまがある':'。スイッチはつながっている':''),315);
  }
  function sky({kind,second}){
    const moon=kind==='moon';
    let body=`<rect x="2" y="2" width="326" height="168" rx="17" fill="#444472"/>`;
    body+=path('M5 143Q68 94 153 134T326 126V156H5Z','#343763','#343763');
    body+=box(142,120,46,38,'#8e80a9',ink)+path('M133 120l32-25 32 25Z',ink,'#d88597')+box(158,134,14,15,'#ffea87',ink);
    const group=(x,y,label)=>{
      let g=txt(x,y-23,label,16,'white');
      if(moon)return g+dot(x,y,16,'#fff4c0');
      return g+path(`M${x-28} ${y+17}l20 -27 40 23Z`,'#a4c4ee','none',1.4)+
        [[-28,17],[-8,-10],[32,13]].map(([a,b])=>txt(x+a,y+b+6,'★',16,'#ffea93')).join('');
    };
    body+=group(81,85,second?'Ａ':'');
    if(second)body+=group(243,56,'Ｂ');
    return svg(330,201,body+txt(23,194,'東')+txt(165,194,'南')+txt(307,194,'西'),
      '南の空。左が東、右が西。'+(moon?'丸い月':'三角に並んだ３つの星')+'が家の左上にある。'+(second?'もう一つの記録では同じ形で家の右上にある。':''),340);
  }
  const makers={sky,circuit,magnet,axis,tiles,pairChart,tape,clock,angle,bars:chart,line:chart,abacus,fbar,table,shape,map,symbol,pref,word,blank};
  function visual(q){
    const f=q.figure;
    return f?`<div class="lesson-figure" data-figure="${f.type}">${makers[f.type](f)}</div>`:'';
  }
  function fraction(text){
    return text.replace(/(\d+|□)\/(\d+)/g,(_,a,b)=>`<span class="fraction" aria-label="${b}分の${a}"><span>${a}</span><span>${b}</span></span>`);
  }
  return {visual,fraction};
})();
