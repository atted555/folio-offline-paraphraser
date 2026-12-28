'use strict';
require('../build-web');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../build/Folio-Offline.html'),'utf8')
  .replace('</style>','#download,#saveMD{display:none}</style>');
for(const dir of ['../build/mobile','ios/Folio.swiftpm']){
  const folder=path.join(__dirname,dir);
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'Folio.html'),html);
}
