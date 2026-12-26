const ver='moj-piec-79405216e6';
const files=['./','./index.html','./icon-192.png','./icon-512.png','./manifest.webmanifest','./start.webp','./foods.webp','./400Regular.woff','./700Bold.woff','./OFL.txt'];
self.addEventListener('install',e=>e.waitUntil(caches.open(ver).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==ver&&k.startsWith('moj-piec-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(ver).then(async c=>{let hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
 if(e.request.mode==='navigate')return (await c.match('./index.html'))||fetch(e.request);
 return fetch(e.request)}))
});