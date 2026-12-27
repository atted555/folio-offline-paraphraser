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
