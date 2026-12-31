const C="bible-v12",F=["./","index.html","schedule.js","summaries.js","research.js","board.js","books.js","config.js","manifest.json","icon.svg","research/tabernacle.html","research/breastpiece-3d.html","research/offerings.html","research/camp.html"];
// Script libraries that research projects load from a CDN. Saved on first visit so projects work offline.
const CDN=["https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js","https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"];
const HOSTS=["cdn.jsdelivr.net","cdnjs.cloudflare.com"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all([...F.map(u=>c.add(u).catch(()=>{})),...CDN.map(u=>fetch(u).then(r=>r.ok&&c.put(u,r)).catch(()=>{}))])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET")return;
if(u.origin!==location.origin){if(!HOSTS.includes(u.hostname))return;
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(m=>m||fetch(q).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(q,c));return r})));return}
e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r}).catch(()=>caches.match(q,{ignoreSearch:true})))});
