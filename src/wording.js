'use strict';
// Text enters the editor as data, never as source code.
const Writing = (() => {
  const words = s => s.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || [];
  function profile(text) {
    const count = words(text).length;
    const sentences = text.split(/[.!?]+(?:\s+|$)|\n+/).filter(s=>words(s).length).length;
    const contractions = text.match(/\b(?:\w+(?:n['’]t|['’](?:re|ll|ve|m))|(?:it|there|that|what|he|she)['’]s)\b/gi)||[];
    const full = text.match(/\b(?:(?:do|does|did|is|are|was|were|will|would|could|should|have|has|had|must) not|cannot|(?:we|they|you) are|(?:it|there|that|what|he|she) is|I am|(?:I|we|you|they) will)\b/gi)||[];
    const dialect = set => (text.match(set)||[]).length;
    const us = dialect(/\b(?:colors?|favorites?|centers?|behavior|organize|realize|honor)\b/gi);
    const uk = dialect(/\b(?:colours?|favourites?|centres?|behaviour|organise|realise|honour)\b/gi);
    return {count, sentences, pace:sentences?Math.round(count/sentences):0,
      informal:contractions.length>full.length?'short':full.length>contractions.length?'full':'',
      spelling:us>uk?'US':uk>us?'UK':'', curly:/[’]/.test(text)};
  }

  const rules=[
    ['for the purpose of','for'],['took into consideration','considered'],

    ['in the near future','soon'],
    ['at the present moment','now'],['in the process of trying to','trying to'],
    ['came to an agreement','agreed'],['reached an agreement','agreed'],
    ['gave an explanation of','explained'],['give an explanation of','explain'],
    ['make an attempt to','try to'],['made an attempt to','tried to'],
    ['on a monthly basis','monthly'],['on an annual basis','annually'],
    ['in the vicinity of','near'],
    ['in the direction of','toward'],
    ['make a comparison between','compare'],['made a comparison between','compared'],
    ['as a consequence of the fact that','because'],

    ['the question as to whether','the question of whether'],
    ['because of the fact that','because'],['has a preference for','prefers'],

    ['is dependent on','depends on'],['are dependent on','depend on'],
    ['with the intention of','with the aim of'],['in the final analysis','in the end'],
    ['a period of time','a period'],['for a period of','for'],['in the course of','during'],
    ['in advance of','before'],['in a large number of cases','often'],
    ['for the simple reason that','because'],['at this moment in time','now'],
    ['at the conclusion of','at the end of'],
    ['come to a decision','decide'],['came to a decision','decided'],
    ['during the time that','while'],['at the time when','when'],['a number of different','several'],
    ['have the opportunity to','have a chance to'],['on the grounds that','because'],
    ['in order to','to'],
    ['due to the fact that','because'],
    ['in spite of the fact that','although'],
    ['in the event that','if'],
    ['at this point in time','now'],
    ['at the present time','now'],
    ['prior to','before'],
    ['subsequent to','after'],
    ['in close proximity to','near'],
    ['a large number of','many'],
    ['a small number of','a few'],
    ['in a timely manner','promptly'],
    ['made the decision to','decided to'],
    ['make the decision to','decide to'],
    ['has the ability to','can'],
    ['have the ability to','can'],
    ['on a daily basis','daily'],
    ['each and every','every'],
    ['delve into','explore'],
    ['utilize','use'],
    ['utilized','used'],
    ['utilizing','using'],
    ['utilizes','uses'],
    ['commence','start'],
    ['demonstrates that','shows that'],
    ['gain a better understanding of','better understand'],
    ['has a tendency to','tends to'],
    ['take into consideration','consider'],
    ['as a result of the fact that','because'],
    ['with regard to','about'],
    ['in regards to','about'],
    ['on account of the fact that','because'],
    ['a plethora of','many'],['in the realm of','in'],['a multitude of','many'],
    ['in the context of this discussion','here'],['a variety of different','a variety of'],
    ['a wide range of different','a range of'],['in an effort to','to'],
    ['has the potential to','could'],['provides an opportunity to','offers a chance to'],
    ['despite the fact that','although'],
    ['with the exception of','except for'],['has come to the conclusion that','has concluded that'],
    ['came to the conclusion that','concluded that'],['come to the conclusion that','conclude that'],
    ['make use of','use'],['makes use of','uses'],['made use of','used'],['making use of','using'],
    ['plays a crucial role in','is key to'],['plays a pivotal role in','is key to'],
    ['in addition to the fact that','besides the fact that'],['in the absence of','without'],
    ['has a significant impact on','strongly affects'],['in light of the fact that','since'],
    ['a significant number of','many'],['for the reason that','because'],['on a regular basis','regularly'],
    ['throughout the course of','throughout'],['during the course of','during'],['in the majority of cases','usually'],
    ['in this day and age','today'],['in today’s modern world','today'],['in the not too distant future','soon'],
    ['in a manner that','in a way that'],['in a position to','able to'],
    ['is indicative of','suggests'],['embark on a journey to','set out to'],['a diverse array of','a range of'],
    ['a myriad of','many'],['delving into','exploring'],['delves into','explores'],['delved into','explored'],
    ['is of paramount importance','is essential'],
    ['in order for','for'],['the reason why','the reason'],
    ['by means of','through'],['at the earliest opportunity','as soon as possible'],['with respect to','about'],
    ['in conjunction with','along with'],['in relation to','about'],
    ['at a later date','later'],['in the very near future','very soon'],['on a weekly basis','weekly']
  ];

  const pairs=[['do not',"don't"],['did not',"didn't"],['does not',"doesn't"],['is not',"isn't"],['are not',"aren't"],['was not',"wasn't"],['were not',"weren't"],['cannot',"can't"],['could not',"couldn't"],['would not',"wouldn't"],['will not',"won't"],['we are',"we're"],['they are',"they're"],['you are',"you're"],['I am',"I'm"],['I will',"I'll"]];
  const spell=[['color','colour'],['colors','colours'],['favorite','favourite'],['favorites','favourites'],['organize','organise'],['realize','realise'],['center','centre'],['behavior','behaviour'],['honor','honour']];
  const protectedRE=/(?:\x60{3}[\s\S]*?(?:\x60{3}|$)|\x60[^\x60\n]*\x60|“(?:[^“”]|“[^“”]*”)*”|"[^"\n]*"|‘(?:[^‘’\n]|’(?=[\p{L}\p{N}]))*’|(?<![\p{L}\p{N}])'(?:[^'\n]|'(?=[\p{L}\p{N}]))+'(?![\p{L}\p{N}])|https?:\/\/\S+|www\.\S+|[\w.+-]{1,128}@[\w.-]{1,255}\.\w+|\[[^\[\]\n]*\]|\([^()\n]{0,300}\d{4}[^()\n]{0,300}\)|<[^<>\n]+>|(?:[$£€+-]?\d[\d,.:/\-]*\d|[$£€+-]?\d)(?:%|[a-zA-Z]+)?)/gu;
  function spans(text) {return Array.from(text.matchAll(protectedRE),m=>[m.index,m.index+m[0].length,m[0]]);}
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const adapt=(source,value)=>/^[A-Z]/.test(source)?cap(value):value;


  const mild=new Set(['in order to','due to the fact that','at this point in time','at the present time','made the decision to','make the decision to','on a daily basis','on a weekly basis','each and every','in the event that','make use of','made use of','making use of','makes use of','utilize','utilizes','utilized','utilizing','during the course of','at a later date','in order for','prior to','subsequent to']);
  const intro=/^(?:(?:in today['’]s (?:fast[- ]paced|rapidly (?:evolving|changing)|ever[- ]changing|modern|digital)(?: digital)? (?:world|society|landscape|age)|at the end of the day|as a matter of fact|in conclusion|needless to say|first and foremost|it is worth mentioning that|to sum up|moreover|furthermore|additionally|in summary|in this day and age),[ \t]+|(?:it(?: is|['’]s) (?:important|essential|crucial) to (?:note|remember|recognize|understand|acknowledge) that|it(?: is|['’]s) worth (?:noting|mentioning) that|it should be noted that|it goes without saying that|one thing to keep in mind is that)[ \t]+)/i;
  const escape=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  // Each change has a source range. The editor can undo any one independently.
  const fixes=[
    [/\b(you|we|they) has\b/gi,m=>m[1]+' have','Subject and verb'],
    [/\b(he|she) (have|do|are)\b/gi,m=>m[1]+' '+({have:'has',do:'does',are:'is'})[m[2].toLowerCase()],'Subject and verb'],
    [/\b(I|we|they) is\b/gi,m=>m[1]+(m[1].toLowerCase()==='i'?' am':' are'),'Subject and verb'],
    [/\b(we|they) was\b/gi,m=>m[1]+' were','Subject and verb'],
    [/\b(could|would|should|might|must) of (been|done|gone|seen|made|had|taken|known|said|left)\b/gi,m=>m[1]+' have '+m[2],'Modal verb'],
    [/\b(did|didn['’]t|did not) (went|saw|knew|took|made|said|wrote)\b/gi,
      m=>m[1]+' '+({went:'go',saw:'see',knew:'know',took:'take',made:'make',said:'say',wrote:'write'})[m[2].toLowerCase()],'After did, use the base verb'],
    [/\b(a) (apple|egg|orange|hour|honest|example|idea|option|umbrella|answer|important)\b/gi,
      m=>m[1]+'n '+m[2],'Indefinite article'],
    [/\b(an) (university|unique|user|useful|one-time|European|unit)\b/gi,
      m=>m[1][0]+' '+m[2],'Indefinite article'],
    [/\b(alot|teh|recieved|recieving|recieves|recieve|seperate|definately|untill|occured|becuase)\b/gi,
      m=>adapt(m[0],({alot:'a lot',teh:'the',recieved:'received',recieving:'receiving',recieves:'receives',recieve:'receive',seperate:'separate',definately:'definitely',untill:'until',occured:'occurred',becuase:'because'})[m[0].toLowerCase()]),'Common typo'],
    [/([a-zA-Z]) +,(?=[a-zA-Z]{2})/g,m=>m[1]+', ','Space around comma'],
    [/([a-zA-Z]) +([,!?;:.])(?=[ \n\t]|$)/g,m=>m[1]+m[2],'Space before punctuation'],
    [/([a-zA-Z])[,](?=[a-zA-Z]{2})/g,m=>m[1]+', ','Space after comma'],
    [/[a-z][!?](?=[A-Z][a-z])/g,m=>m[0]+' ','Space between sentences'],
  ];
  const compact=[
    ['at this particular point in time','now'],['in the month of','in'],
    ['with regard to','about'],['in the immediate vicinity of','near'],['on a regular basis','regularly'],
    ['the majority of','most'],['in the absence of','without'],
    ['is able to','can'],['are able to','can'],['in a position to','able to'],
    ['has the capacity to','can'],['have the capacity to','can'],['in an effort to','to'],
    ['make a choice','choose'],['give an indication of','indicate'],['provide assistance to','help'],
    ['made a change to','changed'],['for the duration of','throughout'],['a wide variety of','many'],
    ['at all times','always'],['during the course of','during'],
    ['it is possible that','perhaps'],['in the very near future','soon'],['at a time when','when'],
    ['consensus of opinion','consensus'],['basic essentials','essentials'],['advance planning','planning'],
    ['end result','result'],['future plans','plans'],['past history','history'],['final outcome','outcome']
  ];
  const common=new Set(('about after again against along also always another around away back because been before being best both came come could down each even every everyone first from going good have here into just know last like made make many more most much must never next once only other over same should since some than that their them then there these they thing things think this those through time very want were what when where which while will with would your under went need does having really different such often some each through still during however').split(' '));
  function measures(text){
    const tokens=words(text);
    const div=Math.max(1,tokens.length);
    const per100=n=>Math.round(100*n/div);
    const connective=(text.match(/(?:^|[.!?]\s+|\n)(?:however|moreover|meanwhile|therefore|also|so|but|then|instead|finally|first|next|yet|in addition|for example|in fact)\b/gi)||[]).length;
    const punctuation=(text.match(/[:;—!?]/g)||[]).length;
    return {longWords:per100(tokens.filter(t=>t.length>=7).length),punctuation:per100(punctuation),transitions:per100(connective)};
  }
  function grade(text,sentences){
    const tokens=words(text).filter(w=>/^[a-zA-Z'’-]+$/.test(w));
    if(tokens.length<30 || sentences<2)return null;
    const syllables=tokens.reduce((sum,t)=>{
      const cleaned=t.toLowerCase().replace(/['’]/g,'').replace(/(?:[^laeiouy]es|ed|[^aeiouy]e)$/,'').replace(/^y/,'');
      return sum+Math.max(1,(cleaned.match(/[aeiouy]+/g)||[]).length);
    },0);
    return Math.max(0,Math.round((.39*tokens.length/sentences+11.8*syllables/tokens.length-15.59)*10)/10);
  }
  function styleSummary(text,sample,pace){
    const here=measures(text),profileText=profile(text);
    const summary={...here,pace,words:profileText.count,spelling:profileText.spelling,
      contractions:profileText.informal,samples:0,advice:[]};
    if(!sample.trim())return summary;
    const reference=profile(sample);
    summary.samples=sample.trim().split(/\n\s*\n/).length;
    summary.reference={...measures(sample),pace:reference.pace,words:reference.count,spelling:reference.spelling,contractions:reference.informal};
    const advice=summary.advice;
    if(reference.count<30||summary.words<20){
      advice.push('Use at least 30 sample words and 20 draft words for a more useful comparison.');
    }else{
      if(pace>=reference.pace+5)advice.push('Your sentences run longer here. Try splitting the longest one.');
      if(pace<=reference.pace-5)advice.push('Your sentences are shorter here. Try joining two closely related ideas.');
      if(here.longWords>summary.reference.longWords+8)advice.push('You use more long words here. Look for a simpler verb.');
      if(here.punctuation>summary.reference.punctuation+4)advice.push('You use more emphatic punctuation here. Read the sentences aloud.');
      if(here.transitions>summary.reference.transitions+3)advice.push('More sentences start with transitions here. Try removing one.');
    }
    if(reference.informal&&profileText.informal&&reference.informal!==profileText.informal)advice.push('Your samples favor '+(reference.informal==='short'?'contractions.':'full verb forms.'));
    if(reference.spelling&&profileText.spelling&&reference.spelling!==profileText.spelling)advice.push('Your samples lean toward '+reference.spelling+' spelling.');
    return summary;
  }
  function edit(text, level=1, sample='', goal=0){
    const p=profile(sample), guarded=spans(text);
    const entries=new Map(rules.filter(([k])=>level>0||mild.has(k)));
    const apostrophe=sample && p.curly?"’":"'";
    const contract=level===2?'short':p.informal;
    const extra=[['should not',"shouldn't"],['have not',"haven't"],['has not',"hasn't"],['had not',"hadn't"],['must not',"mustn't"]];
    if(contract)for(const [full,short] of pairs.concat(extra)){
      if(contract==='short')entries.set(full.toLowerCase(),short.replace("'",apostrophe));
      else for(const s of [short,short.replace("'",'’')])entries.set(s.toLowerCase(),full);
    }
    if(p.spelling) for(const [us,uk] of spell) p.spelling==='UK'?entries.set(us,uk):entries.set(uk,us);
    const re=new RegExp('\\b(?:'+[...entries.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')\\b','gi');
    const changes=[];
    function add(start,end,after,reason='Shorter wording') {
      if(end<=start || changes.length>=240)return;
      let lo=0,hi=guarded.length;
      while(lo<hi){const k=(lo+hi)>>1;if(guarded[k][1]<=start)lo=k+1;else hi=k;}
      if(guarded[lo] && guarded[lo][0]<end)return;
      if(changes.some(e=>start<e.end&&end>e.start))return;
      const before=text.slice(start,end);
      if(before!==after)changes.push({start,end,before,after,reason});
    }
    for(const [pattern,replacement,reason] of fixes){
      for(const m of text.matchAll(pattern)){
        if(changes.length>=240)break;
        if(m[0].toUpperCase()===m[0] || (m[2] && /^[A-Z]/.test(m[2])))continue;
        if(reason==='Subject and verb' && !/(?:^|[.!?]\s+|\n\s*)$/u.test(text.slice(Math.max(0,m.index-20),m.index)))continue;
        add(m.index,m.index+m[0].length,replacement(m),reason);
      }
    }
    if(level>0){
      for(const m of text.matchAll(/(?:^|[.!?][ \t]+|\n[ \t]*)(?=[A-Za-z])/gm)){
        const start=m.index+m[0].length;
        const s=text.slice(start,start+420);
        let n=0;
        for(let count=0;count<4;count++){
          const pre=intro.exec(s.slice(n));
          if(!pre)break;
          n+=pre[0].length;
        }
        if(!n||!/[a-z]/i.test(s[n]||''))continue;
        const after=s.slice(n);
        re.lastIndex=0;
        const word=after.match(/^[a-z][a-z'’\-]*/i)[0];
        const phrase=re.exec(after);
        let first=word, rewrite=cap(word);
        if(phrase&&phrase.index===0&&canEdit(phrase[0],start+n)){
          first=phrase[0];rewrite=cap(entries.get(first.toLowerCase()));
        }
        add(start,start+n+first.length,rewrite,'Start with the main point');
        if(changes.length>=240)break;
      }
    }
    function canEdit(value,start){
      const end=start+value.length;
      const tail=text.slice(end,end+64);
      const left=text.slice(Math.max(0,start-160),start);
      // JS word boundaries split accented text and compounds. Do not edit a fragment.
      if(/[\p{L}\p{M}\p{N}_-]$/u.test(left)||/^[\p{L}\p{M}\p{N}_-]/u.test(tail))return false;
      // "Can" replaces a finite verb, never an infinitive or the verb after "do".
      // Restrict the guard to this clause so the next sentence can still be shortened.
      if(/^(?:has|have) the (?:ability|capacity|potential) to$/i.test(value)){
        const clause=left.split(/[.!?;,:\n]/).pop().trim();
        if(!clause || /\b(?:(?:do|does|did|will|would|can|could|must|may|might|should|shall|need|dare)(?:n['’]t)?|won['’]t|can['’]t|cannot|not|to|never|hardly|barely|without)\b(?:\s+[\p{L}’'-]+){0,5}$/iu.test(clause))return false;
        if(/(?:['’](?:ll|d|ve)|n['’]t)$/i.test(clause))return false;
      }
      if(value.toUpperCase()===value||/[A-Z]/.test(value.slice(1)))return false;
      if(/^(we are|you are|they are|I am|I will)$/i.test(value)&&/^(?:\s*(?:$|[.?!,;:])| not\b)/i.test(tail))return false;
      if(/^(are not|is not|will not|do not|does not|did not|would not|could not|should not|must not|was not|were not|have not|has not|had not|cannot)$/i.test(value)&&/^\s+only\b/i.test(tail))return false;
      if(/^(color|center|honor|favo[u]?rite|colour|centre|honour)$/i.test(value)&&/^[A-Z]/.test(value))return false;
      return true;
    }
    re.lastIndex=0;
    for(const m of text.matchAll(re)){
      if(changes.length>=240)break;
      const end=m.index+m[0].length;
      if(canEdit(m[0],m.index))add(m.index,end,adapt(m[0],entries.get(m[0].toLowerCase())),/[’']/.test(m[0]+entries.get(m[0].toLowerCase()))?'Contraction preference':spell.some(pair=>pair.includes(m[0].toLowerCase()))?'Sample spelling':'Shorter wording');
    }
    for(const m of text.matchAll(/\b(the|a|to|and|of|in|for|on|with|from|this)[ \t]+\1\b/gi)){
      if(changes.length>=240)break;add(m.index,m.index+m[0].length,m[1],'Repeated word');
    }
    // Fit only adds phrase-level edits. Never discard an entire clause to hit a target.
    const target=Number.isInteger(goal)&&goal>=1&&goal<=30000?goal:0;
    if(target){
      let remaining=words(text).length-target;
      for(const c of changes)remaining-=words(c.before).length-words(c.after).length;
      if(remaining>0){
        const opts=new Map([...rules,...compact]);
        const fit=new RegExp('\\b(?:'+[...opts.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')\\b','gi');
        const choices=[];
        for(const m of text.matchAll(fit)){
          const before=m[0],after=adapt(before,opts.get(before.toLowerCase()));
          const saved=words(before).length-words(after).length;
          if(saved>0 && canEdit(before,m.index))choices.push({start:m.index,before,after,saved});
        }
        choices.sort((a,b)=>b.saved-a.saved||a.start-b.start);
        for(const c of choices){
          if(remaining<=0||changes.length>=240)break;
          const prior=changes.length;
          add(c.start,c.start+c.before.length,c.after,'Word target');
          if(changes.length>prior)remaining-=c.saved;
        }
      }
    }
    changes.sort((a,b)=>a.start-b.start);
    let hint='';
    if(/\b(?:game[- ]changer|a testament to|unlock the potential|seamlessly|cutting[- ]edge|revolutionary|multifaceted|transformative|ever[- ]evolving|myriad|groundbreaking|revolutionize|tapestry|robust|innovative)\b/i.test(text))
      hint='Try a concrete example where the draft makes a broad claim.';
    else if(text.split(/[.!?\n]+/).some(s=>words(s).length>38))hint='Try splitting the longest sentence where the idea changes.';
    return {changes,count:words(text).length,hint};
  }

  // Label observable patterns only. UTF-16 positions match AppKit and DOM ranges.
  function review(text, sample=''){
    const count=words(text).length, findings=[];
    const masked=text.replace(protectedRE,m=>m.replace(/[^\n]/g,' '));
    let longest=0,total=0,cursor=0,prev='',repeat=0,truncated=false;
    function note(start,end,title,tip) {
      if(start<0 || end<=start || end>text.length)return;
      if(findings.length>=80){truncated=true;return;}
      findings.push({start,end,title,tip});
    }
    function sentence(stop) {
      let start=cursor;
      cursor=stop;
      while(start<stop && /\s/.test(text[start]))start++;
      while(stop>start && /\s/.test(text[stop-1]))stop--;
      if(stop===start)return;
      const line=text.slice(start,stop), len=words(line).length;
      if(!len)return;
      total++; longest=Math.max(longest,len);
      const plain=masked.slice(start,stop);
      if(!words(plain).length){prev='';repeat=0;return;}
      const broad=/\b(?:game[- ]changer|a testament to|unlock the potential|seamlessly|cutting[- ]edge|revolutionary|multifaceted|transformative|ever[- ]evolving|groundbreaking|revolutionize|robust|innovative|profound impact|pivotal role|crucial role|unprecedented)\b/i.exec(plain);
      if(broad)note(start+broad.index,start+broad.index+broad[0].length,'Broad claim','What changed, and for whom? Try a specific result or example.');
      const opening=intro.exec(plain);
      if(opening)note(start,start+opening[0].trimEnd().length,'Lead-in','Try starting with the main point. Keep the transition if it connects two ideas.');
      const first=/^([a-z]+[ \t]+[a-z]+)\b/i.exec(plain);
      const phrase=first?first[1].toLowerCase().replace(/[ \t]+/g,' '):'';
      repeat=phrase && phrase===prev ? repeat+1 : 1;
      if(repeat===3)note(start,start+first[1].length,'Repeated opening','Three sentences start the same way. Keep the rhythm if it is deliberate.');
      prev=phrase;
      const filler=/\b(?:in order to|due to the fact that|at this point in time|for the purpose of|because of the fact that|made the decision to|take into consideration|on a daily basis|in the event that)\b/i.exec(plain);
      if(filler)note(start+filler.index,start+filler.index+filler[0].length,'Wordy phrase','Try a shorter verb or connector. Check that the meaning stays intact.');
      if(len>=32)note(start,stop,'Long sentence',len+' words. Look for a second idea you could give its own sentence.');
    }
    for(const end of text.matchAll(/[.!?]+(?:[’”"')\]]+)?(?=\s|$)|\n+/g)){
      if(end[0]==='.' && end.index+1<text.length && /\b(?:Dr|Mr|Ms|Mrs|Prof|Sr|Jr|St|e\.g|i\.e)$/i.test(text.slice(Math.max(0,end.index-6),end.index)))continue;
      sentence(end.index+end[0].length);
      if(end[0].includes('\n\n')){prev='';repeat=0;}
    }
    sentence(text.length);
    const pace=total?Math.round(count/total):0;
    const repeated=new Map();
    for(const m of masked.matchAll(/\b[a-zA-Z]{5,}\b/g)){
      const key=m[0].toLowerCase();
      if(common.has(key))continue;
      const item=repeated.get(key)||{first:m.index,count:0};
      item.count++;repeated.set(key,item);
    }
    const frequent=[...repeated.entries()].filter(([,v])=>v.count>=3).sort((a,b)=>b[1].count-a[1].count).slice(0,5);
    for(const [word,v] of frequent)note(v.first,v.first+word.length,'Repeated word','“'+word+'” appears '+v.count+' times. Keep repeated terms when precision matters.');
    const style=styleSummary(text,sample,pace);
    return {style,grade:grade(text,total),words:count,sentences:total,pace,longest,findings,truncated,
      samplePace:sample.trim()?review(sample).pace:0};
  }
  return {edit,profile,review};
})();
function folioReview(text,sample){return Writing.review(text,sample);}
function folioEdit(text,level,sample,goal){return Writing.edit(text,level,sample,goal);}
if(typeof module!=='undefined')module.exports=Writing;
