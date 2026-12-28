'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {edit,review}=require('../src/wording');
function fit(text, goal=0, level=1, sample=''){
  const {changes}=edit(text,level,sample,goal);
  let out=text,end=text.length;
  for(const c of changes.reverse()){
    assert.ok(c.end<=end && c.start>=0);
    assert.equal(text.slice(c.start,c.end),c.before);
    out=out.slice(0,c.start)+c.after+out.slice(c.end);
    end=c.start;
  }
  return out;
}
test('target applies extra edits only when needed',()=>{
  const s='We are able to provide assistance to students.';
  assert.equal(fit(s,9),s);
  assert.equal(fit(s,6),'We can provide assistance to students.');
  assert.equal(fit(s,4),'We can help students.');
});
test('a tight target never drops the ending or a quote',()=>{
  const s='We are able to go. “They are able to fly.” Only 22% agreed.';
  assert.equal(fit(s,1),'We can go. “They are able to fly.” Only 22% agreed.');
  assert.equal(fit(s,-5),s);
});
test('apply small independent grammar fixes',()=>{
  assert.equal(fit('They was ready. We could of gone. She did went home.'),'They were ready. We could have gone. She did go home.');
  assert.equal(fit('An useful tool and a idea.'),'A useful tool and an idea.');
  assert.equal(fit('He have an apple.'),'He has an apple.');
  assert.equal(fit('Let it have time. It is often windy.'),'Let it have time. It is often windy.');
});
test('preserve caps, addresses and quoted material',()=>{
  const text='“They was tired.” https://example.com/teh/one [a apple] TEH';
  assert.equal(fit(text,1),text);
});
test('fix common typos and punctuation spacing',()=>{
  assert.equal(fit('Teh lake ,quiet and blue !'),'The lake, quiet and blue!');
  assert.equal(fit('We walked,then we ran. It occured yesterday.'),'We walked, then we ran. It occurred yesterday.');
});
test('word repetition skips protected text and respects offsets',()=>{
  const s='💡 Marble tiles. Marble paths. Marble walls. “Marble”.';
  const hit=review(s).findings.find(h=>h.title==='Repeated word');
  assert.equal(s.slice(hit.start,hit.end),'Marble');assert.match(hit.tip,/3 times/);
  assert.equal(review('They came. They came. They came.').findings.filter(h=>h.title==='Repeated word').length,0);
});
test('multiple samples return only style counts, never sample text',()=>{
  const r=review('We like this color.',"I don't like this colour.\n\nI don't like the flavour of SaffronSecret.");
  assert.equal(r.style.samples,2);
  assert.equal(r.style.reference.spelling,'UK');
  assert.equal(r.style.reference.contractions,'short');
  assert.ok(!JSON.stringify(r).includes('SaffronSecret'));
});
test('only show approximate grades on substantial English text',()=>{
  assert.equal(review('A small test.').grade,null);
  const simple=review('We sat by the pond and saw two small fish. '.repeat(4));
  const hard=review('Extraordinary international initiatives demand sophisticated institutional coordination and participation. '.repeat(4));
  assert.ok(Number.isFinite(simple.grade));assert.ok(hard.grade>simple.grade);
});
test('style advice compares longer drafts against shorter sample sentences',()=>{
  const r=review('We stayed on the trail by the lake until the sun went down and then we went home for the evening.', 'I like the rain. '.repeat(10));
  assert.ok(r.style.advice.some(x=>x.includes('longer')));
});
