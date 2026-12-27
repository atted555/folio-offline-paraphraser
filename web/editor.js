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
function review(){
  if(!original.value || original.value.length>30000 || rewrite.value.length>30000) return;
  active(tabs,tab);
  const a=Writing.review(original.value,voice), b=Writing.review(rewrite.value,voice);
  const diff=b.words-a.words;
  $('inStats').textContent=lengthText(a);
  $('outStats').textContent=lengthText(b);
  $('wordStatus').textContent=(diff===0?'Same word count':Math.abs(diff)+' word'+(Math.abs(diff)===1?'':'s')+(diff<0?' shorter':' longer'));
  $('copy').disabled=$('download').disabled=!rewrite.value;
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
  rewrite.value=text;manual=false;review();
}
function blank(){
  clearTimeout(timer);version++;off.clear();manual=false;changes=[];
  items.replaceChildren();rewrite.value='';rewrite.disabled=true;
  $('reset').hidden=true;$('copy').disabled=$('download').disabled=true;
  for(const id of ['wordStatus','inStats','outStats','meta'])$(id).textContent='';
  $('example').hidden=!!original.value;$('clear').hidden=!original.value;
  $('limit').textContent=original.value.length?original.value.length.toLocaleString()+' / 30,000':'Up to 30,000 characters';
}
function refresh(){
  blank();active(modes,level);active(tabs,tab);
  if(!original.value.trim()){$('meta').textContent='Start with a draft to review wording, repetition and sentence length.';return;}
  if(original.value.length>30000){$('meta').textContent='Use a shorter section. Your original is unchanged.';return;}
  changes=Writing.edit(original.value,level,voice).changes;
  rewrite.disabled=false;apply();
}
function approve(){return !manual||window.confirm('Regenerate the rewrite? This replaces your manual edits.');}
original.onbeforeinput=e=>{if(manual&&!approve())e.preventDefault();};
original.oninput=()=>{blank();timer=setTimeout(refresh,130);};
rewrite.oninput=()=>{
  version++;manual=true;clearTimeout(timer);items.replaceChildren();
  $('copy').disabled=$('download').disabled=!rewrite.value;
  $('reset').hidden=false;
  if(rewrite.value.length>30000){
    $('meta').textContent='Shorten the rewrite to 30,000 characters to check it.';
    $('outStats').textContent='';$('wordStatus').textContent='Manually edited';return;
  }
  timer=setTimeout(review,120);
};
modes.forEach((el,i)=>el.onclick=()=>{if(i!==level&&approve()){level=i;refresh();}});
tabs.forEach((el,i)=>el.onclick=()=>{tab=i;active(tabs,i);if(!rewrite.disabled&&rewrite.value.length<=30000)review();});
$('example').onclick=()=>{original.value=demo;refresh();};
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
$('clear').onclick=()=>{original.value='';tab=0;refresh();original.focus();};
$('clearAll').onclick=()=>{voice='';$('sample').value='';$('voice').textContent='My voice';$('clear').click();};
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
$('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([rewrite.value],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='Folio-Rewrite.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
refresh();
})();