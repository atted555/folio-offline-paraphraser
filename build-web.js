'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const insert=p=>{
  const s=read(p); if(/<\/script/i.test(s)) throw Error('Invalid inline script');return s;
};
const html=read('web/index.html').replace('/* FOLIO_ENGINE */',()=>insert('src/wording.js')).replace('/* FOLIO_UI */',()=>insert('web/editor.js'));
fs.mkdirSync(path.join(__dirname,'build'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'build/Folio-Offline.html'),html+'\n<!--\n'+read('LICENSE')+'\n-->\n');
