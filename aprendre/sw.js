const key='bosc-bruna-2',base=self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./app.webmanifest','./fox.png'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(base))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request.mode==='navigate'?base:e.request))))}
