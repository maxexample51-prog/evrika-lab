'use strict';
const modes=['main','merged','split','shifted'];
const cutoff=0.18;
function grams(s) {
  const tokens=s.toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]+/g)||[];
  const result=new Set();
  for(const w of tokens) {
    if(['как','можно','что','для','или','при','где','это','после','когда','если','есть'].includes(w))continue;
    for(let i=0;i<w.length-2;i++)result.add(w.slice(i,i+3));
  }
  return result;
}
function dice(a,b){
  if(!a.size||!b.size)return 0;
  let common=0;
  for(const g of a)if(b.has(g))common++;
  return 2*common/(a.size+b.size);
}
function rank(rows,q,mode){
  if(!modes.includes(mode))throw Error('Unknown mode');
  const query=grams(q);
  return rows.map(([id,title,main,side],i)=>{
    let a=title+' '+main;
    if(mode==='shifted')side=rows[(i+1)%rows.length][3];
    if(mode==='merged')a+=' '+side;
    const x=dice(query,grams(a));
    const y=['split','shifted'].includes(mode)?dice(query,grams(side)):0;
    return {id,score:Math.max(x,y),field:y>x?'side':mode==='merged'?'merged':'main'};
  }).sort((a,b)=>b.score-a.score);
}
function evaluate(rows,qs,threshold=cutoff){
  return qs.flatMap(([group,key,q],i)=>modes.map(mode=>{
    const top=rank(rows,q,mode)[0];
    const found=top&&top.score>=threshold?top.id:null;
    return {number:i+1,group,key,q,mode,found,score:top?top.score:0,correct:found===key};
  }));
}
function stats(r,mode,group){
  const subset=r.filter(x=>x.mode===mode&&(group==='all'?x.key!==null:x.group===group));
  return {total:subset.length,hits:subset.filter(x=>x.correct).length,
    errors:subset.filter(x=>!x.correct&&x.found).length,missing:subset.filter(x=>!x.found&&x.key).length};
}
if(typeof module!=='undefined')module.exports={modes,cutoff,grams,dice,rank,evaluate,stats};
