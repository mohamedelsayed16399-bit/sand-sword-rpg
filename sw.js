// Service Worker — إصلاح أوفلاين 2026-12-27 (sand-sword-rpg)
const CACHE='sand-sword-rpg-fix20261227-v1-182804cf-3d29';
const CORE=["./", "./index.html", "./three.min.js", "./scene3d.js", "../shared3d/pack.js", "./sw.js", "./manifest.json", "./icon.svg", "./icon-512.png", "./install.js", "./perf.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sand-sword-rpg-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return; // خارجي: شبكة فقط، لا نرجع HTML مكان سكريبت
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
   const net=fetch(e.request).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(e.request,c))}return res}).catch(()=>null);
   if(hit){net.catch(()=>{});return hit}
   return net.then(res=>res||(e.request.mode==='navigate'?caches.match('./index.html', './three.min.js', './scene3d.js', '../shared3d/pack.js'):new Response('',{status:504,statusText:'offline'})));
 }));
});
