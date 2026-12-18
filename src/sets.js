// ミッションと王冠のお店の品をセットごとに登録。種類の並びは購入記録にも使う。
function missionSets(rows,kinds=['dress','hairstyle','furniture']){
  const categories=Object.fromEntries(kinds.map(kind=>[kind,[]])),items={};
  const sets=rows.map(([title,...parts],index)=>({title,ids:parts.map(([id,name,place,alternate],i)=>{
    const category=kinds[i];
    categories[category].push(id);
    items[id]={id,name,category,index,place,alternate};
    return id;
  })}));
  const ids=Object.keys(items);
  const has=id=>typeof id==='string'&&Object.hasOwn(items,id);
  return {sets,kinds,categories,items,ids,has};
}
