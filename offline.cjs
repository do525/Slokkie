// Het spel en de spelkaarten mogen offline. Een privé-uitnodiging of kamer nooit.
const fs=require('node:fs'),path=require('node:path');
const sum=require('node:crypto').createHash('sha256');
const files=fs.readdirSync('Slokkie',{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='sw.js')
 .map(x=>path.relative('Slokkie',path.join(x.parentPath,x.name)).split(path.sep).join('/')).sort();
for(const f of files)sum.update(f).update(fs.readFileSync('Slokkie/'+f));
const revision=sum.digest('hex').slice(0,16);
fs.writeFileSync('Slokkie/sw.js',`// Dit bestand wordt gegenereerd door offline.cjs.
const cacheName='slokkie-${revision}';
const files=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName);
 await store.addAll(files.map(file=>new Request(file,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('slokkie-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||u.pathname.includes('/api/'))return;
 const key=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(!files.includes(key))return;
 event.respondWith((async()=>{
   const cached=await (await caches.open(cacheName)).match(new URL(key,self.registration.scope));
   return cached||fetch(req);
 })());
});
`);
console.log(files.length+' spelbestanden voor offline gebruik.');
