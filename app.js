'use strict';
const by=id=>document.getElementById(id);
const names={main:'Только итог',merged:'Весь текст вместе',split:'Итог и наблюдение отдельно',shifted:'Наблюдения перепутаны'};
const keyName='evrika-v01-private';
const valid=row=>Array.isArray(row)&&row.length===4&&row.every((s,i)=>typeof s==='string'&&s.trim()&&s.length<=[140,2500,2500,500][i]);
let personal=[],edit=-1,trial=[];
function status(msg){ by('status').textContent=msg; }
try{
  const a=JSON.parse(localStorage.getItem(keyName)||'[]');
  if(Array.isArray(a)&&a.every(valid))personal=a;
  else status('Некорректный архив. Проверьте копию JSON.');
}catch{status('Локальные записи недоступны. Сохраните изменения в файл JSON.');}
function write(msg){
  try{localStorage.setItem(keyName,JSON.stringify(personal));status(msg);}
  catch{status('Записи доступны до закрытия страницы. Скачайте JSON.');}
  renderBank();search();
}
function rows(){
  const mine=personal.map((r,i)=>['M'+(i+1),...r]);
  return by('demo').checked?mine.concat(cards):mine;
}
function make(parent,tag,value,cls=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;parent.append(el);return el;
}
function tab(id){
  document.querySelectorAll('[data-tab]').forEach(b=>{
    const yes=b.dataset.tab===id;
    b.setAttribute('aria-pressed',String(yes));by(b.dataset.tab).hidden=!yes;
  });
  if(id==='find')search();
  window.scrollTo(0,0);
}
function cancelEdit(){
  by('add').reset();edit=-1;by('cancel').hidden=true;
}
function showCard(parent,row,hit){
  const [id,title,main,side,source]=row;
  const item=make(parent,'article','');
  const label=hit?' · '+({main:'Итог',side:'Наблюдение',merged:'Весь текст'}[hit.field])+' · '+hit.score.toFixed(2):'';
  make(item,'span','#'+id+label,'tag'+(hit?.field==='side'?' hot':''));
  make(item,'h3',title);make(item,'p',main);
  if(!hit||by('mode').value!=='main')make(item,'aside',side);
  make(item,'small',source);
  if(!hit&&id.startsWith('M')){
    const i=Number(id.slice(1))-1;
    const actions=make(item,'div','','actions');
    make(actions,'button','Изменить','ghost').onclick=()=>{
      edit=i; ['title','outcome','note','src'].forEach((field,j)=>by(field).value=personal[i][j]);
      by('cancel').hidden=false;by('title').focus();window.scrollTo(0,0);
    };
    make(actions,'button','Удалить','ghost').onclick=()=>{
      if(confirm('Удалить эту карточку?')){personal.splice(i,1);cancelEdit();write('Карточка удалена.');}
    };
  }
}
function search(){
  const list=rows(), q=by('question').value;
  const hits=rank(list,q,by('mode').value).filter(x=>x.score>=cutoff).slice(0,3);
  by('caption').textContent=hits.length?'Показано '+hits.length+' · Проверено карточек — '+list.length+'. Балл от 0 до 1 отражает сходство слов.':
    'Нет совпадений выше порога. Попробуйте другие слова или другой режим.';
  by('found').replaceChildren();
  hits.forEach(hit=>showCard(by('found'),list.find(x=>x[0]===hit.id),hit));
}
function renderBank(){
  by('count').textContent='Личных карточек — '+personal.length;
  by('library').replaceChildren();rows().forEach(r=>showCard(by('library'),r));
}
function showCases(){
  const out=by('cases');out.replaceChildren();
  questions.forEach(([_group,key,q],i)=>{
    const answers=trial.filter(x=>x.number===i+1);
    if(by('errors').checked&&answers.find(x=>x.mode==='split').correct)return;
    const item=make(out,'details','');
    make(item,'summary',(i+1)+'. '+q);
    make(item,'p','Ожидается '+(key?'#'+key+' · '+cards.find(x=>x[0]===key)[1]:'отказ от ответа'));
    for(const a of answers){
      const answer=cards.find(x=>x[0]===a.found);
      make(item,'p',(a.correct?'✓ ':'✗ ')+names[a.mode]+' → '+(answer?'#'+answer[0]+' «'+answer[1]+'»':'нет ответа')+' ('+a.score.toFixed(2)+')',a.correct?'small':'small bad');
    }
    if(key)make(item,'aside',cards.find(x=>x[0]===key)[_group==='main'?2:3]);
  });
}
function runStudy(){
  trial=evaluate(cards,questions);
  by('bars').replaceChildren();
  for(const mode of modes){
    const block=make(by('bars'),'div','');
    const [all,side,neg]=['all','side','none'].map(g=>stats(trial,mode,g));
    const line=make(block,'div','','line');
    make(line,'strong',names[mode]);make(line,'strong',all.hits+' / '+all.total);
    make(make(block,'div','','bar'),'i','').style.width=100*all.hits/all.total+'%';
    make(block,'p','По находкам '+side.hits+'/12 · Ложные выдачи '+neg.errors+'/4','small');
    make(block,'hr','');
  }
  by('done').textContent='Проверено '+trial.length+' сочетаний вопроса и режима · '+new Date().toLocaleTimeString('ru-RU');
  showCases();
}
for(const btn of document.querySelectorAll('[data-tab]'))btn.onclick=()=>tab(btn.dataset.tab);
by('go').onclick=search;by('mode').onchange=search;by('rerun').onclick=runStudy;
by('demo').onchange=()=>{renderBank();search();};by('errors').onchange=showCases;
by('cancel').onclick=cancelEdit;
by('toBank').onclick=()=>{tab('bank');by('title').focus();};
by('add').onsubmit=e=>{
  e.preventDefault();
  const data=['title','outcome','note','src'].map(x=>by(x).value.trim());
  if(!valid(data))return status('Заполните все поля.');
  if(edit<0)personal.push(data);else personal[edit]=data;
  cancelEdit();write('Карточка сохранена. Откройте «Поиск», чтобы её найти.');
};
by('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(personal,null,2)],{type:'application/json'}));
  link.download='evrika-notes.json';document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
by('load').onclick=()=>by('file').click();
by('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>5000000)throw Error();
    const arr=JSON.parse(await file.text());
    if(!Array.isArray(arr)||arr.length>2000||!arr.every(valid))throw Error();
    const seen=new Set(personal.map(x=>JSON.stringify(x)));let added=0;
    for(const row of arr){const k=JSON.stringify(row);if(!seen.has(k)){personal.push(row);seen.add(k);added++;}}
    write('Добавлено карточек — '+added+'.');
  }catch{status('Не удалось импортировать. Нужен JSON приложения до 5 МБ и до 2000 карточек.');}
  finally{e.target.value='';}
};
renderBank();search();runStudy();
