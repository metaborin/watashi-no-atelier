// 保存するのは持ち物・配置と問題の進み具合だけ。問題本文や画像は保存しない。
const Game = (() => {
  const {topics,stories,byId}=Curriculum;
  const subjectNames=Daily.subjects;
  const equipment={
    ...Object.fromEntries(StarShop.ids.map(id=>[id,StarShop.items[id].name])),
    ...Object.fromEntries(Weekly.ids.map(id=>[id,Weekly.items[id].name])),
    ...Object.fromEntries(Monthly.ids.map(id=>[id,Monthly.items[id].name])),
    ...Object.fromEntries(Annual.ids.map(id=>[id,Annual.items[id].name])),
    ...Object.fromEntries(CrownShop.ids.map(id=>[id,CrownShop.items[id].name])),
    violet:'すみれの服',mint:'ミントの服',berry:'いちごの服',sky:'星空のドレス',
    sunny:'ひまわりの服',sailor:'マリンの服',forest:'森のドレス',snow:'雪のドレス',
    overalls:'デニムつなぎ',sakura:'さくらの着物',baker:'パン屋さん',mermaid:'貝がらドレス',
    raincoat:'レインコート',kitten:'ねこトレーナー',apple:'りんごドレス',petal:'花びらドレス',
    bob:'ふんわりボブ',pony:'ポニーテール',buns:'おだんご',braids:'みつあみ',twins:'ツインカール',straight:'さらさらロング',pixie:'ショート',
    star:'星のピン',pink:'ももリボン',daisy:'白いお花',bow:'すみれリボン',hat:'花のぼうし',tiara:'ティアラ',
    beret:'ベレーぼう',butterfly:'ちょうのピン',snowpin:'雪のピン',cherries:'さくらんぼ',
    table:'おやつの机',chair:'木のいす',bear:'くまさん',tree:'みかんの木',lamp:'月のランプ',books:'本と小ばこ',
    cat:'おひるねねこ',pot:'すみれのはち',chair2:'ハートのいす',piano:'ピアノ',bunny:'うさぎさん',globe:'スノードーム',
    bed:'いちごベッド',desk:'お花のつくえ',shell:'貝がらソファ',shelf:'森の本だな',vanity:'バラの鏡台',drawers:'花のたんす',
    easel:'お絵かきセット',record:'レコード台',catbox:'ねこのたな',fish:'金魚の水そう',tent:'ひみつのテント',kitchen:'ミニキッチン',trophy:'星のトロフィー',
    garland:'星のかざり',lilac:'すみれマット',peach:'ももマット',leaf:'わかばマット',none:'はずす',
    room:'ひだまり',garden:'春のにわ',night:'星の夜'
  };
  // x は中心、y は足もと、幅は背景の横幅に対する百分率。
  const pieces={
    table:[69,93,27],chair:[88.7,84,16],cat:[14,94,15],books:[52,96,10.2],
    pot:[53,75,10.5],tree:[90,87,17],bear:[12,91,12],lamp:[52,76,13.5],
    chair2:[89,86,18],piano:[69,89,23],bunny:[13,94,11],globe:[52,96,10],
    bed:[74,94,31],desk:[68,91,24],shell:[71,91,30],shelf:[12,81,17],vanity:[71,88,20],drawers:[89,83,17],
    easel:[13,88,17],record:[88,87,16],catbox:[12,83,18],fish:[88,87,16],tent:[70,91,28],kitchen:[68,92,25],
    trophy:[52,96,12],
    ...Object.fromEntries(StarShop.categories.furniture.map(id=>[id,StarShop.items[id].place])),
    ...Object.fromEntries(Weekly.categories.furniture.map(id=>[id,Weekly.items[id].place])),
    ...Object.fromEntries(Monthly.categories.furniture.map(id=>[id,Monthly.items[id].place])),
    ...Object.fromEntries(Annual.categories.furniture.map(id=>[id,Annual.items[id].place])),
    ...Object.fromEntries(CrownShop.categories.furniture.map(id=>[id,CrownShop.items[id].place]))
  };
  const outfits=['violet','mint','berry','sky','sunny','sailor','forest','snow','overalls','sakura','baker','mermaid','raincoat','kitten','apple','petal'];
  outfits.push(...StarShop.categories.dress,...Weekly.categories.dress,...Monthly.categories.dress,...Annual.categories.dress,...CrownShop.categories.dress);
  const hairstyles=['bob','pony','buns','braids','twins','straight','pixie',...StarShop.categories.hairstyle,...Weekly.categories.hairstyle,...Monthly.categories.hairstyle,...Annual.categories.hairstyle,...CrownShop.categories.hairstyle];
  const hair=['none','pink','daisy','bow','snowpin','star','hat','tiara','beret','butterfly','cherries',...CrownShop.categories.hair];
  const mats=['lilac','peach','leaf','none',...CrownShop.categories.mat];
  const themes=['room','garden','night',...CrownShop.categories.theme];
  const rewards=Object.fromEntries(stories.flatMap(s=>s.prizes.map(p=>[p,s.id])));
  const studyPrizes={
    dress:['sakura','baker','mermaid','raincoat','kitten','apple','petal'],
    hairstyle:['buns','braids','twins','straight','pixie'],
    furniture:['bed','desk','shell','shelf','vanity','drawers','record','catbox','fish','tent','kitchen']
  };
  const prizes=Object.values(studyPrizes).flat();
  const kind=id=>outfits.includes(id)?'dress':hairstyles.includes(id)?'hairstyle':hair.includes(id)?'hair':id==='garland'?'decoration':mats.includes(id)?'mat':themes.includes(id)?'theme':'furniture';
  function owned(s,id){
    if(!Object.hasOwn(equipment,id))return false;
    if(Weekly.has(id))return s.weekly.claimed.includes(id);
    if(Monthly.has(id))return s.monthly.claimed.includes(id);
    if(Annual.has(id))return Annual.status(s).unlocked;
    if(CrownShop.has(id))return CrownShop.owned(s,id);
    if(StarShop.has(id))return s.shop.bought.includes(id);
    if(id==='trophy')return s.studyGifts.length===prizes.length;
    if(prizes.includes(id))return s.studyGifts.includes(id);
    return !rewards[id]||s.gifts.includes(id);
  }
  function giftInfo(s){
    const points=Study.earnings(s.study),used=s.studyGifts.length,total=prizes.length;
    return {...points,used,total,available:Math.max(0,Math.min(points.earned,total)-used),complete:used===total};
  }
  function claimStudy(s,id){
    if(!prizes.includes(id)||owned(s,id)||!giftInfo(s).available)return false;
    previewGift(s.room,id);s.studyGifts.push(id);
    return true;
  }
  const copy=data=>JSON.parse(JSON.stringify(data));
  function day(now=new Date()){
    return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  }
  const startRoom=()=>({dress:'violet',hairstyle:'bob',hair:'pink',mat:'lilac',theme:'room',decoration:false,
    furniture:Object.fromEntries(['table','chair','cat','books'].map(id=>[id,pieces[id].slice(0,2)]))});
  function initial(){
    return {version:1,sound:true,reading:true,room:startRoom(),gifts:[],studyGifts:[],shop:StarShop.initial(),crownShop:CrownShop.initial(),daily:Daily.initial(),weekly:Weekly.initial(),monthly:Monthly.initial(),selected:'snack',runs:{},completed:{},stats:{},later:[],tracks:{},log:[],study:Study.initial()};
  }
  function rowsAllowed(s,story,sub){
    const gr=s.tracks[sub]||story.grade;
    return Object.values(topics).filter(t=>t.story.grade===gr&&t.subject===sub&&!s.later.includes(t.id));
  }
  function plan(s,storyId,today=day()){
    const story=byId[storyId];
    const menus=story.pairs.map(t=>rowsAllowed(s,story,t.subject));
    const missing=menus.findIndex(m=>!m.length);
    if(missing>=0) return {missing:story.pairs[missing].subject};
    const priority=t=>s.stats[t.id]?.due||'';
    const review=menus.flat().filter(t=>priority(t)&&priority(t)<today&&s.stats[t.id].last<today)
      .sort((a,b)=>priority(a).localeCompare(priority(b)))[0];
    const tasks=menus.map(menu=>{
      const recap=review&&review.subject===menu[0].subject;
      const current=menu.find(t=>t.story.id===story.id);
      const t=recap?review:current||menu.sort((a,b)=>(s.stats[a.id]?.count||0)-(s.stats[b.id]?.count||0))[0];
      return {id:t.id,review:!!recap||!!((s.stats[t.id]?.count||0)%2),recap:!!recap,
        tries:0,hint:false,status:'',value:'',packed:0};
    });
    return {pos:0,tasks};
  }
  function begin(s,id,today=day()){
    s.selected=id;
    if(!s.runs[id]){
      const run=plan(s,id,today);
      if(run.missing)return run;
      s.runs[id]=run;
    }
    return s.runs[id];
  }
  const question=task=>task.qid?Lessons.bank[task.qid]:topics[task.id][task.review?'review':'base'];
  const validInput=(task,value=task.value)=>{
    const item=question(task);
    return item.choices?item.choices.includes(value):/^\d{1,5}(?:\.\d{1,3})?$/.test(value);
  };
  function respond(s,task,action='check',today=day()){
    if(task.status)return task.status;
    const item=question(task);
    if(action==='check'){
      if(!validInput(task))return 'empty';
      const correct=item.choices?task.value===item.answer:Number(task.value)===Number(item.answer);
      if(!correct){
        task.tries++; task.miss=task.value; task.value='';
        return 'again';
      }
    }
    task.status=action==='skip'?'skip':action==='explain'?'explain':task.hint||task.tries?'help':'solo';
    delete task.miss;
    if(['solo','help'].includes(task.status)&&Daily.validDate(today)){
      const subject=task.qid?Lessons.byId[item.unitId].subject:topics[task.id].subject;
      const week=Weekly.progress(s.daily,today),month=Monthly.progress(s.daily,today);
      Daily.record(s,task,subject,today);
      Weekly.check(s,task,today,week);
      Monthly.check(s,task,today,month);
      Annual.check(s,task);
    }
    if(task.qid){Study.record(s.study,task,today);return task.status}
    const id=task.id;
    const old=s.stats[id]||{count:0,solo:0,due:''};
    if(task.status==='skip'){
      if(!s.later.includes(id))s.later.push(id);
      if(s.stats[id])s.stats[id].due='';
    }else{
      const solo=task.status==='solo';
      s.stats[id]={count:old.count+1,solo:old.solo+Number(solo),due:solo?'':old.due||today,last:today,status:task.status};
    }
    s.log.unshift({id,day:today,status:task.status,review:task.review,previous:old.status||''});
    s.log=s.log.slice(0,120);
    return task.status;
  }
  function equip(room,id,slot=kind(id)){
    if(slot==='decoration') room.decoration=true;
    else if(slot==='furniture')room.furniture[id]??=pieces[id].slice(0,2);
    else room[slot]=id;
  }
  // ごほうびを置く場合だけ、同じ位置で隠れてしまう家具を持ち物に戻す。
  // 手動で飾るときは重ねて置くこともできる。
  function previewGift(room,id){
    const hidden=[];
    if(pieces[id]&&!room.furniture[id]){
      const [x,y,w]=pieces[id];
      for(const [key,[u,v]] of Object.entries(room.furniture)){
        if(Math.abs(u-x)<(pieces[key][2]+w)*.32&&Math.abs(v-y)<17){
          delete room.furniture[key];hidden.push(key);
        }
      }
    }
    equip(room,id);
    return hidden;
  }
  function claim(s,id){
    const story=byId[s.selected],run=s.runs[s.selected];
    if(!run||run.pos!==4||run.tasks.some(t=>!t.status))return false;
    if(!story.prizes.includes(id)||(!owned(s,story.prizes[0])||!owned(s,story.prizes[1]))&&owned(s,id))return false;
    previewGift(s.room,id);
    if(!owned(s,id))s.gifts.push(id);
    s.completed[story.id]=(s.completed[story.id]||0)+1;
    delete s.runs[story.id];
    const same=stories.filter(t=>t.grade===story.grade);
    const i=same.indexOf(story);
    const queue=[...same.slice(i+1),...same.slice(0,i+1)];
    s.selected=(queue.find(t=>s.runs[t.id])||queue.find(t=>!s.completed[t.id])||queue.find(t=>t.prizes.some(x=>!owned(s,x)))||queue[0]).id;
    return true;
  }
  // 端末間で記録を持ち運ぶときは、既知の値だけを取り出す。
  function restore(raw){
    const d=JSON.parse(raw), s=initial();
    const ensure=value=>{if(!value)throw Error('記録の形式が合いません')};
    const has=(map,key)=>typeof key==='string'&&Object.hasOwn(map,key);
    const count=n=>Number.isSafeInteger(n)&&n>=0&&n<1e7;
    const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v);
    const status=v=>['solo','help','explain','skip'].includes(v);
    ensure(d?.version===1&&has(byId,d.selected)&&Array.isArray(d.gifts)&&Array.isArray(d.later));
    s.selected=d.selected;s.sound=d.sound!==false;s.reading=d.reading!==false;
    s.study=Study.restore(d.study,validInput);
    for(const [id,t] of Object.entries(d.stats)){
      ensure(has(topics,id)&&count(t.count)&&count(t.solo)&&date(t.last)&&(!t.due||date(t.due))&&status(t.status));
      s.stats[id]={count:t.count,solo:t.solo,last:t.last,due:t.due||'',status:t.status};
    }
    s.daily=Daily.restore(d.daily,s.study,s.stats);
    s.weekly=Weekly.restore(d.weekly,s.daily);
    s.monthly=Monthly.restore(d.monthly,s.daily);
    s.shop=StarShop.restore(d.shop,s.study,s.daily);
    s.crownShop=CrownShop.restore(d.crownShop,s.daily);
    ensure(d.studyGifts===undefined||Array.isArray(d.studyGifts));
    s.studyGifts=[...new Set((d.studyGifts||[]).filter(x=>prizes.includes(x)))];
    ensure(s.studyGifts.length<=Study.earnings(s.study).earned);
    s.gifts=[...new Set(d.gifts.filter(x=>has(rewards,x)))];
    s.later=[...new Set(d.later.filter(x=>has(topics,x)))];
    for(const k of subjectNames)if([3,4].includes(d.tracks?.[k]))s.tracks[k]=d.tracks[k];
    const r=d.room,hairstyle=r.hairstyle??'bob';
    ensure(hairstyles.includes(hairstyle)&&owned(s,hairstyle));
    ensure(outfits.includes(r.dress)&&hair.includes(r.hair)&&mats.includes(r.mat)&&owned(s,r.dress)&&owned(s,r.hair));
    const theme=themes.includes(r.theme)?r.theme:'room';
    ensure(owned(s,theme)&&owned(s,r.mat));
    s.room={dress:r.dress,hairstyle,hair:r.hair,mat:r.mat,theme,decoration:!!r.decoration&&owned(s,'garland'),furniture:{}};
    for(const [id,p] of Object.entries(r.furniture)){
      if(has(pieces,id)&&owned(s,id)&&Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100))s.room.furniture[id]=p;
    }
    for(const [id,n] of Object.entries(d.completed)){ensure(has(byId,id)&&count(n));s.completed[id]=n}
    for(const [id,run] of Object.entries(d.runs)){
      ensure(has(byId,id)&&count(run.pos)&&run.pos<=4&&Array.isArray(run.tasks)&&run.tasks.length===4);
      const tasks=run.tasks.map((t,i)=>{
        ensure(has(topics,t.id)&&topics[t.id].subject===byId[id].pairs[i].subject&&count(t.tries));
        ensure(t.status===''||status(t.status));
        ensure((i>=run.pos||!!t.status)&&(i<=run.pos||!t.status));
        const x={id:t.id,status:t.status,tries:t.tries,review:!!t.review,recap:!!t.recap,hint:!!t.hint,packed:count(t.packed)?Math.min(t.packed,4):0,value:''};
        if(typeof t.value==='string'&&(validInput(x,t.value)||/^\d{1,5}\.$/.test(t.value)))x.value=t.value;
        if(typeof t.miss==='string'&&validInput(x,t.miss))x.miss=t.miss;
        if(t.hintOpen)x.hintOpen=true;
        return x;
      });
      s.runs[id]={pos:run.pos,tasks};
    }
    s.log=d.log.slice(0,120).map(x=>{
      ensure(has(topics,x.id)&&date(x.day)&&status(x.status));
      return {id:x.id,day:x.day,status:x.status,review:!!x.review,previous:status(x.previous)?x.previous:''};
    });
    return s;
  }
  return {subjectNames,equipment,pieces,outfits,hairstyles,hair,mats,themes,rewards,studyPrizes,prizes,giftInfo,claimStudy,owned,kind,copy,day,startRoom,initial,plan,begin,question,validInput,respond,equip,previewGift,claim,restore};
})();
