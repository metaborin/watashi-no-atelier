const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs');
const {G,Daily,Shop,Annual:A,CrownShop:C}=require('../scripts/load.cjs');
const {url,errors,earn,setup}=require('./mission-browser.cjs');
const open=(b,w,h,ctx)=>setup(b,w,h,'2026-12-18',false,'crown',ctx);
function seed(rounds){
  const s=G.initial();
  for(let y=2027-rounds;y<=2026;y++)for(let m=1;m<=12;m++)for(let d=1;d<=7;d++){
    earn(s,y+'-'+String(m).padStart(2,'0')+'-0'+d,5,Daily.subjects[d%4]);
  }
  s.room.hair='none';s.study.subject='算数';
  return s;
}

const selected=p=>p.locator('.crown-good.chosen').evaluateAll(list=>list.map(b=>b.dataset.id));
const amounts=p=>p.locator('dialog[open] .checkout-sum .crown-coin').evaluateAll(values=>values.map(v=>v.textContent.trim()));
const mixed=['pearlrobe','starlace','dragonbox'];
const equip=(s,ids)=>{
  a.equal(s.room.dress,ids[0]);a.equal(s.room.hairstyle,ids[1]);a.ok(s.room.furniture[ids[2]]);
};
async function shopping(b){
  const {p,load,click,target,state,shot}=await open(b,390,844);
  const s=seed(1);await load(s);
  await click('annual');await click('crown');
  a.deepEqual(await selected(p),C.sets[0].ids);
  await click('crownTheme',1);await click('crownPick','pearlrobe');await click('crownPick','dragonbox');
  a.deepEqual(await selected(p),mixed);
  a.deepEqual(await state(),s);a.ok(await p.locator('.crown-away').count());
  await click('crownWish');a.deepEqual((await state()).crownShop.wish,mixed);
  await click('crownPick','aquapalace');await click('crownRecall');
  a.deepEqual(await selected(p),mixed);
  await click('crownBack');await click('yearBack');await p.reload();
  await click('annual');await click('crown');a.deepEqual(await selected(p),mixed);
  await click('crownWish');a.deepEqual((await state()).crownShop.wish,[]);
  await click('crownCheckout');a.deepEqual(await amounts(p),['1','1','0']);
  a.equal(await p.locator('.crown-confirm .sprite').count(),3);
  await p.locator('.crown-confirm [data-do=close]').tap();
  a.deepEqual(await state(),s);await click('crownCheckout');await shot('checkout-phone',false);
  await click('crownBuy');await p.locator('.crown-done').waitFor();
  const bought=await state();equip(bought,mixed);
  a.ok(!bought.room.furniture.table);a.ok(!bought.room.furniture.chair);
  a.deepEqual(C.wallet(bought),{earned:1,spent:1,balance:0,full:false});
  a.deepEqual(Shop.wallet(bought),Shop.wallet(s));a.deepEqual(A.status(bought),A.status(s));
  await click('crownBack');a.equal(await p.locator('.year-month.won').count(),12);
  a.equal(await p.locator('.year-shelf .mine').count(),3);
  await click('yearBack');await p.reload();a.equal(await p.locator('.crown-door span').innerText(),'0');
  await click('crown');a.equal(await target('crownCheckout').count(),0);
  a.equal(await p.locator('.crown-good:disabled').count(),3);await click('crownMode','mine');
  a.deepEqual(await selected(p),mixed);await click('crownUse');a.deepEqual(await state(),bought);
  await click('crown');await click('crownWallet');a.deepEqual(await amounts(p),['1','1','0']);
  await click('crownOrder',0);a.deepEqual(await selected(p),mixed);
  await click('crownMode','new');const next=await selected(p);
  a.deepEqual(next,C.sets[2].ids);await click('crownEarn');await click('monthly');await click('seasonBack');
  await click('crown');a.deepEqual(await selected(p),next);await click('crownWish');
  await click('crownBack');await click('parent');
  a.match(await p.locator('dialog[open]').innerText(),/購入1　真珠のドレス・星のポニー・こりゅうの宝箱/);
  await click('parentTab','data');
  const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const data=fs.readFileSync(await dl.path()),saved=await state();
  const fresh=await open(b,1024,768);
  await fresh.click('parent');await fresh.click('parentTab','data');
  fresh.p.once('dialog',d=>d.accept());
  await fresh.p.locator('#take-in').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:data});
  await fresh.p.locator('#overlay').waitFor({state:'hidden'});await fresh.p.reload();
  a.deepEqual(await fresh.state(),saved);await fresh.click('crown');
  a.deepEqual(await selected(fresh.p),next);
  await fresh.p.close();await p.close();console.log('Shopping by touch, wish, cancel, debit, free reuse and record transfer OK');
}
async function edit(b){
  const {p,load,click,target,state}=await open(b,375,812);
  const s=G.initial();await load(s);await p.goto(url+'#crown');
  a.equal(await target('crownCheckout').count(),0);a.equal(await p.locator('.crown-good').count(),12);
  await click('crownTheme',3);await click('crownWish');await p.reload();
  a.deepEqual(await selected(p),C.sets[3].ids);await click('crownEarn');
  await click('yearBack');await click('crownBack');await click('album');await click('crown');
  await click('crownBack');await click('shop');await click('tryProduct','artist');
  await click('crown');await p.keyboard.press('Escape');
  a.equal(await p.locator('.store .item.selected').getAttribute('data-id'),'artist');
  await click('shopBack');await click('dress');await click('equip','sonata');
  a.deepEqual(await selected(p),C.sets[1].ids);await click('crownBack');
  await click('section','hairstyle');await click('equip','berryloops');
  a.deepEqual(await selected(p),C.sets[2].ids);await click('crownBack');
  a.deepEqual((await state()).room,s.room);
  await p.goto(url);const one=seed(1);await load(one);
  await click('decorate');await click('equip','grandkeys');
  a.deepEqual(await selected(p),C.sets[1].ids);
  await click('crownCheckout');await click('crownBuy');await click('crownBack');
  const after=await state();equip(after,C.sets[1].ids);
  await click('undo');a.deepEqual((await state()).room,one.room);
  a.deepEqual((await state()).crownShop.orders,[C.sets[1].ids]);
  await click('equip','grandkeys');await click('rotate');await click('undo');
  await click('equip','grandkeys');await click('remove');a.ok(!(await state()).room.furniture.grandkeys);
  await click('undo');await click('home');await click('dress');await click('equip','sonata');
  await click('section','hairstyle');await click('equip','starlace');await click('home');await p.reload();
  equip(await state(),C.sets[1].ids);a.equal(C.wallet(await state()).balance,0);
  await p.close();console.log('Direct link, album, star shop, wardrobe, locked previews and rearrange/undo/restore OK');
}
async function collect(b){
  const {p,load,click,target,state,shot}=await open(b,1280,850);
  const s=seed(4);await load(s);await click('crown');
  const orders=[];
  for(let i=0;i<4;i++){
    const ids=C.shelves.style.kinds.map((k,j)=>C.categories[k][(i+j)%4]);orders.push(ids);
    for(const id of ids)await click('crownPick',id);
    if(i>0){
      await click('crownMode','mine');a.deepEqual(await selected(p),orders[i-1]);
      await click('crownMode','new');await click('crownMode','new');
    }
    a.deepEqual(await selected(p),ids);await click('crownCheckout');
    a.deepEqual(await amounts(p),[String(4-i),'1',String(3-i)]);
    await target('crownBuy').evaluate(b=>{b.click();b.click()});
    const bought=await state();equip(bought,ids);
    a.deepEqual(bought.crownShop.orders,orders);a.deepEqual(Shop.wallet(bought),Shop.wallet(s));
    await click('crown');a.equal(await p.locator('.crown-wallet .crown-coin').evaluate(el=>el.textContent.trim()),String(3-i));
  }
  a.deepEqual(await selected(p),C.shelves.decor.sets[0].ids);
  await click('crownShelf','style');
  a.ok(await target('crownMode','new').isDisabled());a.equal(await target('crownCheckout').count(),0);
  await click('crownBack');await p.reload();await click('crown');await click('crownShelf','style');await shot('all');
  await click('crownWallet');a.deepEqual(await amounts(p),['4','4','0']);
  a.equal(await p.locator('.crown-order').count(),4);await click('crownOrder',1);
  a.deepEqual(await selected(p),orders[1]);await click('crownTheme',2);await click('crownPick','ripple');
  const free=await selected(p);await click('crownUse');await p.reload();
  const used=await state();equip(used,free);a.deepEqual(used.crownShop.orders,orders);
  a.deepEqual(C.wallet(used),{earned:4,spent:4,balance:0,full:false});a.deepEqual(A.status(used),A.status(s));
  await p.close();console.log('Four checkouts, double taps, all 12 purchases, free mixing and order history OK');
}
async function tabs(b){
  const context=await b.newContext({offline:true,viewport:{width:1100,height:820},timezoneId:'Asia/Tokyo',reducedMotion:'reduce'});
  const one=await open(b,1100,820,context);await one.load(seed(1));
  const two=await open(b,1100,820,context);
  await one.click('crown');await two.click('crown');await two.click('crownShelf','decor');await two.click('crownTheme',1);
  await one.click('crownCheckout');await two.click('crownCheckout');await one.click('crownBuy');
  await two.target('crownEarn').waitFor();a.equal(await two.target('crownBuy').count(),0);
  const s=await two.state();a.deepEqual(s.crownShop.orders,[C.sets[0].ids]);a.equal(C.wallet(s).balance,0);
  await context.close();console.log('Other tab closes stale confirmation after spending the same crown OK');
}
function styleComplete(rounds=5){
  const s=seed(rounds);
  for(const set of C.shelves.style.sets)a.ok(C.buy(s,set.ids));
  for(const id of C.shelves.style.sets[0].ids)G.previewGift(s.room,id);
  s.room.furniture.aquapalace=[74,93];
  return s;
}
const decorMixed=['moonhall','wyrmrug','jamclip'];
const decorApplied=(s,ids,room)=>{
  a.deepEqual(s.room,{...room,theme:ids[0],mat:ids[1],hair:ids[2]});
  for(const id of ids)a.ok(G.owned(s,id));
};
async function decorShopping(b){
  const {p,load,click,target,state,shot}=await open(b,390,844);
  const old=styleComplete();delete old.crownShop.decorWish;
  await load(old);await click('annual');await click('crown');
  a.deepEqual(await selected(p),C.shelves.decor.sets[0].ids);
  await click('crownTheme',3);await click('crownPick','moonhall');await click('crownPick','jamclip');
  await click('crownZoom');await shot('decor-detail',false);
  a.equal(await p.locator('.crown-details .pin-jamclip').count(),1);
  await click('close');a.deepEqual(await state(),old);
  await click('crownShelf','style');await click('crownTheme',2);
  await click('crownShelf','decor');a.deepEqual(await selected(p),decorMixed);
  await click('crownWish');await p.reload();await click('crown');a.deepEqual(await selected(p),decorMixed);
  await click('crownCheckout');a.deepEqual(await amounts(p),['1','1','0']);
  await p.locator('.crown-confirm [data-do=close]').tap();a.deepEqual((await state()).room,old.room);
  await click('crownCheckout');await click('crownBuy');await click('dress');
  await target('equip','jamclip').waitFor();await click('equip','none');a.equal((await state()).room.hair,'none');
  await click('equip','jamclip');await click('home');await p.reload();
  const paid=await state();decorApplied(paid,decorMixed,old.room);
  a.deepEqual(paid.crownShop.orders,[...old.crownShop.orders,decorMixed]);a.deepEqual(paid.crownShop.decorWish,[]);
  a.deepEqual(C.wallet(paid),{earned:5,spent:5,balance:0,full:false});
  a.deepEqual(A.status(paid),A.status(old));a.deepEqual(Shop.wallet(paid),Shop.wallet(old));
  await click('decorate');await click('section','theme');await click('equip','garden');
  await click('section','mat');await click('equip','none');await click('home');await p.reload();
  a.equal((await state()).room.mat,'none');a.equal((await state()).room.theme,'garden');
  await click('crown');await click('crownWallet');a.equal(await p.locator('.crown-order').count(),5);
  await click('crownOrder',4);a.deepEqual(await selected(p),decorMixed);await click('crownUse');
  decorApplied(await state(),decorMixed,old.room);
  await click('parent');a.match(await p.locator('dialog[open]').innerText(),/購入5　星空のホール・りゅうマット・いちごのピン/);
  await click('parentTab','data');
  const [dl]=await Promise.all([p.waitForEvent('download'),click('export')]);
  const data=fs.readFileSync(await dl.path()),fresh=await open(b,1024,780);
  await fresh.click('parent');await fresh.click('parentTab','data');fresh.p.once('dialog',d=>d.accept());
  await fresh.p.locator('#take-in').setInputFiles({name:'decor.json',mimeType:'application/json',buffer:data});
  await fresh.p.locator('#overlay').waitFor({state:'hidden'});await fresh.p.reload();
  a.deepEqual(await fresh.state(),paid);await fresh.p.close();
  await p.close();console.log('Decor shopping by touch: old store sold out, zoom, cancel, purchase, equipment, free reuse, JSON transfer OK');
}
async function decorInventory(b){
  const {p,load,state,click,target,shot}=await open(b,1120,860);
  await p.goto(url+'#crown-room');
  a.deepEqual(await selected(p),C.shelves.decor.sets[0].ids);
  a.equal(await target('crownCheckout').count(),0);
  await click('crownZoom');
  a.deepEqual(await p.locator('.crown-details rt').allTextContents(),['しんじゅ','きゅうでん','しんじゅ']);
  await click('close');await click('crownWish');
  await click('crownShelf','style');await click('crownTheme',1);await click('crownWish');
  await p.reload();a.deepEqual(await selected(p),C.shelves.decor.sets[0].ids);
  await click('crownShelf','style');a.deepEqual(await selected(p),C.shelves.style.sets[1].ids);
  await p.goto(url);const s=styleComplete(8);await load(s);
  await click('dress');await click('section','hair');await click('equip','wingclip');
  a.deepEqual(await selected(p),C.shelves.decor.sets[3].ids);await click('crownBack');
  await click('home');await click('decorate');await click('section','mat');await click('equip','jamrug');
  a.deepEqual(await selected(p),C.shelves.decor.sets[2].ids);await click('crownBack');
  await click('section','theme');await click('equip','moonhall');
  a.deepEqual(await selected(p),C.shelves.decor.sets[1].ids);a.deepEqual(await state(),s);
  await click('crownCheckout');await click('crownBuy');await click('crownBack');await click('undo');
  a.deepEqual((await state()).room,s.room);a.equal(C.wallet(await state()).balance,3);
  await click('equip','moonhall');await click('home');await click('crown');
  for(const i of [2,0,3]){
    await click('crownTheme',i);const ids=C.shelves.decor.sets[i].ids;
    a.deepEqual(await selected(p),ids);
    await click('crownCheckout');await target('crownBuy').evaluate(btn=>{btn.click();btn.click()});
    decorApplied(await state(),ids,s.room);
    await click('crown');
  }
  await shot('decor-collected');
  a.ok(await target('crownMode','new').isDisabled());
  a.equal(await target('crownCheckout').count(),0);a.equal(await p.locator('.crown-good:enabled').count(),12);
  await click('crownWallet');a.equal(await p.locator('.crown-order').count(),8);
  await click('crownOrder',0);a.deepEqual(await selected(p),C.shelves.style.sets[0].ids);
  await click('crownShelf','decor');await click('crownPick','berrycafe');await click('crownPick','noterug');
  const ids=await selected(p);await click('crownUse');await p.reload();
  const saved=await state();decorApplied(saved,ids,s.room);
  a.deepEqual(C.wallet(saved),{earned:8,spent:8,balance:0,full:true});
  a.ok(C.ids.every(id=>G.owned(saved,id)));a.deepEqual(A.status(saved),A.status(s));
  await p.close();console.log('Direct link, two saved wishes, all three editor links, undo, 24 items, mixed history and free changes OK');
}
async function layouts(b){
  const {p,shot,target,load}=await open(b,1280,850);
  const s=seed(2);await load(s);
  const press=(act,id)=>target(act,id).evaluate(el=>el.click());
  async function check(label){
    const bad=await p.evaluate(()=>{
      const list=[],width=document.documentElement.clientWidth;
      if(document.documentElement.scrollWidth>width+1)list.push(['page',document.documentElement.scrollWidth,width]);
      const selectors='.header,.story-switch,.shops,.shops button,.crown-store button,.crown-top,.crown-name,.crown-buttons,.crown-selection,.crown-link,.crown-dept strong,.crown-dept small,.crown-details,dialog[open],dialog[open] button,.crown-basket,.checkout-sum,.crown-done button';
      for(const el of document.querySelectorAll(selectors)){
        if(!el.getClientRects().length)continue;
        const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>width+1||r.width<2||el.scrollWidth>el.clientWidth+2)
          list.push([el.className||el.tagName,Math.round(r.width),el.scrollWidth]);
      }
      // 拡大用の枠では人形の顔だけを切り出す。髪飾りは端まで見えること。
      const preview=document.querySelector('dialog[open] .crown-portrait');
      if(preview){
        const pin=preview.querySelector('.pin').getBoundingClientRect(),face=preview.getBoundingClientRect();
        if(pin.left<face.left||pin.right>face.right||pin.bottom>face.bottom||pin.top<face.top)
          list.push(['pin clipped',pin.left,pin.right]);
      }
      const story=document.querySelector('.story-switch'),shops=document.querySelector('.shops');
      if(shops&&story.getBoundingClientRect().right>shops.getBoundingClientRect().left+1)list.push('overlap');
      for(const el of document.querySelectorAll('.crown-grid i>.sprite,.crown-grid .swatch,dialog[open] .crown-basket .sprite,dialog[open] .swatch,dialog[open] .crown-details .sprite,.crown-fitting .rug.sprite,.crown-fitting .pin')){
        const r=el.getBoundingClientRect();
        if(r.width<10||r.height<10||getComputedStyle(el).backgroundImage==='none')list.push(['sprite',el.className]);
      }
      return list;
    });
    if(bad.length)errors.push([label,bad.slice(0,4)]);
  }
  const sizes=[[320,568],[341,630],[350,800],[360,760],[370,800],[375,812],[390,844],[421,880],[550,800],[568,320],[597,760],[640,760],[662,740],[681,850],[710,730],[768,1024],[820,1180],[840,880],[841,845],[930,935],[980,820],[1024,768],[1060,870],[1100,845],[1170,940],[1280,850],[1440,900]];
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await check('home '+width);
    await press('crown');await check('crown '+width);
    a.equal(await p.locator('.crown-good').count(),12);
    if([320,390,841,1280].includes(width))await shot('shop-'+width);
    await press('crownTheme',3);await press('crownPick','pearlrobe');await press('crownPick','starlace');
    await check('mixed '+width);
    if(width<=840&&height>=540){
      const visible=await target('crownPick','dragonbox').evaluate(el=>{
        el.scrollIntoView({block:'center',behavior:'instant'});
        const r=el.getBoundingClientRect(),room=document.querySelector('.crown-fitting .scene').getBoundingClientRect();
        return room.top>=0&&room.bottom<r.top&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      });
      a.ok(visible,'Preview and furniture at '+width+'x'+height);
    }
    if(width===1280)await shot('choice-'+width);
    await press('crownCheckout');await check('checkout '+width);await press('close');
    await press('crownWallet');await check('wallet '+width);await press('close');
    await press('crownShelf','decor');await check('decor '+width);
    a.equal(await p.locator('.crown-good .swatch').count(),4);
    a.equal(await p.locator('.crown-good .sheet-crownmats').count(),4);
    a.equal(await p.locator('.crown-good .sheet-crownpins').count(),4);
    await press('crownTheme',3);await press('crownPick','moonhall');await press('crownPick','jamclip');
    await press('crownWish');await check('decor wish '+width);
    await press('crownZoom');await check('decor details '+width);await press('close');
    await press('crownCheckout');await check('decor checkout '+width);await press('close');
    await press('crownWish');await press('crownShelf','style');a.deepEqual(await selected(p),mixed);
    await press('crownBack');
  }
  await p.close();console.log('Checked store entrances, mixed previews, checkout and wallet at',sizes.length,'sizes');
}
(async()=>{
  const b=await chromium.launch({channel:process.env.ATELIER_BROWSER||'msedge',headless:true});
  try{
    const jobs=[shopping(b),edit(b),collect(b),tabs(b),layouts(b),decorShopping(b),decorInventory(b)];
    for(const r of await Promise.allSettled(jobs))if(r.status==='rejected')errors.push(String(r.reason.stack));
    if(errors.length){console.error('Crown shop failures',errors.length,JSON.stringify(errors.slice(0,16)));process.exitCode=1}
    else console.log('Crown shop passed, no external requests');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
