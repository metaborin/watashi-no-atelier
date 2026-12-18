// 年間ミッションと王冠のお店のテストでは、日ごとに実際の問題を採点する。
const {G,S,Daily}=require('../scripts/load.cjs');
const pad=i=>String(i).padStart(2,'0');
const ym=(year,n)=>year+'-'+pad(n);
function solve(s,date,i=0){
  s.study.subject=Daily.subjects[i%4];
  const unit=S.list(s.study)[0],q=unit.questions[0];
  const t=S.begin(s.study,unit.id,'from',1,q.id).tasks[0];
  t.value=q.answer;G.respond(s,t,'check',date);S.advance(s.study);
  return t;
}
function seal(s,key,n=30){
  let t;
  for(let i=0;i<n;i++)t=solve(s,key+'-'+pad(1+i%7),i);
  return t;
}
function months(s,year,from=1,to=12){
  let t;
  for(let i=from;i<=to;i++)t=seal(s,ym(year,i));
  return t;
}
module.exports={solve,seal,months,ym};
