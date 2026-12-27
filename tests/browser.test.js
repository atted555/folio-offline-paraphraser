'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../build/Folio-Offline.html'),'utf8');
const panel=()=>{
  let exported='', copied='';
  const elements={};
  function createElement(tag){
    return {tag,value:'',children:[],textContent:'',hidden:false,append(n){this.children.push(n);},
      setAttribute(k,v){this[k]=v;},replaceChildren(){this.children=[];},
      focus(){},scrollIntoView(){},select(){},setSelectionRange(a,b){this.selected=this.value.slice(a,b);},
      showModal(){this.open=true;},close(){this.open=false;this.onclose();},
      click(){if(!this.disabled)return this.onclick?.();},
      querySelectorAll(tag){return this.children.flatMap(n=>n.children).filter(n=>n.tag===tag);}
    };
  }
  for(const m of html.matchAll(/<(\w+)[^>]*? id="([^"]+)"/g))elements[m[2]]=createElement(m[1]);
  for(const id of ['tabs','modes'])elements[id].children=Array.from({length:3},()=>createElement('button'));
  const context=vm.createContext({document:{getElementById:id=>elements[id],createElement},
    navigator:{clipboard:{writeText:async s=>{copied=s;}}},window:{confirm:()=>true},
    Blob,URL:{createObjectURL(blob){exported=blob;return 'blob:demo';},revokeObjectURL(){}},
    setTimeout(fn){fn();},clearTimeout(){}});
  for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(src,context);
  return {el:elements,downloaded:()=>exported.text(),copied:()=>copied};
};
test('portable file has no network, model or storage dependencies',()=>{
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<script src|<link |fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|classifier\.js|experiments\/|\.innerHTML|sendBeacon/);
  assert.match(html,/MIT License/);
});
test('review navigates and highlights the exact phrase',()=>{
  const {el}=panel();el.example.click();el.items.children[0].click();
  assert.equal(el.draft.selected,'In today’s fast-paced world,');
  el.tabs.children[1].click();assert.match(el.meta.textContent,/^0 to review/);
});
test('opt out of one edit and change mode',()=>{
  const {el}=panel();el.example.click();el.tabs.children[2].click();
  const first=el.items.querySelectorAll('input')[0];first.checked=false;first.onchange();
  assert.match(el.output.value,/^In today/);el.modes.children[2].click();
  assert.match(el.output.value,/^We don't need/);
});
test('exports contain only the rewrite, never the voice sample',async()=>{
  const {el,downloaded,copied}=panel();
  el.voice.click();el.sample.value='The colour of the old canoe.';el.use.click();
  el.draft.value='We use this color.';el.draft.oninput();
  assert.equal(el.output.value,'We use this colour.');
  el.output.value='Edited by hand.';el.output.oninput();el.download.click();await el.copy.click();
  assert.equal(await downloaded(),'Edited by hand.');assert.equal(copied(),'Edited by hand.');
  el.clearAll.click();el.voice.click();assert.equal(el.sample.value+el.output.value+el.draft.value,'');
});
test('large pastes remove any stale copy and export actions',()=>{
  const {el}=panel();el.example.click();el.draft.value='a'.repeat(30001);el.draft.oninput();
  assert.equal(el.output.value,'');assert.ok(el.copy.disabled&&el.download.disabled);
});
test('markup stays plain text through the editor',()=>{
  const {el}=panel();
  el.draft.value='<strong>Some text.</strong>';el.draft.oninput();assert.equal(el.output.value,el.draft.value);
});
