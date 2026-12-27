const ver='moj-piec-c13dc59f43c5f5';
const files=["./", "./400Regular.woff", "./700Bold.woff", "./OFL.txt", "./app.js", "./data.js", "./domowe.webp", "./everyday.webp", "./foods.webp", "./garden.webp", "./help.js", "./icon-192.png", "./icon-512.png", "./index.html", "./manifest.webmanifest", "./numbers.js", "./polish.webp", "./refs.js", "./roast.webp", "./start.webp", "./steps.js", "./style.css", "./visual.js"];

self.addEventListener('install',e=>e.waitUntil(caches.open(ver).then(c=>c.addAll(files.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==ver&&k.startsWith('moj-piec-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(ver).then(async c=>{
  const result=await c.match(e.request,{ignoreSearch:true});
  if(result)return result;
  if(e.request.mode==='navigate')return (await c.match('./index.html'))||fetch(e.request);
  return fetch(e.request);
 }))
});
