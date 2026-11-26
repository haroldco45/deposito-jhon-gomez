const C='djg-v2';
const A=['./','index.html','manifest.json','ofertas.json','instagram.json','icon-192.png','icon-512.png','img/logo.png','img/ancheta.jpg','img/aguardiente.jpg','img/tendera.jpg','img/tienda.jpg','img/sahagun.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  // red primero para index y ofertas (siempre al día), caché si no hay señal
  if(u.pathname.endsWith('/')||u.pathname.endsWith('.html')||u.pathname.endsWith('.json')){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
