const V='mv-6767387c27',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='mv-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url); if(r.method!=='GET')return;
  if(u.origin===location.origin&&(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname))){
    /* pagina principale: prima la rete (così vedi subito l'aggiornamento), se manca o è lenta la copia salvata */
    e.respondWith(new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('lenta')),4000);fetch(u.href,{cache:'no-cache'}).then(x=>{clearTimeout(t);if(x&&x.ok){const cp=x.clone();caches.open(V).then(c=>c.put('index.html',cp))}ok(x)},er=>{clearTimeout(t);ko(er)})}).catch(()=>caches.match('index.html',{ignoreSearch:true}).then(h=>h||Response.error())));
  } else if(u.origin===location.origin){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())));
  } else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('mv-fonts').then(c=>c.match(r).then(h=>{const f=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>h);return h||f})));
  }
});
