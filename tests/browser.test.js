'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../build/Folio-Offline.html'),'utf8');
const panel=(confirm=()=>true,protocol='file:')=>{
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
    navigator:{clipboard:{writeText:async s=>{copied=s;}}},window:{confirm},
    Blob,TextDecoder,URL:{createObjectURL(blob){exported=blob;return 'blob:demo';},revokeObjectURL(){}},
    setTimeout(fn){fn();},clearTimeout(){},location:{protocol}});
  for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(src,context);
  return {el:elements,downloaded:()=>exported.text(),copied:()=>copied};
};
test('hosted pages reveal download and star links',()=>{
  const hosted=panel(()=>true,'https:');
  assert.equal(hosted.el.siteLinks.hidden,false);
  const offline=panel();
  assert.equal(offline.el.siteLinks.hidden,true);
});
test('portable file has no network, model or storage dependencies',()=>{
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<script src|<link |fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|classifier\.js|experiments\/|\.innerHTML|sendBeacon/);
  assert.match(html,/MIT License/);
  assert.match(html,/https:\/\/github\.com\/laxdrip\/folio-offline-paraphraser\/releases\/latest/);
  assert.match(html,/href="https:\/\/github\.com\/laxdrip\/folio-offline-paraphraser"/);
  assert.match(html,/Get Mac menu bar app &amp; offline builds/);
  assert.match(html,/Star on GitHub/);
  assert.match(html,/id="siteLinks"/);
  assert.match(html,/id="macOpenHelp"/);
  assert.match(html,/Mac blocked the app\? How to open/);
  assert.match(html,/click <strong>Done<\/strong> \(not Move to Trash\)/);
  assert.match(html,/Open Anyway/);
  assert.match(html,/xattr -dr com\.apple\.quarantine \/Applications\/Folio\.app/);
});
test('README tells Mac users how to open Folio the first time',()=>{
  const readme=fs.readFileSync(path.join(__dirname,'../README.md'),'utf8');
  assert.match(readme,/First time opening Folio on Mac\?/);
  assert.match(readme,/paid Apple Developer ID/);
  assert.match(readme,/click \*\*Done\*\*/);
  assert.match(readme,/Open Anyway/);
  assert.match(readme,/xattr -dr com\.apple\.quarantine \/Applications\/Folio\.app/);
  assert.match(readme,/Do not disable macOS system protections globally/);
  assert.match(readme,/sh build\.sh/);
});
test('README and mobile docs describe the roadmap and Android debug APK',()=>{
  const readme=fs.readFileSync(path.join(__dirname,'../README.md'),'utf8');
  const roadmap=fs.readFileSync(path.join(__dirname,'../ROADMAP.md'),'utf8');
  const mobile=fs.readFileSync(path.join(__dirname,'../mobile/README.md'),'utf8');
  const contributing=fs.readFileSync(path.join(__dirname,'../CONTRIBUTING.md'),'utf8');
  assert.match(readme,/## Roadmap/);
  assert.match(readme,/ROADMAP\.md/);
  assert.match(readme,/Folio-Android-debug\.apk/);
  assert.match(readme,/debug-signed test APK/);
  assert.match(readme,/good first issues/);
  assert.match(roadmap,/does not add accounts, tracking, analytics, network calls/);
  assert.match(mobile,/debug-signed test build/);
  assert.match(mobile,/Folio-Android-debug\.apk/);
  assert.match(mobile,/not a Play Store package/);
  assert.match(contributing,/good first issue/);
  assert.match(contributing,/issues\/4/);
  assert.match(contributing,/node build-web\.js/);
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
test('target state follows edited text and clears without retaining counts',()=>{
  const {el}=panel();el.draft.value='We are able to provide assistance to students.';el.draft.oninput();
  el.targetWords.value='4';el.fit.click();assert.equal(el.output.value,'We can help students.');
  assert.match(el.targetNote.textContent,/Within limit/);
  el.output.value='We can help these students.';el.output.oninput();assert.match(el.targetNote.textContent,/1 over/);
  el.clearAll.click();assert.equal(el.targetNote.textContent+el.targetWords.value,'');
  assert.equal(el.styleRows.children.length,0);
});
test('a file import converts Windows line endings and preserves Markdown text',async()=>{
  const {el}=panel();const file=new Blob(['# Notes\r\nWe should of gone.']);
  el.openFile.files=[{name:'notes.md',size:file.size,arrayBuffer:()=>file.arrayBuffer()}];
  await el.openFile.onchange();
  assert.equal(el.draft.value,'# Notes\nWe should of gone.');
  assert.equal(el.output.value,'# Notes\nWe should have gone.');
  el.openFile.files=[{name:'private.docx',size:120}];
  await el.openFile.onchange();assert.equal(el.output.value,'# Notes\nWe should have gone.');
  assert.ok(!el.ioError.textContent.includes('private'));
});
test('clearing discards any pending file content',async()=>{
  const {el}=panel();let complete;
  el.openFile.files=[{name:'sample.txt',size:20,arrayBuffer:()=>new Promise(r=>{complete=r;})}];
  const loading=el.openFile.onchange();el.clearAll.click();
  complete(new TextEncoder().encode('Fictional draft').buffer);await loading;
  assert.equal(el.draft.value+el.output.value,'');
});
test('style summaries and Markdown exports never contain sample prose',async()=>{
  const {el,downloaded}=panel();el.voice.click();
  el.sample.value='The colour of a canoe.\n\nAn AmberCandle floats.';el.use.click();el.example.click();
  assert.match(el.voiceSummary.textContent,/2 sample/);
  assert.ok(!JSON.stringify(el.styleRows).includes('AmberCandle'));
  el.saveMD.click();assert.equal(await downloaded(),el.output.value);
  el.clearAll.click();assert.equal(el.sample.value+el.advice.textContent,'');
});

test('manual changes survive cancelled clear, mode, target and sample actions',()=>{
  const {el}=panel(()=>false);
  el.example.click();el.targetWords.value='21';el.fit.click();
  el.output.value='Handwritten ending.';el.output.oninput();
  const draft=el.draft.value;
  el.clear.click();el.clearAll.click();el.reset.click();el.modes.children[2].click();
  el.voice.click();el.sample.value='A fictional sample.';el.use.click();
  assert.equal(el.sheet.open,true);el.cancel.click();
  el.targetWords.value='5';el.fit.click();
  assert.equal(el.targetWords.value,'21');
  assert.equal(el.draft.value,draft);
  assert.equal(el.output.value,'Handwritten ending.');
  assert.equal(el.modes.children[1]['aria-pressed'],'true');
});
test('the latest import wins even when the first file is slower',async()=>{
  const {el}=panel();let first;
  el.openFile.files=[{name:'one.md',size:10,arrayBuffer:()=>new Promise(r=>{first=r;})}];
  const slow=el.openFile.onchange();
  el.openFile.files=[{name:'two.txt',size:11,arrayBuffer:async()=>new TextEncoder().encode('Latest file').buffer}];
  await el.openFile.onchange();
  first(new TextEncoder().encode('First file').buffer);await slow;
  assert.equal(el.draft.value,'Latest file');
  assert.equal(el.output.value,'Latest file');
});
test('a rewrite that grows past the limit keeps the original and reports why',()=>{
  const {el}=panel();
  el.draft.value='We met a friend. '.repeat(1764)+'alot alot   ';
  assert.equal(el.draft.value.length,30000);
  el.draft.oninput();
  assert.match(el.ioError.textContent,/30,000/);
  assert.equal(el.output.value,el.draft.value);
  el.draft.value='alot';el.draft.oninput();
  assert.equal(el.ioError.textContent,'');assert.equal(el.output.value,'a lot');
});
test('applying the same valid target clears an earlier invalid value warning',()=>{
  const {el}=panel();el.example.click();
  el.targetWords.value='24';el.fit.click();el.targetWords.value='0';el.fit.click();
  assert.match(el.targetNote.textContent,/whole number/);
  el.targetWords.value='24';el.fit.click();
  assert.match(el.targetNote.textContent,/Within limit/);
});
