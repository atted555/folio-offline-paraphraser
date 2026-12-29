'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {edit}=require('../src/wording');
function rewrite(text,level=1,sample=''){
  let result=text,end=text.length;
  for(const change of edit(text,level,sample).changes.reverse()){
    assert.ok(change.start<change.end && change.end<=end);
    assert.equal(text.slice(change.start,change.end),change.before);
    result=result.slice(0,change.start)+change.after+result.slice(change.end);
    end=change.start;
  }
  return result;
}
test('light keeps the lead-in and simplifies the verb',()=>assert.equal(rewrite('Moreover, we do not utilize this.',0),'Moreover, we do not use this.'));
test('natural trims two stacked openings',()=>assert.equal(rewrite('In today’s fast-paced world, it is important to note that we do not need to utilize every tool.'),'We do not need to use every tool.'));
test('casual adds contractions',()=>assert.equal(rewrite('We do not need to utilize every tool.',2),"We don't need to use every tool."));
test('the original stays unchanged if no idiom matches',()=>assert.equal(rewrite('Rain came through the screen.'),'Rain came through the screen.'));
test('no forced capitalization',()=>assert.equal(rewrite('slow rain falls.'),'slow rain falls.'));
test('preserve quotes and prices',()=>assert.equal(rewrite('“In order to start” cost $40.50. I made the decision to go.'),'“In order to start” cost $40.50. I decided to go.'));
test('honor spelling and contractions from the sample',()=>assert.equal(rewrite('I do not like this color.',1,"I don't paint it that colour."),"I don't like this colour."));
test('a sample favoring full forms',()=>assert.equal(rewrite("I don’t like that colour.",1,'I do not like the color.'),'I do not like that color.'));
test('protect code, citations, URLs and line breaks',()=>{
  const fixed='\x60utilize\x60 [utilize] https://example.org/utilize\n\n';
  assert.equal(rewrite(fixed+'Utilize a pencil.'),fixed+'Use a pencil.');
});
test('do not pull contractions to sentence ends',()=>assert.equal(rewrite('Yes, I am.',2),'Yes, I am.'));
test('remove unintended repeats',()=>assert.equal(rewrite('Give me the the pen.'),'Give me the pen.'));
test('UTF-16 offsets after emoji',()=>assert.equal(rewrite('💭 Lets utilize this.'),'💭 Lets use this.'));
test('sample never appears in output',()=>assert.ok(!JSON.stringify(edit('Use this.',1,'Keep the cinnamon secret.')).includes('cinnamon')));
test('bounded work on large inputs',()=>assert.equal(edit('utilize '.repeat(3500)).changes.length,240));
test('preserve all-caps labels',()=>assert.equal(rewrite('UTILIZE OUR TOOLS.'),'UTILIZE OUR TOOLS.'));
test('empty text',()=>assert.equal(rewrite(''),''));
test('fix receive typo variants but protect quotes, URLs and all-caps',()=>{
  assert.equal(rewrite('I recieved the notes. We are recieving mail. She recieves the notes.'),'I received the notes. We are receiving mail. She receives the notes.');
  assert.equal(rewrite('Recieved with thanks.'),'Received with thanks.');
  assert.equal(rewrite('"I recieved the notes." We recieved the notes.'),'"I recieved the notes." We received the notes.');
  assert.equal(rewrite('See https://example.org/recieved and RECIEVED.'),'See https://example.org/recieved and RECIEVED.');
});

const {review}=require('../src/wording');
test('review shows exact locations and does not infer the author',()=>{
  const draft='💡 This is a game-changer. The last step is easy.';
  const r=review(draft);
  const hit=r.findings.find(x=>x.title==='Broad claim');
  assert.equal(draft.slice(hit.start,hit.end),'game-changer');
  assert.equal(r.sentences,2);
  assert.ok(!/probabilit|authorship|AI-written/i.test(JSON.stringify(r)));
});
test('checks ignore quoted material, code, links and common citations',()=>{
  const draft='“Moreover, a game-changer.” \x60game-changer\x60 https://example.org/game-changer (innovative, 2026) [robust]';
  assert.deepEqual(review(draft).findings,[]);
});
test('repeat detection requires three consecutive matching sentence openings',()=>{
  const a='We can walk. We can drive.';
  assert.equal(review(a).findings.length,0);
  const r=review(a+' We can swim.');
  assert.equal(r.findings.length,1);
  assert.equal(r.findings[0].title,'Repeated opening');
  assert.deepEqual(review(a+' Rain fell. We can swim.').findings,[]);
});
test('the checker identifies long sentences and highlights the whole sentence',()=>{
  const long='This is '+ 'a detailed description of the shoreline '.repeat(6)+'in winter.';
  const r=review('First. '+long);
  const hit=r.findings.find(f=>f.title==='Long sentence');
  assert.equal(('First. '+long).slice(hit.start,hit.end),long);
});
test('a sample contributes only aggregate comparisons',()=>{
  const r=review('Water drips. More rain.', 'SecretPassword. Never publish this writing.');
  assert.equal(r.samplePace,3);
  assert.ok(!JSON.stringify(r).includes('SecretPassword'));
});
test('notes on broad transitions and stacked openings are distinct from edits',()=>{
  const before='In conclusion, we made the decision to leave.';
  assert.match(review(before).findings[0].title,/Lead-in/);
  assert.equal(review(rewrite(before)).findings.length,0);
});
test('manual review is bounded, even with many matching phrases',()=>{
  const r=review('A game-changer. '.repeat(1000));
  assert.equal(r.findings.length,80);
  assert.ok(r.truncated);
});
test('protects recurring double is and preserves explicit qualifications',()=>{
  assert.equal(rewrite('What it is is complicated.'),'What it is is complicated.');
  assert.equal(rewrite('It is often the case that we miss it.'),'It is often the case that we miss it.');
});
test('trims wordy phrases and explains each edit',()=>{
  const s='For the purpose of testing, we took into consideration the shade.';
  assert.equal(rewrite(s),'For testing, we considered the shade.');
  assert.ok(edit(s).changes.every(x=>x.reason.length>8));
});
test('words and abbreviations with punctuation remain intact',()=>{
  assert.equal(review('Dr. Lee paid $3.50 on Friday. It worked.').sentences,2);
  assert.equal(rewrite('My favourite café has colour.',1,'I love that color.'),'My favorite café has color.');
});
test('an empty passage has no findings and no invalid numbers',()=>{
  const r=review(' \n');
  assert.deepEqual([r.words,r.sentences,r.longest,r.pace,r.findings.length],[0,0,0,0,0]);
});
