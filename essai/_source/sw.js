/* Service worker de la version d'essai : ne touche qu'à ses propres fichiers (dossier essai/) */
const PREFIXE='classline-essai-',CACHE=PREFIXE+'__V__',ASSETS=__ASSETS__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith(PREFIXE)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(!u.href.startsWith(self.registration.scope))return;const cle=u.origin+u.pathname;
 e.respondWith(fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(x=>{if(x&&x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(cle,c)).catch(()=>{})}return x}).catch(()=>caches.open(CACHE).then(c=>c.match(cle).then(x=>x||(r.mode==='navigate'?c.match('./index.html'):Response.error())))))});
