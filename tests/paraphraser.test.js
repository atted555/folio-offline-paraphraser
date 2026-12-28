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

test('ability and capacity preserve an auxiliary, question, or infinitive',()=>{
  for(const text of [
    'I do not have the ability to dance.', 'We will have the ability to call.',
    'Do you have the ability to swim?', 'Did the team have the ability to stop?',
    'I want to have the ability to choose.', 'They might still have the capacity to help.',
    'She may have the ability to cook.', 'We don’t have the ability to wait.',
    'She does not have the ability to swim.', 'They did have the capacity to act.',
    'I would have the ability to leave.', 'To have the ability to read is a gift.'
  ])for(const goal of [0,1])assert.equal(fit(text,goal),text);
  assert.equal(fit('I do not have the ability to dance.',1,2),"I don't have the ability to dance.");
  assert.equal(fit('I have the ability to swim. She has the ability to cook.'),'I can swim. She can cook.');
  assert.equal(fit('The team has the capacity to act.',1),'The team can act.');
});
test('no partial word edits across Unicode, hyphens or possessives',()=>{
  for(const text of ['Re-utilize the box.', 'éutilize the box.', 'Utilize-based tasks.', 'She edits the user’s manual.']){
    assert.equal(fit(text,1),text);
  }
  assert.equal(fit('💡 We utilize the map.'),'💡 We use the map.');
});
test('word goals keep negative qualifiers and full sentence context',()=>{
  assert.equal(fit('We are not able to wait.',1),'We are not able to wait.');
  assert.equal(fit('They have the ability to act. We do not have the ability to wait.',1),'They can act. We do not have the ability to wait.');
  assert.equal(fit('We have the ability to sing, but do not have the ability to dance.',1),'We can sing, but do not have the ability to dance.');
  assert.equal(fit('“We have the ability to go.” They will have the ability to stay.',1),'“We have the ability to go.” They will have the ability to stay.');
});
test('preserve code and nested quotation marks, including contractions',()=>{
  const text='“It’s a “teh” example. We utilize maps.” We utilize maps.';
  assert.equal(fit(text),'“It’s a “teh” example. We utilize maps.” We use maps.');
  assert.equal(fit('‘I don’t utilize maps,’ she said.'),'‘I don’t utilize maps,’ she said.');
  assert.equal(fit("'I don't utilize maps,' she said."),"'I don't utilize maps,' she said.");
  assert.equal(fit('‘We utilize maps.’ We utilize maps.'),'‘We utilize maps.’ We use maps.');
});
test('the strongest mode keeps a negative contrast and does not split a word',()=>{
  assert.equal(fit('She does not only sing.',0,2),'She does not only sing.');
  assert.equal(fit('They have not only danced but sung.',0,2),'They have not only danced but sung.');
  assert.equal(fit('Yes, I am! We are.',0,2),'Yes, I am! We are.');
});
