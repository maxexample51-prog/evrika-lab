'use strict';
const fs=require('node:fs');
const {cards,questions}=require('./data');
const {evaluate,modes,stats,cutoff}=require('./engine');
const res=evaluate(cards,questions);
const read=f=>fs.readFileSync(f,'utf8');
fs.mkdirSync('results',{recursive:true});
let csv=Object.keys(res[0]).join(',')+'\n';
for(const row of res)csv+=Object.values(row).map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')+'\n';
fs.writeFileSync('results/P01.csv',csv);
const report=['# P01 · поиск источника','',
'Учебные данные. Порог '+cutoff+'. Запуск без LLM. В последней колонке меньше значит лучше.','',
'| Режим | Итог | Наблюдение | Вместе | Ошибочный источник / пропуск среди 20 | Ложная выдача |',
'|---|---:|---:|---:|---:|---:|'];
for(const m of modes){
  const [a,b,c,d]=['main','side','all','none'].map(g=>stats(res,m,g));
  report.push('| '+m+' | '+[a,b,c].map(x=>x.hits+'/'+x.total).join(' | ')+' | '+c.errors+' / '+c.missing+' | '+d.errors+'/'+d.total+' |');
}
report.push('','## Ошибки split','');
for(const row of res.filter(x=>x.mode==='split'&&!x.correct))
  report.push('- № '+row.number+'. '+row.q+' Ожидалось '+(row.key||'нет')+', получено '+(row.found||'нет')+'.');
report.push('','Все 96 решений в [P01.csv](P01.csv). В колонке score указан балл ближайшей карточки даже при отказе.','');
fs.writeFileSync('results/P01.md',report.join('\n'));
fs.writeFileSync('index.html',read('template.html').replace('/*SOURCE*/',()=>['data.js','engine.js','app.js'].map(read).join('\n')));
console.log(report.join('\n'));
