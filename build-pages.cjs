'use strict';
// Maak een zelfstandig GitHub Pages-bestand, ook voor uploads zonder submappen.
const fs = require('node:fs');
const path = require('node:path');
const src = file => fs.readFileSync(path.join(__dirname,'docs',file));
const read = file => src(file).toString('utf8').replace(/\r\n/g,'\n');
const types = {'.woff2':'font/woff2','.svg':'image/svg+xml'};
function build() {
  const scripts=[];
  const html=read('index.html')
    .replace(/<link rel="stylesheet" href="([\w.-]+\.css)(?:\?[^"]*)?">/g,(_,name)=>{
      const css=read(name).replace(/url\(assets\/([\w.-]+)\)/g,(_,asset)=>{
        const type=types[path.extname(asset)];
        if(!type) throw Error('Onbekend bestand '+asset);
        return 'url("data:'+type+';base64,'+src('assets/'+asset).toString('base64')+'")';
      });
      return '<style>\n'+css+'\n</style>';
    })
    .replace(/^\s*<script defer src="([\w./-]+\.js)(?:\?[^"]*)?"><\/script>/gm,(_,name)=>{
      scripts.push('<script>\n'+read(name).replace(/<\/script/gi,'<\\/script')+'\n</script>');
      return '';
    });
  const licenses=['three','qrcode','anton','dmsans'].map(name=>read('assets/'+name+'-LICENSE.txt'));
  // Een inline script voert meteen uit. Plaats de scripts na de spelinterface.
  return html.replace('</body>',()=>scripts.join('\n')+'\n<script type="text/plain" id="licenses">\n'+licenses.join('\n')+'\n</script>\n</body>');
}
if(require.main===module){
  fs.writeFileSync(path.join(__dirname,'index.html'),build());
  console.log('index.html voor de hoofdmap van GitHub Pages is bijgewerkt.');
}
module.exports=build;
