const PREFIX='technolab-'+self.registration.scope+'-';
const CACHE=PREFIX+'0.16';
const ASSETS=["./index.html", "./manifest.webmanifest", "./pwa.js", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./samples-01.js", "./samples-02.js", "./samples-03.js", "./samples-04.js", "./samples-05.js", "./samples-06.js", "./samples-07.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS);})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const url=new URL(e.request.url);if(!url.href.startsWith(self.registration.scope))return;if(e.request.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match('./index.html'))||fetch(e.request);})());return;}if(!ASSETS.some(a=>new URL(a,self.registration.scope).href===url.href))return;e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(e.request))||fetch(e.request);})());});
