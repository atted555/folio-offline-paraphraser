'use strict';
(() => {
const $=id=>document.getElementById(id);
const original=$('draft'),rewrite=$('output'),items=$('items');
const modes=[...$('modes').children], tabs=[...$('tabs').children];
let level=1,tab=0,voice='',manual=false,changes=[],timer,version=0;
const off=new Set();
const demo='In today’s fast-paced world, it is important to note that we do not need to utilize every new tool.\n\nIn order to save time, I made the decision to keep the one I already know.';
function node(tag,value,parent=items){
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
}
function active(list,index){list.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));}
function lengthText(r){return r.words+' word'+(r.words===1?'':'s')+' · '+r.sentences+' sentence'+(r.sentences===1?'':'s');}
let goal=0;
function updateGoal(count){
  const area=$('targetNote');
  $('unfit').hidden=!goal;
  area.setAttribute('data-over',String(!!goal&&count>goal));
  area.textContent=!goal?'':count==null?'Target of '+goal+' words':
    count<=goal?count+' of '+goal+' words · Within limit':
    (count-goal)+' over · Try trimming a long sentence. Nothing was cut off.';
}
function stylePanel(a,b){
  const s=a.style,t=b.style,r=s.reference;
  $('styleRows').replaceChildren();
  const count=key=>[s[key],t[key],r?.[key]];
  const stats=[
    ['Words',...count('words')],['Words per sentence',...count('pace')],
    ['Long words (%)',...count('longWords')],['Transitions per 100 words',...count('transitions')],
    ['Punctuation per 100 words',...count('punctuation')],
    ['Approx. US grade',a.grade,b.grade,voice?Writing.review(voice).grade:null],
    ['Spelling',...count('spelling')],['Verb forms',...count('contractions').map(x=>x==='short'?'Short':x==='full'?'Full':'')]
  ];
  for(const [label,...values] of stats){
    const row=node('tr','',$('styleRows'));
    node('th',label,row).setAttribute('scope','row');
    for(const value of values)node('td',value===0?'0':value==null||value===''?'—':String(value),row);
  }
  $('voiceSummary').textContent=r?s.samples+' sample paragraph'+(s.samples===1?'':'s')+' · '+r.words+' words':'Add a paragraph or two under My voice to compare your style.';
  $('advice').textContent=s.advice.join(' ')||(r?'The original is close to your samples on the measures checked.':'');
}
function clearStats(){
  $('styleRows').replaceChildren();$('advice').textContent='';
  $('voiceSummary').textContent='Start with a draft to compare your writing.';
  updateGoal(null);
}
$('fit').onclick=()=>{
  const value=$('targetWords').value.trim();
  const next=value===''?0:Number(value);
  if((value && (!Number.isInteger(next)||next<1||next>30000))||$('targetWords').validity?.badInput){
    $('targetNote').textContent='Choose a whole number from 1 to 30,000.';return;
  }
  if(next!==goal && approve()){goal=next;refresh();}
  else {
    $('targetWords').value=goal?String(goal):'';
    updateGoal(rewrite.disabled||rewrite.value.length>30000?null:Writing.review(rewrite.value).words);
  }
};
$('targetWords').onkeydown=e=>{if(e.key==='Enter')$('fit').click();};
$('unfit').onclick=()=>{$('targetWords').value='';$('fit').click();};
const night=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: dark)'):null;
function theme(){
  const mode=$('theme').value;
  document.documentElement?.setAttribute('data-theme',mode==='system'?(night?.matches?'night':'paper'):mode);
}
$('theme').onchange=theme;night?.addEventListener('change',theme);theme();
$('importFile').onclick=()=>$('openFile').click();
$('openFile').onchange=async()=>{
  const f=$('openFile').files[0],v=++version;
  $('openFile').value='';$('ioError').textContent='';
  if(!f)return;
  if(!/\.(txt|md|markdown)$/i.test(f.name)||f.size>120000){
    $('ioError').textContent='Use a UTF-8 .txt or .md file up to 30,000 characters.';return;
  }
  try{
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()).replace(/\r\n?/g,'\n');
    if(v!==version)return;
    if(!text.trim()||text.length>30000||text.includes('\0'))throw Error();
    if(original.value&&!window.confirm('Replace the current draft and rewrite with this file?'))return;
    original.value=text;tab=0;refresh();original.focus();
  }catch{if(v===version)$('ioError').textContent='Could not open this file. Choose UTF-8 text up to 30,000 characters.';}
};
function review(){
  if(!original.value || original.value.length>30000 || rewrite.value.length>30000) return;
  active(tabs,tab);
  const a=Writing.review(original.value,voice), b=Writing.review(rewrite.value,voice);
  const diff=b.words-a.words;
  stylePanel(a,b);updateGoal(b.words);
  $('inStats').textContent=lengthText(a)+(a.grade===null?'':' · Grade ~'+a.grade);
  $('outStats').textContent=lengthText(b)+(b.grade===null?'':' · Grade ~'+b.grade);
  $('wordStatus').textContent=(diff===0?'Same word count':Math.abs(diff)+' word'+(Math.abs(diff)===1?'':'s')+(diff<0?' shorter':' longer'));
  $('copy').disabled=$('download').disabled=$('saveMD').disabled=!rewrite.value;
  $('reset').hidden=!manual;
  items.replaceChildren();
  if(tab===2){
    $('meta').textContent=manual?'Your manual edits are active. Reset the rewrite to review the suggestions again.':(changes.length-off.size)+' of '+changes.length+' edits applied. Uncheck a suggestion to keep your original wording.'+(changes.length===240?' Showing up to 240 edits.':'');
    if(manual)return;
    changes.forEach((c,i)=>{
      const label=node('label','');
      const box=node('input','',label);box.type='checkbox';box.checked=!off.has(i);
      node('del',c.before,label);node('span','→',label);node('ins',c.after,label);node('small',c.reason,label);
      box.onchange=()=>{
        if(box.checked)off.delete(i);else off.add(i);
        const pos=items.scrollTop;
        apply(); items.scrollTop=pos;
        items.querySelectorAll('input')[i]?.focus({preventScroll:true});
      };
    });
    return;
  }
  const r=tab?b:a, target=tab?rewrite:original;
  $('meta').textContent=r.findings.length+(r.truncated?'+':'')+' to review · Average '+r.pace+' words per sentence · Longest '+r.longest+(r.samplePace?' · Your sample averages '+r.samplePace:'');
  if(!r.findings.length)node('p','No matching patterns. Read through the draft for meaning and accuracy.');
  r.findings.forEach(f=>{
    const btn=node('button','');
    node('b',f.title,btn);
    node('span',f.tip,btn);
    node('em','Locate ↗',btn);
    btn.onclick=()=>{
      target.focus();target.setSelectionRange(f.start,f.end);
      target.scrollIntoView({block:'nearest'});
    };
  });
}
function apply(){
  version++;
  let text=original.value;
  for(let i=changes.length-1;i>=0;i--){
    if(off.has(i))continue;
    const c=changes[i];text=text.slice(0,c.start)+c.after+text.slice(c.end);
  }
  if(text.length>30000){
    rewrite.value=original.value;
    off.clear();
    changes.forEach((_,i)=>off.add(i));
    manual=false;
    review();
    $('ioError').textContent='The rewrite would exceed 30,000 characters. Kept your original. Try a shorter section.';
    return;
  }
  $('ioError').textContent='';
  rewrite.value=text;manual=false;review();
}
function blank(){
  clearStats();$('ioError').textContent='';clearTimeout(timer);version++;off.clear();manual=false;changes=[];
  items.replaceChildren();rewrite.value='';rewrite.disabled=true;
  $('reset').hidden=true;$('copy').disabled=$('download').disabled=$('saveMD').disabled=true;
  for(const id of ['wordStatus','inStats','outStats','meta'])$(id).textContent='';
  $('example').hidden=!!original.value;$('clear').hidden=!original.value;
  $('limit').textContent=original.value.length?original.value.length.toLocaleString()+' / 30,000':'Up to 30,000 characters';
}
function refresh(){
  blank();active(modes,level);active(tabs,tab);
  if(!original.value.trim()){$('meta').textContent='Start with a draft to review wording, repetition and sentence length.';return;}
  if(original.value.length>30000){$('meta').textContent='Use a shorter section. Your original is unchanged.';return;}
  changes=Writing.edit(original.value,level,voice,goal).changes;
  rewrite.disabled=false;apply();
}
function approve(){return !manual||window.confirm('This will replace your manual edits. Continue?');}
original.onbeforeinput=e=>{if(manual&&!approve())e.preventDefault();};
original.oninput=()=>{blank();timer=setTimeout(refresh,130);};
rewrite.oninput=()=>{
  version++;manual=true;clearTimeout(timer);items.replaceChildren();
  $('copy').disabled=$('download').disabled=$('saveMD').disabled=!rewrite.value;
  $('reset').hidden=false;
  if(rewrite.value.length>30000){
    clearStats();$('meta').textContent='Shorten the rewrite to 30,000 characters to check it.';
    $('outStats').textContent='';$('wordStatus').textContent='Manually edited';return;
  }
  timer=setTimeout(review,120);
};
modes.forEach((el,i)=>el.onclick=()=>{if(i!==level&&approve()){level=i;refresh();}});
tabs.forEach((el,i)=>el.onclick=()=>{tab=i;active(tabs,i);if(!rewrite.disabled&&rewrite.value.length<=30000)review();});
$('example').onclick=()=>{original.value=demo;refresh();rewrite.scrollIntoView({block:'nearest'});};
$('reset').onclick=()=>{if(approve()){clearTimeout(timer);apply();}};
$('voice').onclick=()=>{$('sample').value=voice;$('sampleError').textContent='';$('sheet').showModal();};
$('sheet').onclose=()=>{$('sample').value='';};
$('cancel').onclick=()=>$('sheet').close();
function useSample(value) {
  if(value.length>4000){$('sampleError').textContent='Choose a sample of up to 4,000 characters.';return;}
  if(value!==voice&&!approve())return;
  $('sheet').close();
  if(value===voice)return;
  voice=value;$('voice').textContent=voice?'My voice ✓':'My voice';refresh();
}
$('use').onclick=()=>useSample($('sample').value.trim());
$('remove').onclick=()=>useSample('');
function clearDraft(){original.value='';tab=0;refresh();original.focus();}
$('clear').onclick=()=>{if(approve())clearDraft();};
$('clearAll').onclick=()=>{if(!approve())return;goal=0;$('targetWords').value='';voice='';$('sample').value='';$('voice').textContent='My voice';clearDraft();};
$('copy').onclick=async()=>{
  const v=version;
  try{
    await navigator.clipboard.writeText(rewrite.value);
    if(v===version)$('wordStatus').textContent='Copied';
  }catch{
    if(v!==version)return;
    rewrite.focus();rewrite.select();$('wordStatus').textContent='Selected. Use Copy.';
  }
};
function save(suffix){
  const url=URL.createObjectURL(new Blob([rewrite.value],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Folio-Rewrite.'+suffix;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('download').onclick=()=>save('txt');
$('saveMD').onclick=()=>save('md');
$('siteLinks').hidden=!(typeof location==='object'&&/^https?:$/.test(location.protocol));
refresh();
})();