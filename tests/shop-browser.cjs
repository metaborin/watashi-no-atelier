// 星のお店を配布版HTMLで操作する。通信を遮断し、テストごとにブラウザの記録を分離。
const {chromium}=require('playwright');
const a=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {L,G,S,Shop}=require('../scripts/load.cjs');
const root=path.resolve(__dirname,'..'),shots=path.join(root,'tmp','play');
const url=pathToFileURL(path.join(root,'わたしのアトリエ.html')).href;
const key='watashi.ato1.slot1',errors=[];
fs.mkdirSync(shots,{recursive:true});
function seed(n,complete=false){
  const s=G.initial(),id='3-kanji-read';
  s.study.subject='国語';
  for(let i=0;i<n;i++){
    const t=S.begin(s.study,id,'from',1,L.byId[id].questions[i%200].id).tasks[0];
    t.value=G.question(t).answer;G.respond(s,t);S.advance(s.study);
  }
  s.study.subject='算数';
  delete s.daily; // 旧版の記録と同じく、指定した正解数がちょうど初期残高になるようにする。
  if(complete){
    for(const k of G.prizes)a.ok(G.claimStudy(s,k));
    s.room=G.startRoom();s.room.dress='overalls';s.room.hairstyle='pony';s.room.hair='daisy';
    s.room.furniture={bed:[74,94],trophy:[52,96],easel:[13,88]};
  }
  return s;
}
async function setup(browser,width,height,context=null){
  const touch=width<821;
  const p=context?await context.newPage():await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce',hasTouch:touch,acceptDownloads:true}); require('./open-first-slot.cjs')(p);
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(url);
  const target=(act,id)=>p.locator(`button[data-do="${act}"]`+(id===undefined?'':`[data-id="${id}"]`)+':visible').first();
  const click=(act,id)=>touch?target(act,id).tap():target(act,id).click();
  const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const load=async s=>{await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,s]);await p.reload();a.equal(await p.locator('#storage-error').isVisible(),false,'fixture restore')};
  const shot=(id,fullPage=true)=>p.screenshot({path:path.join(shots,'shop-'+id+'.png'),fullPage});
  const current=async()=>{const s=await state(),r=S.active(s.study);return L.bank[r.tasks[r.pos].qid]};
  const correct=async()=>{
    const q=await current();
    if(q.choices)await click('answer',q.choices.indexOf(q.answer));
    else{for(const d of q.answer)await click('digit',d);await click('check')}
    await p.locator('.feedback.yay').waitFor();
  };
  return {p,click,target,state,load,shot,correct};
}
async function learning(browser){
  const {p,click,target,state,correct,shot}=await setup(browser,390,844);
  await p.clock.setFixedTime(new Date(2026,11,18,12)); // この日の日替わりは算数
  await p.goto(url+'#shop');await click('shopTab','hairstyle');await click('tryProduct','topknot');
  a.equal(await target('checkout').count(),0);
  a.ok((await p.locator('.product-name small').innerText()).includes('10こ'));
  await click('wish');a.equal((await state()).shop.goal,'topknot');
  await p.reload();a.equal(await target('tryProduct','topknot').getAttribute('aria-pressed'),'true');
  await click('earnStars');await p.locator('.with-goal').waitFor();
  await shot('goal-start',false);
  await click('unit','3-m-times');await click('studyBegin','next-5');
  for(let i=0;i<5;i++){
    if(!i)await click('hint');await correct();
    if(i<4)await click('next');
  }
  a.equal(Shop.wallet(await state()).balance,10);
  await p.locator('.ready-goal').tap();a.ok(await target('checkout').count());
  await click('affordable');a.equal(await p.locator('.goods').count(),2);
  await click('checkout');await shot('check-5',false);await p.locator('dialog[open] .confirm [data-do=close]').tap();
  a.equal(Shop.wallet(await state()).balance,10);a.equal((await state()).room.hairstyle,'bob');
  await click('checkout');await click('buy','topknot');
  await p.locator('.market-done').waitFor();
  const s=await state();
  a.equal(s.room.hairstyle,'topknot');a.equal(s.shop.goal,'');
  a.equal(Shop.wallet(s).balance,0);a.equal(G.giftInfo(s).available,1);
  await click('shopBack');await click('next');await p.locator('.study-done').waitFor();
  await click('gifts');await click('tryGift','baker');await click('claimStudy');await click('giftBack');
  await click('home');await p.reload();await click('shopBack');
  a.deepEqual((await state()).shop.bought,['topknot']);a.deepEqual((await state()).studyGifts,['baker']);
  await click('dress');await click('section','hairstyle');
  await click('equip','bob');await click('equip','topknot');
  a.equal(Shop.wallet(await state()).balance,0);
  console.log('Goal, 5 correct answers, hint, exact balance, cancel, return to same answer, gift and reload OK');
  await p.close();
}
async function afterRewards(browser){
  const {p,click,target,state,load,shot}=await setup(browser,1280,850);
  const legacy=seed(147,true);delete legacy.shop;
  await load(legacy);await p.locator('.shop-door').waitFor();
  a.equal(await p.locator('.shop-door .coin').innerText(),'147');
  await click('shop');await click('tryProduct','rainbow');
  await click('wish');await shot('main');
  a.deepEqual((await state()).room,legacy.room);
  await click('shopTab','furniture');await click('tryProduct','carousel');
  await shot('carousel');await click('checkout');
  a.ok((await p.locator('dialog[open] .away-note').innerText()).includes('いちごベッド'));
  await p.keyboard.press('Escape');a.deepEqual((await state()).room,legacy.room);
  await click('shopBack');await click('shop');
  a.equal(await target('tryProduct','rainbow').getAttribute('aria-pressed'),'true');
  await click('checkout');await shot('bill',false);
  a.deepEqual(await p.locator('.checkout-sum .coin').allInnerTexts(),['147','80','67']);
  await click('buy','rainbow');await shot('received');await click('shopBack');
  a.equal(await p.locator('.trophy-plate').innerText(),'147');
  await click('dress');await click('section','hairstyle');await click('equip','rose');
  await click('checkout');await click('buy','rose');await click('shopBack');
  a.equal((await state()).room.hairstyle,'rose');a.equal((await state()).room.hair,'daisy');
  await click('undo');a.equal((await state()).room.hairstyle,'pony');
  await click('equip','rose');a.equal(Shop.wallet(await state()).balance,12);
  await click('home');await click('shop');await click('shopTab','furniture');
  await click('tryProduct','train');await click('checkout');await click('buy','train');
  await click('editProduct');await click('rotate');await click('undo');await click('home');
  await p.reload();const s=await state();
  a.equal(Shop.wallet(s).balance,2);a.equal(G.giftInfo(s).complete,true);a.ok(s.room.furniture.train);
  await click('shop');await click('wallet');
  a.deepEqual(await p.locator('.checkout-sum .coin').allInnerTexts(),['147','145','2']);
  a.equal(await p.locator('.shop-list button').count(),3);
  await click('shop','rainbow');a.equal(await target('checkout').count(),0);
  await click('useProduct');a.deepEqual((await state()).shop.bought,['rainbow','rose','train']);
  await click('parent');await click('parentTab','data');
  const [file]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const json=fs.readFileSync(await file.path());a.deepEqual(G.restore(json.toString()),s);
  await load(G.initial());await click('parent');await click('parentTab','data');p.once('dialog',d=>d.accept());
  await p.locator('#take-in').setInputFiles({name:'shop.json',mimeType:'application/json',buffer:json});
  await p.locator('#overlay').waitFor({state:'hidden'});
  a.deepEqual(await state(),s);await p.close();
  console.log('Old stars, complete prizes, three categories, receipt, trophy, closet, restore and undo OK');
}
async function twoTabs(browser){
  const context=await browser.newContext({offline:true,viewport:{width:1080,height:830},reducedMotion:'reduce'});
  const x=await setup(browser,1080,830,context);
  await x.load(seed(25));
  const y=await setup(browser,1080,830,x.p.context());
  for(const page of [x,y]){
    await page.click('shop');await page.click('tryProduct','lemon');await page.click('checkout');
  }
  await x.click('buy','lemon');
  await y.p.locator('#overlay').waitFor({state:'hidden'});
  await y.p.locator('[data-do=useProduct]').waitFor();
  a.equal(await y.p.locator('.wallet .coin').innerText(),'10');
  a.deepEqual((await y.state()).shop.bought,['lemon']);
  await y.click('tryProduct','panda');await y.click('checkout');await y.click('buy','panda');
  await x.p.locator('.store').waitFor();
  a.equal(await x.p.locator('.wallet .coin').innerText(),'0');
  a.deepEqual((await x.state()).shop.bought,['lemon','panda']);
  await context.close();
  console.log('Second tab refreshes the balance and closes stale checkout');
}
async function everyItem(browser){
  const {p,load,state,click,shot}=await setup(browser,1180,840);
  const s=seed(2200,true);
  await load(s);await click('shop');
  const report=await p.evaluate(({items,key})=>{
    const bad=[];
    function press(act,id){
      const el=document.querySelector('#app [data-do="'+act+'"]'+(id?'[data-id="'+id+'"]':''))||
        document.querySelector('dialog[open] [data-do="'+act+'"]');
      if(!el||el.disabled)throw Error('Missing '+act+' '+id);
      el.click();return el;
    }
    for(const [k,id] of Object.keys(items).entries()){
      const v=items[id],old=JSON.parse(localStorage.getItem(key));
      if(!document.querySelector('#app .goods[data-id="'+id+'"]'))press('shopTab',v.category);
      press('tryProduct',id);
      const marker=v.category==='furniture'?'[data-prop="'+id+'"]':v.category==='hairstyle'?'.cut-'+id+' .face-layer':'.outfit-layer';
      const sprite=document.querySelector('.fitting .scene '+marker);
      if(!sprite||sprite.getBoundingClientRect().height<10)bad.push('preview '+id);
      if(JSON.stringify(old.room)!==JSON.stringify(JSON.parse(localStorage.getItem(key)).room))bad.push('preview changed room '+id);
      press('checkout');const confirm=press('buy',id);confirm.click();
      const now=JSON.parse(localStorage.getItem(key));
      if(now.shop.bought.length!==k+1||now.shop.bought.at(-1)!==id)bad.push('ownership '+id);
      if(v.category==='furniture'?!now.room.furniture[id]:now.room[v.category]!==id)bad.push('apply '+id);
      if(!document.querySelector('.market-done'))bad.push('finish '+id);
      press('shop',id);
    }
    return bad;
  },{items:Shop.items,key});
  a.deepEqual(report,[]);await p.reload();
  a.deepEqual((await state()).shop.bought,Shop.ids);
  a.equal(Shop.wallet(await state()).balance,2200-Object.values(Shop.items).reduce((n,v)=>n+v.price,0));
  await click('shop');await click('wallet');
  a.equal(await p.locator('.shop-list button').count(),42);
  await click('close');await click('shopBack');await click('decorate');
  await p.evaluate(ids=>{
    const press=(act,id)=>document.querySelector('#app [data-do="'+act+'"]'+(id?'[data-id="'+id+'"]':'')).click();
    for(const id of ids){
      press('equip',id);press('rotate');press('undo');press('equip',id);press('remove');
    }
  },Shop.categories.furniture);
  await click('equip','icecart');await click('equip','unicorn');await click('equip','trophy');
  await click('home');await click('dress');await click('equip','rainbow');await click('section','hairstyle');
  await click('equip','lavender');await click('home');await p.reload();await shot('all');
  const after=await state();
  a.equal(after.room.hairstyle,'lavender');
  a.equal(after.room.dress,'rainbow');
  a.equal(after.shop.bought.length,42);a.equal(G.giftInfo(after).correct,2200);
  a.ok(after.room.furniture.icecart);
  await p.close();console.log('All 42 products, double-click, wardrobe and all furniture controls OK');
}
async function layouts(browser){
  const {p,load,shot}=await setup(browser,1280,850);
  const s=seed(2200,true);s.shop.goal='cloudbed';a.equal(Shop.buy(s,'topknot'),true);s.room.hairstyle='topknot';s.room.hair='pink';
  await load(s);
  const check=async(label)=>{
    const issues=await p.evaluate(()=>{
      const bad=[],w=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>w+1)bad.push('window width');
      for(const el of document.querySelectorAll('#app button,.scene-menu,.shop-editor,.product-name,.shop-shelf,.coin,.wallet,.market-top,.product-buy,.stock-row,.shop-link,.face-layer,.goods b,dialog[open] .checkout-sum,dialog[open] .confirm')){
        if(!el.getClientRects().length)continue;
        const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>w+1||r.width<2||r.height<2)bad.push([el.className,'bounds',r.left,r.right,w]);
        if(el.matches('.shop-door,.wallet,.product-name,.product-buy,.stock-row,.goods,.goods b,.shop-link,.confirm,.checkout-sum,.coin')&&el.scrollWidth>el.clientWidth+3)bad.push([el.className,'overflow',el.scrollWidth,el.clientWidth]);
        if(el.matches('.face-layer')&&r.top<el.closest('.scene').getBoundingClientRect().top-1)bad.push(['hair clipped',r.top]);
      }
      const story=document.querySelector('.story-switch'),shop=document.querySelector('.shop-door');
      if(shop&&story&&shop.getBoundingClientRect().left<story.getBoundingClientRect().right-1)bad.push('story overlaps shop');
      return bad;
    });
    if(issues.length)errors.push({label,issues:issues.slice(0,5)});
  };
  const press=(act,id)=>p.evaluate(([act,id])=>{
    const b=document.querySelector('#app button[data-do="'+act+'"]'+(id?'[data-id="'+id+'"]':''));
    if(!b||b.disabled)throw Error('Missing '+act+' '+id);b.click();
  },[act,id]);
  for(const [w,h] of [[320,568],[360,720],[390,844],[430,932],[540,820],[568,320],[650,940],[681,850],[768,1024],[820,1180],[821,950],[900,720],[1024,768],[1280,850],[1440,900]]){
    await p.setViewportSize({width:w,height:h});
    await check('home '+w);
    if(w===320||w===390)await shot('home-'+w);
    await press('study');await check('study '+w);await press('shop');
    await check('shop room '+w);
    await press('tryProduct','carousel');await press('checkout');await check('checkout '+w);
    await p.keyboard.press('Escape');
    await press('shopTab','dress');await press('tryProduct','wing');await check('dresses '+w);
    await press('shopTab','hairstyle');await press('tryProduct','aqua');await check('hair '+w);
    if(w===320||w===390)await shot('hairstyle-'+w);
    await press('shopBack');await press('home');
  }
  await p.close();console.log('Shop layouts at 15 viewport sizes checked');
}
async function smallScreen(browser){
  const {p,click,state,load,shot}=await setup(browser,320,568);
  await load(seed(120,true));
  await click('shop');await click('shopTab','furniture');await click('tryProduct','carousel');
  await shot('small-shelf',false);
  const preview=await p.locator('.product-buy').boundingBox();
  a.ok(preview.y>=0&&preview.y+preview.height<=568);
  await click('checkout');await click('buy','carousel');await click('editProduct');
  await click('equip','carousel');await click('remove');await click('undo');await click('home');
  a.ok((await state()).room.furniture.carousel);
  a.equal(Shop.wallet(await state()).balance,40);
  await p.close();console.log('Small touch screen, last row, preview, purchase and room controls OK');
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[learning(browser),afterRewards(browser),twoTabs(browser),everyItem(browser),layouts(browser),smallScreen(browser)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(r.reason.stack);
    if(errors.length){console.error('Shop UI failures',errors.length,JSON.stringify(errors.slice(0,20)));process.exitCode=1}
    else console.log('Shop browser checks passed, no external requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
