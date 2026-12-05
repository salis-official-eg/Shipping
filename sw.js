/* Salis Shipping — app shell cache so the app opens and shows the last copy of the orders with no network. */
const V='salis-ship-v1';
const SHELL=['./','./index.html','./supabase.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let url;try{url=new URL(req.url)}catch(err){return}
  if(url.origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{
      if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put('./index.html',cp)).catch(()=>{})}
      return r;
    }).catch(()=>caches.match('./index.html').then(hit=>hit||caches.match('./')).then(hit=>hit||new Response('<h1>مفيش نت</h1>',{headers:{'content-type':'text/html; charset=utf-8'},status:200}))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{
      if(r&&r.status===200){const cp=r.clone();caches.open(V).then(c=>c.put(req,cp)).catch(()=>{})}
      return r;
    }).catch(()=>hit);
    return hit||net;
  }));
});
