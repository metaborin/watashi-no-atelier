const test=require('node:test');
const a=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {G,L,S,Regions,Japan,Diagrams}=require('../scripts/load.cjs');
const all=Object.values(L.bank);
const get=id=>L.byId[id].questions;
const copy=s=>G.restore(JSON.stringify(s));
function setGrade(s,id){
  const u=L.byId[id];s.grade=u.grade;s.subject=u.subject;
}
function solve(state,t,mode='solo'){
  if(mode==='help')t.hint=true;
  if(mode!=='explain')t.value=L.bank[t.qid].answer;
  return G.respond(state,t,mode==='explain'?'explain':'check','2026-12-18');
}
test('学年・教科別の内容項目を網羅し、単元名、活動、問題、選択肢がそろっている',()=>{
  const targets={
    国語:['知1 知2 知3 話 書 読','知1 知2 知3 話 書 読'],
    算数:['A1 A2 A3 A4 A5 A6 A7 A8 B1 C1 C2 D1','A1 A2 A3 A4 A5 A6 A7 A8 B1 B2 B3 B4 B5 C1 C2 D1'],
    理科:['A1 A2 A3 A4 A5 B1 B2','A1 A2 A3 B1 B2 B3 B4 B5'],
    社会:['社1 社2 社3 社4','社1 社2 社3 社4 社5']
  };
  const seen=new Set();
  for(const g of [3,4])for(const subject of G.subjectNames){
    const units=S.list(S.initial(),g,subject);
    a.deepEqual(new Set(units.flatMap(u=>u.areas)),new Set(targets[subject][g-3].split(' ')));
    a.equal(units.length,new Set(units.map(u=>u.name)).size);
    for(const u of units){
      a.ok(u.group&&u.activity&&u.name&&u.questions.length>=6,u.id);
      let prev=-1,streak=0;
      for(const q of u.questions){
        a.equal(q.unitId,u.id);
        a.equal(L.bank[q.id],q);
        a.ok(q.title&&q.hint&&q.why&&q.answer,q.id);
        a.doesNotMatch([q.title,q.note,q.hint,q.answer,q.why,...(q.choices||[])].join(' '),/undefined|NaN|Infinity|\d+\.\d{7,}|[|~]/);
        const signature=JSON.stringify([q.title,q.note,q.figure,q.choices?.slice().sort()]);
        a.ok(!seen.has(signature),'問題の重複 '+q.id);seen.add(signature);
        if(q.choices){
          a.ok(q.choices.length>=2&&q.choices.every(Boolean));
          a.equal(q.choices.length,new Set(q.choices).size,q.id);
          const slot=q.choices.indexOf(q.answer);
          a.ok(slot>=0,q.id);
          streak=slot===prev?streak+1:1;prev=slot;
          a.ok(streak<3,'同じ正答位置の連続 '+q.id);
        }else{
          a.ok(q.answer.length<=5&&G.validInput({qid:q.id},q.answer),q.id);
        }
        if(q.figure){
          const diagram=Diagrams.visual(q);
          a.match(diagram,/data-figure=/);
          a.doesNotMatch(diagram,/undefined|NaN|Infinity/);
        }
      }
    }
  }
  a.equal(L.units.length,146);a.equal(seen.size,2200);a.equal(seen.size,all.length);
});
test('配当表の200字・202字と各学年の読み・書き取りが一対一に対応する',()=>{
  // 配当表から独立に取得した文字集合をコード順に並べた照合値。
  const hashes=["436082f9596126c8681c1934727ea59f1968b85a12e38200566d987178b9984a","2ac5808d8c89465c843f5a0c06c6644d7a942d5a63d4240606318a1cd3a55d4e"];
  for(const g of [3,4]){
    const read=get(g+'-kanji-read'),write=get(g+'-kanji-write');
    a.equal(read.length,g===3?200:202);a.equal(write.length,read.length);
    const chars=read.map(q=>q.figure.char);
    a.equal(new Set(chars).size,read.length);
    a.equal(createHash('sha256').update(chars.sort().join('')).digest('hex'),hashes[g-3]);
    for(const [i,q] of read.entries()){
      const w=write[i];
      a.ok(q.noRuby&&w.noRuby);
      a.equal(q.answer,w.figure.yomi);
      a.match(q.answer,/^[ぁ-ゖー]+$/);
      a.equal(w.answer,q.figure.char);
      a.equal(w.figure.text.replace('□',w.answer),q.figure.text);
      a.ok(!w.figure.text.includes(w.answer));
    }
  }
  a.equal(new Set(all.filter(q=>q.figure?.type==='word').map(q=>q.figure.text)).size,402);
});
test('都道府県と庁舎の市区が47件ずつで、地図の印も対応する',()=>{
  const names='北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
  const cities='札幌 青森 盛岡 仙台 秋田 山形 福島 水戸 宇都宮 前橋 さいたま 千葉 新宿 横浜 新潟 富山 金沢 福井 甲府 長野 岐阜 静岡 名古屋 津 大津 京都 大阪 神戸 奈良 和歌山 鳥取 松江 岡山 広島 山口 徳島 高松 松山 高知 福岡 佐賀 長崎 熊本 大分 宮崎 鹿児島 那覇'.split(' ');
  a.equal(Japan.points.length,47);a.equal(Regions.places.length,47);
  a.equal(new Set(Japan.points.map(String)).size,47);
  for(const [i,p] of Regions.places.entries()){
    const [x,y]=Japan.points[i];a.ok(x>0&&x<2090&&y>0&&y<2600);
    a.equal(p.index,i);a.equal(p.name,names[i]);a.equal(p.city,cities[i]+(i===12?'区':'市'));
    for(const [id,answer] of [['4-p-pref',p.name],['4-p-capital',p.city]]){
      const q=get(id)[i];a.equal(q.answer,answer);a.equal(q.figure.index,i);a.ok(Regions.ruby[answer]);
    }
  }
});
test('計算式、時刻、図形、目盛り、グラフの正答を別計算で照合する',()=>{
  const checked=new Set();
  // 教材の生成式は使わず、表示する式の数字と演算子を四則の順で読み取る。
  function arithmetic(source){
    const tokens=source.match(/[\d.]+|[-+*/()]/g);
    let i=0;
    function value(){
      if(tokens[i]!=='(')return Number(tokens[i++]);
      i++;const n=add();a.equal(tokens[i++],')');return n;
    }
    function product(){
      let v=value();
      while(tokens[i]==='*'||tokens[i]==='/')v=tokens[i++]==='*'?v*value():v/value();
      return v;
    }
    function add(){
      let v=product();
      while(tokens[i]==='+'||tokens[i]==='-')v=tokens[i++]==='+'?v+product():v-product();
      return v;
    }
    const result=add();a.equal(i,tokens.length);return result;
  }
  for(const q of all.filter(q=>L.byId[q.unitId].subject==='算数')){
    const t=q.title.normalize('NFKC').replace(/ /g,'').replaceAll('−','-').replaceAll('÷','/').replaceAll('×','*');
    const f=q.figure;
    function equal(n){
      const expected=typeof n==='number'?String(+n.toFixed(5)):n;
      a.equal(q.answer,expected,q.id+' '+q.title);
      checked.add(q.id);
    }
    let bits;
    if(/^[\d()*/.+-]+=□$/.test(t))equal(arithmetic(t.slice(0,-2)));
    if((bits=t.match(/^(\d+)\/(\d+)([+-])(\d+)\/(\d+)=□\/(\d+)/))){
      a.equal(bits[2],bits[5]);a.equal(bits[5],bits[6]);
      equal(+bits[1]+(bits[3]==='+'?1:-1)*bits[4]);
    }
    if((bits=t.match(/^(\d+)\/(\d+)のあまりは/)))equal(+bits[1]%+bits[2]);
    if((bits=t.match(/^(\d+)\/(\d+)の答えは/)))equal(Math.floor(bits[1]/bits[2])+' あまり '+bits[1]%bits[2]);
    if((bits=t.match(/^(\d+)人が1台(\d+)人/)))equal(Math.ceil(bits[1]/bits[2]));
    if((bits=t.match(/^花が(\d+)本。(\d+)本ずつ/)))equal(Math.floor(bits[1]/bits[2]));
    if((bits=t.match(/^(\d+)mは(\d+)mの何倍/)))equal(bits[1]/bits[2]);
    if((bits=t.match(/^(\d+)cmは(\d+)cmの何倍/)))equal(bits[1]/bits[2]);
    if((bits=t.match(/^(\d+)cmの(\d+)倍は/)))equal(bits[1]*bits[2]);
    if((bits=t.match(/^もとの長さの(\d+)倍が(\d+)cm/)))equal(bits[2]/bits[1]);
    if((bits=t.match(/^(\d+)\*(\d+)=(\d+)\*□/)))equal(bits[1]*bits[2]/bits[3]);
    if((bits=t.match(/^(\d+)分(\d+)秒は何秒/)))equal(+bits[1]*60+Number(bits[2]));
    if((bits=t.match(/今は\d+時(\d+)分。(\d+)分前/)))equal((60+Number(bits[1])-bits[2])%60);
    if((bits=t.match(/^\d+時(\d+)分の(\d+)分後/)))equal((Number(bits[1])+Number(bits[2]))%60);
    if((bits=t.match(/^(\d+)このりんごを(\d+)人/)))equal(bits[1]/bits[2]);
    if((bits=t.match(/^折り紙(\d+)まいを1人に(\d+)まい/)))equal(bits[1]/bits[2]);
    if((bits=t.match(/^(\d+)km(\d+)mは何m/)))equal(bits[1]*1000+Number(bits[2]));
    if(t.startsWith('公園を通って')){
      const [first,second]=q.note.match(/\d+/g).map(Number);equal(first+second);
    }
    if((bits=t.match(/^(\d+)kg(\d+)gは何g/)))equal(bits[1]*1000+Number(bits[2]));
    if((bits=t.match(/^1目もり(\d+)gのはかりで、0から(\d+)目もり/)))equal(bits[1]*bits[2]);
    if((bits=t.match(/^(\d+)万は千が/)))equal(bits[1]*10);
    if((bits=t.match(/^(\d+)を(\d+)倍した数/)))equal(bits[1]*bits[2]);
    if((bits=t.match(/^(\d+)の10分の1は/)))equal(bits[1]/10);
    if((bits=t.match(/^0\.(0*1)を(\d+)こ集めた数/)))equal(bits[2]/(10**bits[1].length));
    if(t==='いちばん大きい数は?'&&q.choices.every(v=>Number.isFinite(+v)))equal(Math.max(...q.choices.map(Number)));
    if((bits=t.match(/^□([+-])(\d+)=(\d+)。/)))equal(+bits[3]+(bits[1]==='+'?-1:1)*bits[2]);
    if((bits=t.match(/^シールが□まい。(\d+)人に(\d+)まい/)))equal(bits[1]*bits[2]);
    if((bits=t.match(/^(\d+)兆は1億が/)))equal(bits[1]*10000);
    if((bits=t.match(/^(\d+)を四捨五入して、(百|千)の位/))){
      const unit=bits[2]==='百'?100:1000;equal(Math.round(bits[1]/unit)*unit);
    }
    if((bits=t.match(/^(\d+)\/(\d+)を帯分数で/))){
      const [_,p,d]=bits;equal(Math.floor(p/d)+'と '+(p%d)+'/'+d);
    }
    if((bits=t.match(/^(\d+)\/(\d+)と同じ大きさの分数/))){
      const matches=q.choices.filter(v=>{const [p,d]=v.split('/');return p*bits[2]===d*bits[1]});
      a.equal(matches.length,1);equal(matches[0]);
    }
    if((bits=t.match(/^1回転のうち、(\d+)度/)))equal(360-bits[1]);
    if((bits=t.match(/^たて(\d+)cm、横(\d+)cmの長方形から、1辺(\d+)cm/)))equal(bits[1]*bits[2]-bits[3]**2);
    if((bits=t.match(/^直径が(\d+)cmの円の半径/)))equal(bits[1]/2);
    if((bits=t.match(/^半径が(\d+)cmの円の直径/)))equal(bits[1]*2);
    if((bits=t.match(/^(\d+)兆(\d+)億/)))equal(String(bits[1]*1e12+bits[2]*1e8).replace(/^(\d)(\d{4})(\d{4})(\d{4})$/,'$1 $2 $3 $4'));
    if(!f)continue;
    switch(f.type){
      case 'clock':{
        const [,h,m]=t.match(/(\d+)時(\d+)分/);equal(60*(h-f.h)+(+m-f.min));break;
      }
      case 'angle':equal(f.a);break;
      case 'abacus':{
        const delta=t.match(/([\d.]+)を(足す|引く)/);
        equal(f.x+(delta?(delta[2]==='足す'?1:-1)*delta[1]:0));break;
      }
      case 'axis':{
        const n=f.start+(f.end-f.start)*f.index/f.parts;
        const denominator=t.match(/□\/(\d+)/);
        if(denominator)equal(Math.round(n*+denominator[1]));
        else if(!q.choices)equal(n);
        break;
      }
      case 'fbar':equal(f.a+'/'+f.b);break;
      case 'tape':equal(f.whole==='□'?f.left+' ＋ '+f.right+' ＝ □':'□ ＋ '+f.right+' ＝ '+f.whole);break;
      case 'shape':
        if(f.key==='rect')equal(f.x*f.y);
        if(f.key==='place')equal('（'+f.x+'、'+f.y+'）');
        if(f.key==='tri')equal(f.x===f.y?'正三角形':'二等辺三角形');
        break;
      case 'line':{
        const v=f.v;
        equal(t.startsWith('12時')?v[2]:t.startsWith('8時')?v[2]-v[0]:v[3]-v[4]);break;
      }
      case 'bars':{
        const [m,x,w]=f.v.map(n=>n*f.scale);
        equal(t.startsWith('火')?x-w:t.includes('合わせて')?m+w:m);break;
      }
      case 'pairChart':{
        const i=f.bar?'月火水'.indexOf(t[0]):(+t.match(/(\d+)時/)[1]-8)/2;
        a.ok(i>=0&&i<f.a.length);
        const x=f.a[i]*f.scale+f.base,y=f.b[i]*f.scale+f.base;
        equal(t.includes('ちがい')?Math.abs(x-y):t.includes(f.names[0])?x:y);break;
      }
      case 'table':{
        if(q.unitId.endsWith('-ratio')){
          const [a1,a2,b1,b2]=f.data.flatMap(row=>row.slice(1).map(v=>parseInt(v.normalize('NFKC'),10)));
          const x=a2/a1,y=b2/b1;equal(x===y?'同じ':x>y?'Ａ':'Ｂ');
        }
        if(q.unitId.endsWith('-change')){
          const [,v,w,z]=f.data[0];a.equal(w-v,z-w);equal(2*z-w);
        }
        if(q.unitId.endsWith('-table')){
          const [[,both,dog],[,cat,neither]]=f.data;
          equal(t.startsWith('犬も')?both:t.startsWith('犬が')?both+dog:t.startsWith('ねこだけ')?cat:both+dog+cat+neither);
        }
        break;
      }
    }
  }
  a.ok(checked.size>=550,'checked '+checked.size);
  console.log(checked.size+'件の算数の正答を別計算で確認');
});
test('全問の入力、誤答、ヒント、二重採点防止、復習、全記録の再読み込み',()=>{
  let state=G.initial();
  for(const u of L.units){
    const s=state.study;setGrade(s,u.id);
    const run=S.begin(s,u.id,'all');
    a.deepEqual(run.tasks.map(t=>t.qid),u.questions.map(q=>q.id));
    const first=run.tasks[0],q0=L.bank[first.qid];
    const order=q0.choices?S.order(s,q0):null;
    let last;
    for(const t of run.tasks){
      const q=G.question(t);a.equal(G.respond(state,t),'empty');
      t.value=q.choices?q.choices.find(v=>v!==q.answer):q.answer==='0'?'1':'0';
      a.equal(G.respond(state,t),'again',q.id);a.equal(t.value,'');
      a.equal(solve(state,t),'help',q.id);a.equal(solve(state,t),'help',q.id);
      a.equal(s.stats[q.id].count,1);a.equal(s.stats[q.id].solo,0);
      last=S.advance(s);
    }
    if(order)a.notDeepEqual(S.order(s,q0),order);
    a.ok(last);a.equal(S.counts(s,[u]).review,u.questions.length);
    S.retry(s,last);
    state=copy(state);
    for(const t of S.active(state.study).tasks){a.equal(solve(state,t),'solo');S.advance(state.study)}
    a.equal(S.counts(state.study,[u]).review,0);
    a.equal(S.counts(state.study,[u]).clear,true);
  }
  a.equal(S.counts(state.study,L.units).solo,all.length);
  a.ok(Buffer.byteLength(JSON.stringify(state))<1500000);
  a.deepEqual(copy(state),state);
  a.deepEqual(state.stats,{});a.equal(state.log.length,0);
});
test('５問・10問・全問・１問が学年・選択単元から外れず、未出題を先に出す',()=>{
  for(const u of L.units){
    const state=G.initial(),s=state.study;setGrade(s,u.id);
    let n=0;const visited=new Set();
    while(n<u.questions.length){
      const size=n%2?10:5;
      const r=S.begin(s,u.id,'next',size);
      a.equal(r.tasks.length,Math.min(size,u.questions.length-n));
      for(const t of r.tasks){
        a.equal(L.bank[t.qid].unitId,u.id);a.ok(!visited.has(t.qid));
        visited.add(t.qid);solve(state,t);S.advance(s);n++;
      }
    }
    a.equal(visited.size,u.questions.length);
    a.equal(S.choose(s,u.id,'next')[0],u.questions[0]);
    const id=u.questions.at(-1).id;
    a.equal(S.begin(s,u.id,'from',1,id).tasks[0].qid,id);
    a.equal(S.begin(s,u.id,'all'),null,'途中の記録を上書きしない');
    a.ok(S.resume(s,u.id));
  }
});
test('教科おまかせで単元を分散する。お休み中の単元と他学年を出さない',()=>{
  for(const grade of [3,4])for(const subject of G.subjectNames){
    const s=S.initial();s.grade=grade;s.subject=subject;
    const source=S.list(s);s.paused.push(source[0].id);
    const r=S.begin(s,'','next',10);
    const groups=r.tasks.map(t=>L.byId[L.bank[t.qid].unitId]);
    a.equal(groups.length,10);
    a.equal(new Set(groups).size,Math.min(10,source.length-1));
    a.ok(groups.every(u=>u.subject===subject&&u.grade===grade&&u.id!==source[0].id));
    a.equal(S.choose(s,source[0].id).length,0);
    s.paused=source.map(u=>u.id);
    a.deepEqual(S.choose(s),[]);
  }
});
test('お話と複数単元の並行学習、説明だけを見た場合、復習の対象と解除',()=>{
  const state=G.initial(),s=state.study;
  const story=G.begin(state,'snack');story.tasks[0].hint=true;
  const r=S.begin(s,'3-m-decimal');const t=r.tasks[0];t.value='0.';
  setGrade(s,'4-s-body');
  const second=S.begin(s,'4-s-body');
  solve(state,second.tasks[0],'explain');S.advance(s);
  a.equal(S.counts(s,[L.byId[second.id]]).correct,0);
  const restored=copy(state);
  a.deepEqual(restored.runs.snack,story);a.equal(restored.study.runs[r.id].tasks[0].value,'0.');
  a.equal(S.choose(s,'','review').length,1);
  while(S.active(s)===second){solve(state,second.tasks[second.pos]);S.advance(s)}
  const review=S.begin(s,'','review');a.equal(review.tasks.length,1);
  a.equal(review.tasks[0].qid,second.tasks[0].qid);
  solve(state,review.tasks[0]);S.advance(s);a.deepEqual(S.choose(s,'','review'),[]);
  a.equal(S.active(s),r);a.ok(S.resume(s,r.id));a.equal(s.grade,3);a.equal(s.subject,'算数');
  a.equal(S.resume(s,'toString'),false);
});
test('旧版からの移行と、改変された学習記録の検査',()=>{
  const legacy=G.initial();delete legacy.study;
  legacy.room.dress='mint';G.begin(legacy,'snack');
  const state=copy(legacy);a.deepEqual(state.study,S.initial());
  a.deepEqual(state.room,legacy.room);a.deepEqual(state.runs,legacy.runs);
  const r=S.begin(state.study,'3-m-times');
  const bad=f=>{const x=G.copy(state);f(x.study,x.study.runs[r.id]);a.throws(()=>copy(x))};
  bad(s=>s.current='constructor');bad(s=>s.grade=8);
  bad((s,r)=>r.tasks[0].qid='<img>');bad((s,r)=>r.tasks[0].qid='4-s-body-1');
  bad((s,r)=>r.tasks[1].qid=r.tasks[0].qid);bad((s,r)=>r.pos=1);
  bad((s,r)=>r.tasks[2].status='solo');
  bad(s=>s.stats['3-m-times-0']={status:'solo',count:0,correct:0,solo:20,last:1});
  bad(s=>s.log=[{qid:'bad',status:'solo',day:'2026-01-01'}]);
  r.tasks[0].value='<script>';a.equal(S.active(copy(state).study).tasks[0].value,'');
});
