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
  const protectedRE=/(?:\x60{3}[\s\S]*?(?:\x60{3}|$)|\x60[^\x60\n]*\x60|“[^“”]*”|"[^"\n]*"|‘[^‘’\n]*’|(?<!\w)'[^'\n]+'(?!\w)|https?:\/\/\S+|www\.\S+|[\w.+-]{1,128}@[\w.-]{1,255}\.\w+|\[[^\[\]\n]*\]|\([^()\n]{0,300}\d{4}[^()\n]{0,300}\)|<[^<>\n]+>|(?:[$£€+-]?\d[\d,.:/\-]*\d|[$£€+-]?\d)(?:%|[a-zA-Z]+)?)/gu;
  function spans(text) {return Array.from(text.matchAll(protectedRE),m=>[m.index,m.index+m[0].length,m[0]]);}
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const adapt=(source,value)=>/^[A-Z]/.test(source)?cap(value):value;


  const mild=new Set(['in order to','due to the fact that','at this point in time','at the present time','made the decision to','make the decision to','on a daily basis','on a weekly basis','each and every','in the event that','make use of','made use of','making use of','makes use of','utilize','utilizes','utilized','utilizing','during the course of','at a later date','in order for','prior to','subsequent to']);
  const intro=/^(?:(?:in today['’]s (?:fast[- ]paced|rapidly (?:evolving|changing)|ever[- ]changing|modern|digital)(?: digital)? (?:world|society|landscape|age)|at the end of the day|as a matter of fact|in conclusion|needless to say|first and foremost|it is worth mentioning that|to sum up|moreover|furthermore|additionally|in summary|in this day and age),[ \t]+|(?:it(?: is|['’]s) (?:important|essential|crucial) to (?:note|remember|recognize|understand|acknowledge) that|it(?: is|['’]s) worth (?:noting|mentioning) that|it should be noted that|it goes without saying that|one thing to keep in mind is that|it is often the case that)[ \t]+)/i;
  const escape=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  function edit(text, level=1, sample=''){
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
    function add(start,end,after) {
      if(end<=start || changes.length>=240)return;
      let lo=0,hi=guarded.length;
      while(lo<hi){const k=(lo+hi)>>1;if(guarded[k][1]<=start)lo=k+1;else hi=k;}
      if(guarded[lo] && guarded[lo][0]<end)return;
      if(changes.some(e=>start<e.end&&end>e.start))return;
      const before=text.slice(start,end);
      if(before!==after)changes.push({start,end,before,after});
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
        if(phrase&&phrase.index===0&&canEdit(phrase[0],after.slice(phrase[0].length))){
          first=phrase[0];rewrite=cap(entries.get(first.toLowerCase()));
        }
        add(start,start+n+first.length,rewrite);
        if(changes.length>=240)break;
      }
    }
    function canEdit(value,tail){
      if(value.toUpperCase()===value||/[A-Z]/.test(value.slice(1)))return false;
      if(/^(we are|you are|they are|I am|I will)$/i.test(value)&&/^(?:\s*(?:$|[.?!,;:])| not\b)/i.test(tail))return false;
      if(/^(are not|is not|will not|do not|did not|would not|could not|should not|must not|was not|were not)$/i.test(value)&&/^\s+only\b/i.test(tail))return false;
      if(/^(color|center|honor|favo[u]?rite|colour|centre|honour)$/i.test(value)&&/^[A-Z]/.test(value))return false;
      return true;
    }
    re.lastIndex=0;
    for(const m of text.matchAll(re)){
      if(changes.length>=240)break;
      const end=m.index+m[0].length;
      if(canEdit(m[0],text.slice(end,end+35)))add(m.index,end,adapt(m[0],entries.get(m[0].toLowerCase())));
    }
    for(const m of text.matchAll(/\b(the|a|to|and|of|in|for|on|with|from|this|is)[ \t]+\1\b/gi)){
      if(changes.length>=240)break;add(m.index,m.index+m[0].length,m[1]);
    }
    changes.sort((a,b)=>a.start-b.start);
    let hint='';
    if(/\b(?:game[- ]changer|a testament to|unlock the potential|seamlessly|cutting[- ]edge|revolutionary|multifaceted|transformative|ever[- ]evolving|myriad|groundbreaking|revolutionize|tapestry|robust|innovative)\b/i.test(text))
      hint='Try a concrete example where the draft makes a broad claim.';
    else if(text.split(/[.!?\n]+/).some(s=>words(s).length>38))hint='Try splitting the longest sentence where the idea changes.';
    return {changes,count:words(text).length,hint};
  }
  return {edit,profile};
})();
function folioEdit(text,level,sample){return Writing.edit(text,level,sample);}
if(typeof module!=='undefined')module.exports=Writing;
