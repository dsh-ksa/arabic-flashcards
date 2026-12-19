// Offline cache: the app shell is cached on install, everything else (fonts) on first use.
const CACHE='arcards-v4';
const AUDIO=["audio/p1-10.mp3", "audio/p1-11.mp3", "audio/p1-12.mp3", "audio/p1-13.mp3", "audio/p1-14.mp3", "audio/p1-15.mp3", "audio/p1-16.mp3", "audio/p1-17.mp3", "audio/p1-18.mp3", "audio/p1-2.mp3", "audio/p1-3.mp3", "audio/p1-4.mp3", "audio/p1-5.mp3", "audio/p1-6.mp3", "audio/p1-7.mp3", "audio/p1-8.mp3", "audio/p1-9.mp3", "audio/p2-1.mp3", "audio/p2-10.mp3", "audio/p2-11.mp3", "audio/p2-2.mp3", "audio/p2-3.mp3", "audio/p2-4.mp3", "audio/p2-5.mp3", "audio/p2-6.mp3", "audio/p2-7.mp3", "audio/p2-8.mp3", "audio/p2-9.mp3", "audio/p3-1.mp3", "audio/p3-10.mp3", "audio/p3-11.mp3", "audio/p3-12.mp3", "audio/p3-13.mp3", "audio/p3-2.mp3", "audio/p3-3.mp3", "audio/p3-4.mp3", "audio/p3-5.mp3", "audio/p3-6.mp3", "audio/p3-7.mp3", "audio/p3-8.mp3", "audio/p3-9.mp3", "audio/p4-1.mp3", "audio/p4-10.mp3", "audio/p4-11.mp3", "audio/p4-12.mp3", "audio/p4-13.mp3", "audio/p4-14.mp3", "audio/p4-15.mp3", "audio/p4-16.mp3", "audio/p4-17.mp3", "audio/p4-18.mp3", "audio/p4-2.mp3", "audio/p4-3.mp3", "audio/p4-4.mp3", "audio/p4-5.mp3", "audio/p4-6.mp3", "audio/p4-7.mp3", "audio/p4-8.mp3", "audio/p4-9.mp3", "audio/p5-1.mp3", "audio/p5-10.mp3", "audio/p5-11.mp3", "audio/p5-12.mp3", "audio/p5-13.mp3", "audio/p5-14.mp3", "audio/p5-15.mp3", "audio/p5-16.mp3", "audio/p5-17.mp3", "audio/p5-18.mp3", "audio/p5-2.mp3", "audio/p5-3.mp3", "audio/p5-4.mp3", "audio/p5-5.mp3", "audio/p5-6.mp3", "audio/p5-7.mp3", "audio/p5-8.mp3", "audio/p5-9.mp3", "audio/p6-1.mp3", "audio/p6-2.mp3", "audio/p6-3.mp3"];
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'].concat(AUDIO);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const page=e.request.mode==='navigate'||new URL(e.request.url).pathname.endsWith('index.html');
  if(page){
    // Network first for the page so new lessons show up; fall back to cache offline.
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r})));
});
