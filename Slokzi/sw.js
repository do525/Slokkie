// Dit bestand wordt gegenereerd door offline.cjs.
const cacheName='slokzi-0fc9839ee87abdcd';
const files=["LICENSE-qrcode.txt","LICENSE-three.txt","app.js","assets/apple-touch-icon.png","assets/dompurify/LICENSE","assets/dompurify/LICENSE-MPL","assets/dompurify/purify.min.js","assets/favicon-96.png","assets/fredoka/LICENSE","assets/fredoka/fredoka-latin-wght-normal.woff2","assets/icon-192.png","assets/icon-512.png","assets/nunito/LICENSE","assets/nunito/nunito-latin-wght-normal.woff2","assets/party.svg","assets/slokzi.svg","assets/spotlight/circuit-0.webp","assets/spotlight/circuit-1.webp","assets/spotlight/circuit-2.webp","assets/spotlight/circuit-3.webp","assets/spotlight/circuit-4.webp","assets/spotlight/circuit-5.webp","assets/spotlight/circuit-6.webp","assets/spotlight/circuit-7.webp","assets/spotlight/karts.webp","assets/spotlight/rif.webp","assets/spotlight/rijders.webp","assets/spotlight/set-1.webp","assets/spotlight/set-2.webp","assets/spotlight/set-3.webp","assets/spotlight/set-4.webp","assets/spotlight/vonken.svg","data-basis.js","firebase-config.js","firebase-room.js","games-board.js","games-party.js","gokspellen.css","gokspellen.js","index.html","kamer.js","kart-race.js","lang/de-kaarten.js","lang/de.js","lang/en-kaarten.js","lang/en.js","lang/es-kaarten.js","lang/es.js","lang/fr-kaarten.js","lang/fr.js","lang/kaartvolgorde.js","layouts/menu.css","layouts/menu.js","layouts/vonk.svg","library.js","manifest.webmanifest","motion-controls.js","neon-race-art.js","privacy.html","race-circuits.js","race-controls.css","race-controls.js","race.css","release-config.js","release.css","release.js","responsive.css","room-sync.js","slokkenrit.css","slokkenrit.js","slokzi.css","slokzi.js","speelveld.css","speelveld.js","spotlight.css","spotlight.js","startbeeld.js","style.css","tafel.css","talen.js","three-r128.min.js","uitslag.js","vraagkaarten.js","vraagspellen.css","vraagspellen.js","vragen.js"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName);
 await store.addAll(files.map(file=>new Request(file,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('slokzi-')&&key!==cacheName)await caches.delete(key);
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
