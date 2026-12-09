const VERSION='0.31';
const SAMPLE_REV='original-502-v1';
const PREFIX='technolab-'+self.registration.scope+'-';
const CACHE=PREFIX+VERSION;
const SAMPLE_CACHE=PREFIX+'samples-'+SAMPLE_REV;
const SHELL=['index.html','manifest.webmanifest','pwa.js','icon-180.png','icon-192.png','icon-512.png'];
const SAMPLES=Array.from({length:7},(_,i)=>'samples-0'+(i+1)+'.js');
const url=a=>new URL(a,self.registration.scope).href;
// These historical releases all use the identical original 502-sample files.
const COMPATIBLE=Array.from({length:12},(_,i)=>PREFIX+'0.'+(16+i));
async function download(a){const r=await fetch(new Request(url(a),{cache:'reload'}));if(!r.ok)throw Error('Download failed: '+a);return r}
async function sampleResponse(a){const c=await caches.open(SAMPLE_CACHE);let r=await c.match(url(a));if(r)return r;for(const old of COMPATIBLE){if(!await caches.has(old))continue;r=await caches.match(url(a),{cacheName:old});if(r){await c.put(url(a),r.clone());return r}}r=await download(a);await c.put(url(a),r.clone());return r}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 const responses=await Promise.all(SHELL.map(async a=>[a,await download(a)]));
 const index=responses.find(([a])=>a==='index.html')[1];
 if(!(await index.clone().text()).includes('Beta '+VERSION))throw Error('Release not fully published');
 const pwa=responses.find(([a])=>a==='pwa.js')[1];
 if(!(await pwa.clone().text()).includes("const PAGE_VERSION='"+VERSION+"'"))throw Error('Update script not fully published');
 await Promise.all(responses.map(([a,r])=>c.put(url(a),r)));
 for(const a of SAMPLES)await sampleResponse(a);
 // Deliberately wait for explicit user approval or all old clients to close.
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Keep other version caches until installation has completed; only remove old shell caches.
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE&&k!==SAMPLE_CACHE&&!k.startsWith(PREFIX+'samples-'))await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='ACTIVATE_UPDATE'){e.waitUntil(self.skipWaiting());return}
 if(e.data?.type==='VERSION_STATUS'&&e.ports[0])e.waitUntil((async()=>{
 const c=await caches.open(CACHE),s=await caches.open(SAMPLE_CACHE);
 const present=await Promise.all([...SHELL.map(a=>c.match(url(a))),...SAMPLES.map(a=>s.match(url(a)))]);
 e.ports[0].postMessage({version:VERSION,offlineReady:present.every(Boolean)});
 })());
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('index.html',self.registration.scope).pathname)){
 // Keep HTML and its release assets consistent. Online checks update the whole release atomically.
 e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(url('index.html'))||fetch(e.request)})());return;
 }
 const a=SAMPLES.find(a=>url(a)===u.href);if(a){e.respondWith(sampleResponse(a));return}
 if(SHELL.some(a=>url(a)===u.href))e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||fetch(e.request)})());
});
