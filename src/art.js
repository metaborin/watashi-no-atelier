// イラストシートの表示範囲。各パーツは背景と独立したレイヤー。
const Art=(()=>{
  const icons={
    book:'<path d="M12 6C9 4 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7 0-10 2Zm0 0v15"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
    home:'<path d="M2 11 12 3l10 8M5 9v11h5v-6h4v6h5V9"/>',
    parent:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 11-5M14 21v-1a4 4 0 0 1 8 0v1"/><circle cx="18" cy="11.5" r="2.6"/>',
    chart:'<path d="M3 4v17h18M8 16V9m5 7V4m5 12v-4"/>',
    right:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m14 5-7 7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',undo:'<path d="M3 10h11a6 6 0 1 1 0 12h-3M9 4l-6 6 6 6"/>',
    hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4M12 17v-5l-2-2m2 2 2-2"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    star:'<path d="m12 2 3.3 6.5 7.1 1-5.2 5 1.3 7-6.5-3.4-6.5 3.4 1.3-7-5.2-5 7.1-1Z"/>',
    gift:'<path d="M4 12v9h16v-9m-8-4v13M2 8h20v4H2zM12 8C0 8 5-4 12 8c12 0 7-12 0 0"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7"/>',
    move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
    delete:'<path d="M9 5h12v14H9l-7-7Zm3 4 6 6m-6 0 6-6"/>',
    zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9.2v.3"/>',
    save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    heart:'<path d="M12 21 3 12a6 6 0 0 1 9-8 6 6 0 0 1 9 8Z"/>',
    crown:'<path d="m2 6 5 4 5-7 5 7 5-4-2 11H4zM5 21h14"/>'
  };
  function icon(name,z=22){return `<svg class="icon" aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`}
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
  const sheets={dolls:[1983,793],dolls2:[1983,793],dolls3:[1983,793],dolls4:[1983,793],
    dolls5:[1983,793],dolls6:[1983,793],dolls7:[1983,793],salon2:[1536,1024],salon3:[1536,1024],
    dolls8:[1983,793],dolls9:[1983,793],dolls10:[1983,793],salon4:[1536,1024],salon5:[1536,1024],
    weekroom:[1536,1024],weekdream:[1536,1024],
    dolls11:[1983,793],dolls12:[1983,793],dolls13:[1983,793],salon6:[1536,1024],salon7:[1536,1024],
    seasonfirst:[1536,1024],seasonlast:[1536,1024],yearbook:[1254,1254],
    dolls14:[1983,793],crownhair:[1254,1254],crownroom:[1254,1254],
    crownpins:[1254,1254],crownmats:[1254,1254],
    patisserie:[1536,1024],hobbies:[1536,1024],storybook:[1536,1024],
    extras:[1254,1254],furniture:[1536,1024],treasures:[1254,1254],salon:[1536,1024],
    lounge:[1536,1024],studio:[1536,1024],trophy:[1254,1254]};
  const frames={};
  function set(sheet,name,x,y,w,h){frames[name]=[sheet,x,y,w,h]}
  const columns={dolls5:[27,527,1020,1499],dolls6:[31,520,1012,1496],dolls7:[24,505,983,1482],
    dolls8:[25,524,1019,1499],dolls9:[29,515,1006,1493],dolls10:[32,517,996,1516],
    dolls11:[20,504,989,1499],dolls12:[24,509,1004,1507],dolls13:[27,528,1009,1494]};
  const widths={swan:498,rainbow:500,moonbunny:492,aurora:486,melon:498,roseball:521,spacesuit:467,
    hina:516,hydrangea:494,tanabata:500,hibiscus:476,harvest:492,santa:489};
  Game.outfits.forEach((id,i)=>{
    if(id==='bloomgown')return set('yearbook',id,0,1,760,1248);
    if(CrownShop.has(id))return set('dolls14',id,[23,512,1004,1499][CrownShop.items[id].index],4,484,788);
    const sheet=i<4?'dolls':'dolls'+(Math.floor(i/4)+1);
    const x=(columns[sheet]||[24,520,1004,1492])[i%4];
    set(sheet,id,x,4,widths[id]||484,788);
  });
  // 首の位置は服ごとに少しずつ異なる。元のボブは服の絵をそのまま表示する。
  const necks=[257,247,252,251,257,247,251,251,257,247,252,253,255,254,266,273,
    254,248,249,269,252,249,247,253,258,232,242,239,
    252,250,251,268,252,253,251,251,248,250,255,260,
    262,263,256,259,256,254,249,246,250,240,248,249,242,258,247,250,251];
  set('dolls','bob',104,16,305,213);
  // 顔の絵の切り出し範囲と、あごの下の合わせ位置（元画像の座標）。
  const heads={
    pony:[7,15,519,427,368,388],buns:[550,35,447,391,839,388],braids:[1090,50,407,447,1324,388],
    twins:[4,553,542,404,325,890],straight:[566,550,433,448,818,890],pixie:[1066,549,420,358,1344,890]
  };
  const newHeads=[
    [93,23,402,387,368,388],[590,48,390,374,839,388],[1070,40,407,466,1324,388],
    [17,495,459,452,325,890],[540,543,475,453,818,890],[1100,547,399,452,1344,890],
    [14,28,542,513,368,388],[561,18,458,396,839,388],[1082,12,454,524,1324,388],
    [7,545,544,381,325,890],[552,538,470,410,818,890],[1069,511,431,468,1344,890]
  ];
  StarShop.categories.hairstyle.forEach((id,i)=>{heads[id]=newHeads[i]});
  for(const [id,[x,y,w,h]] of Object.entries(heads)){
    const i=StarShop.categories.hairstyle.indexOf(id);
    set(i<0?'salon':i<6?'salon2':'salon3',id,x,y,w,h);
  }
  const weeklyHeads=[
    [14,7,509,449,365,388],[537,50,485,430,839,388],[1042,54,480,349,1324,388],
    [64,534,404,486,325,890],[524,538,496,396,818,890],[1034,526,457,378,1344,890],
    [31,36,505,439,356,388],[542,9,440,441,839,388],[1074,32,395,447,1324,388],
    [10,540,530,362,325,890],[547,528,451,485,818,890],[1064,534,419,368,1344,890]
  ];
  Weekly.categories.hairstyle.forEach((id,i)=>{
    heads[id]=weeklyHeads[i];
    set(i<6?'salon4':'salon5',id,...weeklyHeads[i].slice(0,4));
  });
  const weeklyFurniture=[
    [54,6,399,479],[588,2,322,481],[1038,25,478,454],
    [69,502,374,519],[600,498,308,522],[1120,493,313,528],
    [56,9,412,496],[554,15,424,483],[1040,39,465,442],
    [72,521,375,480],[481,509,557,481],[1053,513,446,480]
  ];
  Weekly.categories.furniture.forEach((id,i)=>set(i<6?'weekroom':'weekdream',id,...weeklyFurniture[i]));
  const monthlyHeads=[
    [30,15,481,428,368,388],[586,40,413,452,839,388],[1086,37,396,467,1324,388],
    [18,539,461,412,325,890],[479,507,506,423,818,890],[1028,530,492,388,1344,890],
    [14,18,550,471,368,388],[568,34,450,425,839,388],[1069,22,407,416,1324,388],
    [0,550,567,381,325,890],[578,532,401,487,818,890],[1046,533,480,449,1344,890]
  ];
  Monthly.categories.hairstyle.forEach((id,i)=>{
    heads[id]=monthlyHeads[i];
    set(i<6?'salon6':'salon7',id,...monthlyHeads[i].slice(0,4));
  });
  const monthlyFurniture=[
    [0,24,518,442],[520,14,497,462],[1031,44,504,433],
    [17,500,487,499],[535,507,443,498],[1126,504,344,503],
    [54,1,407,488],[519,1,462,486],[1056,12,468,458],
    [27,500,451,505],[529,493,455,498],[1049,470,455,549]
  ];
  Monthly.categories.furniture.forEach((id,i)=>set(i<6?'seasonfirst':'seasonlast',id,...monthlyFurniture[i]));
  heads.garlandbraid=[720,10,458,394,1014,354];
  set('yearbook','garlandbraid',...heads.garlandbraid.slice(0,4));
  set('yearbook','seasonclock',809,405,365,811);
  const crownHeads=[
    [31,62,594,545,411,480],[643,20,588,590,1063,480],
    [7,631,620,526,422,1103],[649,628,596,620,1064,1077]
  ];
  CrownShop.categories.hairstyle.forEach((id,i)=>{
    heads[id]=crownHeads[i];
    set('crownhair',id,...crownHeads[i].slice(0,4));
  });
  const crownFurniture=[[85,1,474,586],[663,15,517,581],[52,594,530,648],[636,617,571,608]];
  CrownShop.categories.furniture.forEach((id,i)=>set('crownroom',id,...crownFurniture[i]));
  const crownPins=[[34,134,576,341],[646,113,574,419],[37,722,562,402],[625,728,609,335]];
  const crownMats=[[3,37,1244,272],[1,341,1247,282],[0,646,1250,300],[2,960,1244,282]];
  CrownShop.categories.hair.forEach((id,i)=>set('crownpins',id,...crownPins[i]));
  CrownShop.categories.mat.forEach((id,i)=>set('crownmats',id,...crownMats[i]));
  const furnishingFrames=[
    [56,20,404,463],[524,90,488,345],[1091,10,365,468],
    [11,537,496,470],[524,505,486,499],[1047,511,481,502],
    [5,102,486,328],[528,18,483,453],[1053,5,437,476],
    [18,524,478,480],[565,506,388,497],[1033,512,481,479],
    [27,6,442,477],[591,7,341,470],[1064,4,423,475],
    [55,497,396,513],[521,486,486,533],[1068,486,399,524]
  ];
  StarShop.categories.furniture.forEach((id,i)=>set(['patisserie','hobbies','storybook'][Math.floor(i/6)],id,...furnishingFrames[i]));
  [
    ['bed',35,34,460,440],['desk',544,5,435,471],['shell',1010,42,515,420],
    ['shelf',86,478,354,540],['vanity',544,478,433,536],['drawers',1045,478,452,538]
  ].forEach(p=>set('lounge',...p));
  [
    ['easel',59,5,392,501],['record',572,26,381,472],['catbox',1076,20,394,472],
    ['fish',59,522,403,492],['tent',508,514,493,496],['kitchen',1051,519,433,495]
  ].forEach(p=>set('studio',...p));
  set('trophy','trophy',116,13,1020,1228);
  const pieces=[
    ['table',44,8,456,494],['chair',579,15,324,478],['bear',1092,39,357,444],
    ['tree',75,524,397,489],['lamp',580,517,312,499],['books',1036,576,438,410]
  ];
  pieces.forEach(p=>set('furniture',...p));
  [
    ['star',41,66,356,280],['pink',425,73,399,289],['daisy',858,84,369,242],
    ['bow',51,438,337,290],['cat',414,434,400,267],['pot',847,397,376,344],
    ['letter',43,819,348,342],['dressIcon',413,747,415,472],['sofa',847,777,372,438]
  ].forEach(p=>set('extras',...p));
  [
    ['hat',33,98,356,249],['tiara',444,84,355,223],['beret',847,80,379,251],
    ['butterfly',44,500,337,230],['snowpin',467,459,316,283],['cherries',903,489,307,250],
    ['piano',45,805,343,408],['bunny',457,836,326,381],['globe',874,827,323,376]
  ].forEach(p=>set('treasures',...p));
  set('extras','chair2',847,777,372,438);
  const ratio=id=>frames[id][3]/frames[id][4];
  // 同じシートで２着のすその一番広い部分が違う高さにあるので、両方の輪郭を残す。
  const hem={melon:'100% 66%,95% 69%,95% 100%,0 100%',roseball:'100% 100%,0 100%,0 68%,4% 66%,4% 32%'};
  function sprite(id,cls='',extra=''){
    const [sheet,x,y,w,h]=frames[id], [W,H]=sheets[sheet];
    // 同じシートで上下の髪の先が近い部分を、表示枠から外す。
    if(id==='aqua')extra+=';clip-path:polygon(0 0,100% 0,100% 100%,68% 100%,63% 95%,0 95%)';
    if(id==='indigo')extra+=';clip-path:polygon(0 0,69% 0,74% 6%,100% 6%,100% 100%,0 100%)';
    if(id==='bloomgown'&&cls!=='outfit-layer')extra+=';clip-path:polygon(0 0,90% 0,90% 34%,100% 34%,100% 100%,0 100%)';
    if(hem[id]&&cls!=='outfit-layer')extra+=`;clip-path:polygon(0 0,100% 0,${hem[id]})`;
    return `<span aria-hidden="true" class="sprite ${cls} sheet-${sheet}" style="--ratio:${w/h};aspect-ratio:${w}/${h};background-image:var(--${sheet});background-size:${100*W/w}% ${100*H/h}%;background-position:${100*x/(W-w)}% ${100*y/(H-h)}%;${extra}"></span>`
  }
  const logo=`<svg class="logo" viewBox="0 0 56 56" aria-hidden="true"><g stroke="#754E82" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"><path d="M9 26v21q0 3 3 3h32q3 0 3-3V26L28 9Z" fill="#FFFAEE"/><path d="M8 29C3 32 0 26 4 22L24 5q4-4 8 0l20 17c4 4 1 10-4 7L28 12Z" fill="#D4B0EC"/><path d="M20 50V39a8 8 0 0 1 16 0v11" fill="#F5A1AB"/><path d="M40 1l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#FFCD5B"/></g><circle cx="31.4" cy="42" r="1.5" fill="white"/><circle cx="17" cy="27" r="3" fill="#FFD878"/></svg>`;
  function garland(){
    return `<svg class="garland" viewBox="0 0 320 120" aria-hidden="true"><path d="M5 12 Q160 116 315 12" fill="none" stroke="#ac713a" stroke-width="2.4"/>${[36,96,160,224,284].map((x,i)=>`<g transform="translate(${x} ${[30,56,64,56,30][i]})"><path d="M0 0v18" stroke="#a96629" stroke-width="2"/><path d="M0 9 7 22 22 24 11 35 14 49 0 42-14 49-11 35-22 24-7 22Z" fill="#ffce54" stroke="#d28231" stroke-width="2" stroke-linejoin="round"/><path d="M0 16l-4 9-9 2" fill="none" stroke="#fff4a4" stroke-width="4" stroke-linecap="round"/></g>`).join('')}</svg>`
  }
  function mat(name){
    if(name==='none')return '';
    if(CrownShop.has(name))return sprite(name,'rug');
    const [light,dark,rim]=({lilac:['#efddfd','#b094c3','#eed2db'],peach:['#ffddd3','#d3797b','#f9c0a7'],leaf:['#cef1d4','#6aa291','#99d0b1']})[name];
    return `<svg aria-hidden="true" class="rug" viewBox="0 0 600 200"><ellipse cx="300" cy="100" rx="296" ry="97" fill="${rim}" stroke="#fcead3" stroke-width="6" stroke-dasharray="3 3"/><ellipse cx="300" cy="100" rx="285" ry="91" fill="${light}" stroke="#fffaed" stroke-width="4"/><ellipse cx="300" cy="100" rx="256" ry="74" stroke="${dark}" fill="none" stroke-width="2"/><ellipse cx="300" cy="100" rx="249" ry="69" stroke="white" stroke-width="3" fill="none" stroke-dasharray="6 7"/>${Array.from({length:34},(_,j)=>{let a=Math.PI*j/17;return `<g transform="translate(${300+269*Math.cos(a)},${100+83*Math.sin(a)})"><ellipse rx="5.5" ry="4.2" fill="${dark}"/><circle r="2" fill="#fff7b2"/></g>`}).join('')}</svg>`;
  }
  function layered(dress,cut){
    const neck=necks[Game.outfits.indexOf(dress)], [x,y,w,,cx,cy]=heads[cut];
    const scale=CrownShop.has(cut) ? .445 : .60,collar={raincoat:222,snow:218,forest:219,sailor:220,sakura:220,kitten:222,pilot:218,melon:219,
      flake:216,pumpkin:222,maple:220,santa:217,jade:220}[dress]||226;
    const contour=[[0,239],[-77,235],[-54,collar+5],[-23,collar],[-16,219],[-16,198],
      [16,198],[16,219],[26,collar],[55,collar+4],[87,235],[0,239]];
    const edge=contour.map(([offset,v],i)=>{
      const u=i===0?0:i===contour.length-1?484:neck+offset;
      return `${u/484*100}% ${v/788*100}%`;
    }).join(',');
    // 年間セットは１枚の正方形シート。右上の髪を除き、短いえり元にあごを合わせる。
    const annual=dress==='bloomgown',chin=annual?193:212;
    const outline=annual?'0 29%,24% 29%,39% 27%,47% 25.6%,47% 23%,53% 23%,53% 25.6%,63% 27%,79% 29%,90% 29%,90% 34%,100% 34%':edge;
    const face=`left:${(neck-(cx-x)*scale)/484*100}%;top:${(chin-(cy-y)*scale)/788*100}%;width:${w*scale/484*100}%`;
    return sprite(dress,'outfit-layer',`clip-path:polygon(${outline},${hem[dress]||'100% 100%,0 100%'})`)+sprite(cut,'face-layer',face);
  }
  function doll(room){
    const cut=room.hairstyle||'bob',dressed=cut==='bob'?sprite(room.dress):layered(room.dress,cut);
    const shift=(necks[Game.outfits.indexOf(room.dress)]-252)/484*100;
    return `<span class="doll cut-${cut} ${['hat','tiara','beret'].includes(room.hair)?'hatted':''}" style="--pin-offset:${shift}%">${dressed}${room.hair==='none'?'':sprite(room.hair,'pin pin-'+room.hair)}</span>`
  }
  function tile(id){
    if(Game.themes.includes(id))return `<span aria-hidden="true" class="swatch" style="background-image:var(--${id})"></span>`;
    if(id==='none')return icon('close',32);
    if(id==='garland')return garland();
    if(Game.mats.includes(id))return mat(id);
    return sprite(id,Game.outfits.includes(id)?'mini-dress':'');
  }
  const style=(id,x,y)=>`left:${x}%;top:${y}%;width:${Game.pieces[id][2]}%;z-index:${Math.round(y*10)};`;
  function room(r,edit=false,picked='',home=false,stars=0){
    const floor=Object.entries(r.furniture).map(([id,[x,y]])=>{
      const tag=edit?'button':'span';
      const plate=id==='trophy'?`<span class="trophy-plate" aria-label="星 ${stars}こ">${stars.toLocaleString('ja-JP')}</span>`:'';
      return `<${tag} ${edit?`aria-label="${Game.equipment[id]}をうごかす" aria-pressed="${picked===id}"`:''} class="object ${picked===id?'picked':''}" data-prop="${id}" style="${style(id,x,y)}">${sprite(id)}${plate}</${tag}>`
    }).join('');
    return `<div class="scene ${edit?'editing':''} theme-${r.theme}" style="background-image:var(--${r.theme})" role="group" aria-label="わたしのへや">
       ${r.decoration?`<span class="window-stars">${garland()}</span>`:''}
       <div class="carpet${CrownShop.has(r.mat)?' royal-rug':''}">${mat(r.mat)}</div>${floor}
       <div class="girl">${doll(r)}</div>
       ${home?`<button class="hit change" data-do="dress" aria-label="服をえらぶ"></button><button class="hit furnish" data-do="decorate" aria-label="家具をうごかす"></button>`:''}
       ${edit?'':[[26,28,1],[48,18,0.7],[52,59,0.72],[24,62,0.9],[83,13,.65],[91,37,0.6]].map(([x,y,k],i)=>`<i class="glint" style="left:${x}%;top:${y}%;--s:${k};animation-delay:-${i*1.23}s"></i>`).join('')}
     </div>`;
  }
  return {sprite,doll,tile,icon,logo,crown,style,room,ratio};
})();
