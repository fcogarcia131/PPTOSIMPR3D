// Red primero, para recibir las mejoras; si no hay conexión, la última copia.
const C='presupuestos-v4',BASE=['./','manifest.json','morgana-192.png','morgana-logo.jpg','jspdf.umd.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('presupuestos-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  // Android: archivos recibidos con «Compartir». Se guardan un momento y los lee la página.
  if(e.request.method==='POST'&&new URL(e.request.url).pathname.endsWith('/compartir')){
    e.respondWith((async()=>{
      const fs=(await e.request.formData()).getAll('f'),c=await caches.open('compartido');
      await Promise.all(fs.map((f,i)=>c.put('compartido/'+Date.now()+'-'+i,new Response(f,{headers:{'x-nombre':encodeURIComponent(f.name),'content-type':f.type||'application/octet-stream'}}))));
      return Response.redirect('./?compartido',303);
    })());return;
  }
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,e.request.mode==='navigate'?{cache:'no-cache'}:{}).then(r=>{
    if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}
    return r;
  }).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('./'):Response.error())));
});
