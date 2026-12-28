// يجعل الصفحة والمكتبة تعملان دون إنترنت (ملفات اللعبة يديرها loader.js)
const C='shells-riot-shell';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),lib=u.hostname=='cdn.jsdelivr.net';
  const page=u.origin==location.origin&&(e.request.mode=='navigate'||/\.(html|js)$/.test(u.pathname));
  if(e.request.method!='GET'||!(lib||page))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(lib){const h=await c.match(e.request);if(h)return h}
    try{const r=await fetch(e.request,lib?{}:{cache:'no-cache'});if(r.ok)c.put(e.request,r.clone());return r}
    catch(err){const h=await c.match(e.request);if(h)return h;throw err}
  })());
});
