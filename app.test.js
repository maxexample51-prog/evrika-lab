// Test the assembled single-file app with lightweight DOM doubles. No layout engine.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
class Element {
  constructor(){this.textContent='';this.children=[];this.value='';this.style={};}
  append(x){this.children.push(x);}
  replaceChildren(){this.children=[];}
  get text(){return [this.textContent,...this.children.map(c=>c.text)].join(' ');}
  reset(){} focus(){} setAttribute(){} remove(){} click(){}
}
function start(localStorage){
  const nodes=Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(m=>[m[1],new Element()]));
  nodes.demo.checked=nodes.errors.checked=true;nodes.mode.value='split';
  nodes.question.value=html.match(/<textarea id="question"[^>]*>(.*?)<\/textarea>/)[1];
  const document={getElementById:id=>nodes[id],createElement:()=>new Element(),
    querySelectorAll:()=>[],body:new Element()};
  const downloads=[];
  const ctx=vm.createContext({document,localStorage,window:{scrollTo(){}},confirm:()=>true,
    Blob,URL:{createObjectURL:x=>downloads.push(x)},setTimeout(){}});
  vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx);
  return {nodes,downloads};
}
const row=['Архив звуков','Проверили частоты','Дельфины распознают новый сигнал','<b>Личный тест</b>'];
function add(n){
  ['title','outcome','note','src'].forEach((id,i)=>n[id].value=row[i]);
  n.add.onsubmit({preventDefault(){}});
}
test('initial view, mode switching, error filter',()=>{
  const {nodes:n}=start({getItem:()=>null});
  assert.match(n.found.text,/#10/);
  n.mode.value='main';n.mode.onchange();
  assert.doesNotMatch(n.found.text,/#10/);
  assert.equal(n.cases.children.length,4);
  n.errors.checked=false;n.errors.onchange();n.rerun.onclick();
  assert.equal(n.cases.children.length,24);
});
test('create, persist, export, delete, import, deduplicate and search',async()=>{
  let saved=null;const store={getItem:()=>saved,setItem:(_,s)=>saved=s};
  add(start(store).nodes);
  const {nodes:n,downloads}=start(store);
  n.demo.checked=false;n.demo.onchange();
  assert.equal(n.library.children.length,1);
  n.save.onclick();
  const raw=await downloads[0].text();
  assert.deepEqual(JSON.parse(raw),[row]);
  n.library.children[0].children.at(-1).children[1].onclick();
  assert.equal(n.library.children.length,0);
  for(const s of [raw,raw,'invalid'])await n.file.onchange({target:{files:[new Blob([s])]}});
  assert.equal(n.library.children.length,1);
  n.question.value='дельфины';n.go.onclick();
  assert.match(n.found.text,/Архив звуков/);
  assert.match(n.found.text,/<b>Личный тест/);
});
test('storage failure keeps data in memory and shows backup warning',()=>{
  const {nodes:n}=start({getItem(){throw Error()},setItem(){throw Error()}});
  add(n);assert.equal(n.library.children.length,17);
  assert.match(n.status.text,/JSON/);
});
