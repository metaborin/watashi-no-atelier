// ミッションと王冠のお店の品をセットごとに登録。各行は服・髪型・家具の順。
function missionSets(rows){
  const categories={dress:[],hairstyle:[],furniture:[]},items={};
  const kinds=Object.keys(categories);
  const sets=rows.map(([title,...parts],index)=>({title,ids:parts.map(([id,name,place,alternate],i)=>{
    const category=kinds[i];
    categories[category].push(id);
    items[id]={id,name,category,index,place,alternate};
    return id;
  })}));
  const ids=Object.keys(items);
  const has=id=>typeof id==='string'&&Object.hasOwn(items,id);
  return {sets,categories,items,ids,has};
}
