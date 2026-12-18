// 今日の目標、れんぞくスタンプとカレンダー。得点の計算は Daily に集約。
function DailyView({btn,icon,shopLink}){
  const names=['日','月','火','水','木','金','土'];
  const calendarIcon=`<svg class="daily-icon" aria-hidden="true" viewBox="0 0 60 60" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#7d4d58" stroke-width="2.1" transform="rotate(-5 30 30)">
      <rect fill="#f8b6a1" x="6" y="12" width="47" height="42" rx="8"/>
      <rect fill="#fffcf0" x="6" y="9" width="47" height="42" rx="8"/>
      <path d="M6 22v-5a8 8 0 0 1 8-8h31a8 8 0 0 1 8 8v5Z" fill="#f6929a"/>
      <rect x="15" y="4" width="6" height="12" rx="3" fill="#b2dfce"/><rect x="38" y="4" width="6" height="12" rx="3" fill="#b2dfce"/>
      <path d="m17 36 7 6 16-13" fill="none" stroke="#389079" stroke-width="5"/>
    </g>
    <path d="m48 33 3.6 7.2 7.1 1.1-5 5.3 1.3 7.6-7-3.7-7 3.7 1.3-7.6-5.3-5.3 7.4-1.1Z" fill="#ffdf64" stroke="#ac652c" stroke-width="2"/>
  </svg>`;
  const bloom=`<svg class="bloom" aria-hidden="true" viewBox="0 0 58 58">
    <path d="M28 16Q29 3 42 4q1 11-14 12" fill="#8dce9e" stroke="#44875c" stroke-width="2"/>
    <path d="M29 16Q27 5 13 6q1 11 16 10" fill="#cde89d" stroke="#44875c" stroke-width="2"/>
    <path d="M29 18c7-9 20-3 17 7 11 4 7 18-2 17-2 11-13 11-16 5-6 8-19 4-16-7C1 37 4 25 13 24c-3-8 11-15 16-6Z" fill="var(--petals,#ff9cae)" stroke="var(--outline,#ba5672)" stroke-width="2"/>
    <circle cx="29" cy="32" r="12" fill="#ffdd7c" stroke="#ca783e" stroke-width="1.6"/>
    <g stroke="#8a4a31" stroke-linecap="round" stroke-width="2" fill="none"><path d="M24 30v1m10-1v1m-8 3q3 4 6 0"/></g>
  </svg>`;
  const stamp=n=>bloom.replace('class="bloom"',`class="bloom shade-${(n-1)%7+1}"`);
  const sun=`<svg class="stamp-sun" aria-hidden="true" viewBox="0 0 60 60">
    <path d="M30 4 37 18 54 21 42 33 45 50 30 42 15 50 18 33 6 21 23 18Z" fill="#ffdc60" stroke="#ce7f2c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M24 26v2m12-2v2m-9 4q3 4 6 0" fill="none" stroke="#865032" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="21" cy="32" r="2.4" fill="#fb9678"/><circle cx="39" cy="32" r="2.4" fill="#fb9678"/>
  </svg>`;
  const coin=(n,size=20)=>`<span class="coin">${icon('star',size)}＋${n}</span>`;
  const dateText=day=>`${Number(day.slice(5,7))}月${Number(day.slice(8))}日`;
  const status=s=>Daily.status(s,Game.day());
  function entry(s){
    const d=status(s),finished=d.done===3;
    const hint=finished?`今日の ボーナス　星${d.stars}こ！`:!d.tasks[2].done?`今日は ${d.focus}で 星をあつめよう`:`あと ${5-d.correct}もんで 全部クリア！`;
    const run=d.streak?`${d.stamped?'':'<small>きのうまで</small>'}<span>${d.streak===1?'１日目':d.streak+'日れんぞく'}</span>`:'まずは１もん';
    return btn('daily',`${calendarIcon}<span class="day-summary"><strong>今日のミッション <em>${d.done}/3</em></strong><small>${hint}</small></span>
      <span class="day-dots" aria-hidden="true">${d.tasks.map(m=>`<i class="${m.done?'lit':''}">${m.done?sun:icon('star',23)}</i>`).join('')}</span>
      <span class="run-tag">${d.stamped?stamp(d.streak):''}${run}</span>${icon('right',19)}`,'daily-entry'+(finished?' complete':''));
  }
  function progress(s){
    const d=status(s);
    return btn('daily',`${calendarIcon}<b>今日のミッション ${d.done}/3</b><small>${d.stars?`ボーナス ${coin(d.stars,17)}`:`日がわり・${d.focus}`}</small>${icon('right',16)}`,'daily-progress');
  }
  function notice(t){
    const gift=Daily.notice(t);
    if(!gift)return '';
    const title=gift.complete?'ミッション ぜんぶクリア！':gift.ids.length>1?'ミッション ２つクリア！':
      gift.ids[0]==='focus'?gift.focus+'のミッション！':'ミッションクリア！';
    return `<div class="day-award${gift.complete?' all-clear':''}"><span>${sun}${title}${coin(gift.mission,18)}</span>
      ${gift.streak?`<span>${stamp(gift.streak)}${gift.bonus?gift.streak+'日れんぞく！'+coin(gift.bonus,18):'今日の スタンプ！'}</span>`:''}</div>`;
  }
  function taskRow(d,m,index){
    const titles={start:'１もん 正解しよう',five:'５もん 正解しよう',focus:`${d.focus}で １もん 正解しよう`};
    return `<li class="mission ${m.done?'complete':''}">
      <span class="task-order">${m.done?icon('check',20):index+1}</span>
      <div><small>${m.id==='focus'?'日がわり':m.id==='start'?'はじめの一歩':'こつこつ'}</small>
        <h3>${titles[m.id]}</h3>
        <div class="day-meter"><span><i style="width:${100*Math.min(m.goal,m.value)/m.goal}%"></i></span>${m.done?'できた！':Math.min(m.goal,m.value)+' / '+m.goal}</div>
      </div>
      <span class="task-star">${coin(m.stars)}${m.done?'<small>もらったよ</small>':''}</span></li>`;
  }
  function streak(d){
    const start=Math.floor(Math.max(0,d.streak-(d.stamped?1:0))/7)*7+1;
    const marked=d.stamped?d.streak:d.streak+1;
    const lead=d.stamped?`あしたも １もん 正解で ${coin(d.next,17)}`:
      d.streak?`今日は １もん 正解で ${d.streak+1}日れんぞく ${coin(d.next,17)}`:'１もん 正解して スタンプを もらおう！';
    return `<section class="streak-board day-card">
      <div class="run-title"><h2>${stamp(d.streak||1)}${d.streak===1?(d.stamped?'スタンプ １日目':'きのうは １日目'):d.streak?`${d.stamped?'':'きのうまで '}${d.streak}日れんぞく`:'れんぞくスタンプ'}</h2><span>さいこう ${d.best}日</span></div>
      <ol class="stamp-row">${Array.from({length:7},(_,i)=>{
        const n=start+i,done=n<=d.streak,amount=Daily.streakPrize(n);
        return `<li class="${done?'stamped':''} ${n===marked?'mark-now':''}" ${n===marked?'aria-current="date"':''}>
          <small>${n}日</small><i>${done?stamp(n):icon('star',20)}</i>
          ${amount?coin(amount,14):'<span class="start-stamp">始まり</span>'}</li>`;
      }).join('')}</ol>
      <p>${lead}</p>
    </section>`;
  }
  function shiftMonth(ym,offset){
    const [y,m]=ym.split('-').map(Number);
    return new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7);
  }
  function calendar(d,ym,picked){
    const first=ym+'-01',last=shiftMonth(ym,1)+'-01';
    const count=Daily.ordinal(last)-Daily.ordinal(first);
    const offset=new Date(first+'T00:00:00Z').getUTCDay();
    const attended=d.dates.filter(day=>day.startsWith(ym));
    const day=picked||attended.at(-1)||d.day;
    const note=d.history[day];
    return `<section class="day-card month" aria-label="学習カレンダー">
      <div class="month-top">${btn('monthMove',icon('back',18),'month-arrow','-1','aria-label="前の月" '+(ym<=d.day.slice(0,7)&&(!d.dates.length||first<=d.dates[0])?'disabled':''))}
        <h2>${ym.slice(0,4)}年 ${Number(ym.slice(5))}月</h2>
        ${btn('monthMove',icon('right',18),'month-arrow','1','aria-label="次の月" '+(ym>=d.day.slice(0,7)?'disabled':''))}</div>
      <div class="month-grid">
        ${names.map(n=>`<small>${n}</small>`).join('')}
        ${'<span></span>'.repeat(offset)}
        ${Array.from({length:count},(_,i)=>{
          const key=ym+'-'+String(i+1).padStart(2,'0'),row=d.history[key],today=key===d.day;
          const mark=`<span>${i+1}</span>${row?(row.done===3?sun:stamp(row.streak)):''}`;
          const cls='calendar-day'+(today?' is-today':'')+(key===day&&row?' is-picked':'');
          return row?btn('dayInfo',mark,cls,key,`aria-label="${dateText(key)}　${row.correct}問正解　ボーナス 星${row.stars}こ" aria-pressed="${key===day}"`):
            `<span class="${cls}">${mark}</span>`;
        }).join('')}
      </div>
      <div class="calendar-detail" aria-live="polite">
        <p>${attended.length&&note&&day.startsWith(ym)?`${dateText(day)}　${note.correct}もん正解　ボーナス ${coin(note.stars,15)}`:'学習した日に しるしが つくよ'}</p>
        <span>${bloom} 学習した日　${sun} ３つクリア</span><b>${Number(ym.slice(5))}月は ${attended.length}日</b>
      </div>
    </section>`;
  }
  function page(s,ym,picked){
    const d=status(s),study=s.study;
    const course=Study.list(study,study.grade,d.focus);
    const key=study.grade+'-mix-'+d.focus;
    const ongoing=study.runs[key],grade=study.grade;
    const canResume=ongoing&&ongoing.tasks.every(t=>!study.paused.includes(Lessons.bank[t.qid].unitId));
    const count=Study.counts(study,course);
    const size=Math.min(5,count.total-count.done||count.total);
    const launch=canResume?d.focus+'の つづきから':ongoing?d.focus+'の単元へ':`${d.focus}・${size}もんを とく`;
    const summary=d.done===3?'ぜんぶ クリア！':d.done?'あと '+(3-d.done)+'つ！':'きょうの ３つ';
    return `<section class="daily-page">
      <div class="day-title"><h1>${calendarIcon} 今日のミッション</h1><time datetime="${d.day}">${dateText(d.day)}（${names[new Date(d.day+'T00:00:00Z').getUTCDay()]}）</time></div>
      <div class="daily-columns">
        <section class="mission-book day-card">
          <div class="mission-score"><div>${sun}<h2>${summary}</h2></div><span>今日のボーナス ${coin(d.stars,21)}</span></div>
          <ol class="mission-list">${d.tasks.map((m,i)=>taskRow(d,m,i)).join('')}</ol>
          <p class="mission-explain">${course.length?'お話でも れんしゅうでも OK！<wbr> ヒントを つかっても 星が もらえるよ。':`${grade}年生の${d.focus}は お休み中だよ。お話や ほかの学年でも OK！`}</p>
          <div class="day-start">
            ${course.length?btn('dailyStart',`<span>${grade}年生</span>${launch}${icon('arrow',19)}`,'primary',d.day):''}
            ${btn('study',icon('book',19)+'教科・単元をえらぶ','plain')}
          </div>
          ${shopLink(s)}
        </section>
        <div class="day-history">
          ${streak(d)}
          ${calendar(d,ym||d.day.slice(0,7),picked)}
        </div>
      </div>
      <p class="day-rules">２日目からは 毎日 星１こ。<wbr>スタンプの ３つ目は 星３こ、７つ目は 星７こ！<wbr> お休みしても、集めた星は のこるよ。</p>
    </section>`;
  }
  function parent(s){
    const d=status(s);
    return `<h3>毎日の学習</h3>
      <div class="stats"><div><b>${d.done} / 3</b>今日の達成</div><div><b>${d.streak}日</b>${d.stamped?'今日':'昨日'}までの連続</div>
        <div><b>${d.best}日</b>最長記録</div></div>
      <p>学習日数 ${d.dates.length}日　今日のボーナス ${d.stars}個　ボーナス累計 ${d.total.toLocaleString('ja-JP')}個</p>
      <p class="fine">端末の日付で、お話と単元練習の正解を合算します。１問で星１個、５問で２個、日替わり教科の１問で２個。連続２日目から毎日１個、７日周期の３日目は３個、７日目は７個です。ボーナスはお店で自動的に使えるようになり、単元の正解数には加算されません。</p>`;
  }
  return {entry,progress,notice,page,parent,shiftMonth};
}
