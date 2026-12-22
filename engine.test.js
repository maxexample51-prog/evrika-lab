const test=require('node:test');
const assert=require('node:assert/strict');
const {cards,questions}=require('./data');
const {grams,dice,rank,evaluate,stats,modes}=require('./engine');
test('unique identifiers and valid labels',()=>{
  const keys=new Set(cards.map(row=>row[0]));
  assert.equal(keys.size,16);
  assert.equal(questions.length,24);
  for(const [kind,id] of questions)assert.ok(kind==='none'?id===null:keys.has(id));
});
test('normalization',()=>assert.deepEqual(grams('Ёжики!'),grams('ежики')));
test('empty input never matches',()=>assert.equal(rank(cards,'?','split')[0].score,0));
test('Dice has the expected denominator',()=>assert.equal(dice(grams('abcd'),grams('abc')),2/3));
test('control does not search incidental notes or metadata',()=>{
  const demo=[['x','abc','def','ghi','jkl']];
  assert.equal(rank(demo,'ghi','main')[0].score,0);
  assert.equal(rank(demo,'jkl','split')[0].score,0);
  assert.equal(rank(demo,'ghi','split')[0].score,1);
});
test('shift control relocates notes without overwriting cards',()=>{
  const demo=[['x','abc','def','ghi',''],['y','jkl','mno','pqr','']];
  assert.equal(rank(demo,'ghi','shifted')[0].id,'y');
  assert.equal(demo[0][3],'ghi');
});
test('each question evaluated once per mode',()=>{
  const r=evaluate(cards,questions);assert.equal(r.length,96);
  for(const m of modes){
    assert.equal(stats(r,m,'all').total,20);assert.equal(stats(r,m,'none').total,4);
  }
});
test('P01 regression check recorded after the original run',()=>{
  const r=evaluate(cards,questions);
  assert.deepEqual(modes.map(m=>stats(r,m,'all').hits),[9,17,17,8]);
  assert.equal(stats(r,'split','none').errors,1);
});
