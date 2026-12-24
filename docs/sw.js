const prefix='subtitle-mask-'+self.registration.scope+'-',key=prefix+'v6-floating';
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./index.html','./app.js?v=6','./app.webmanifest','./icon.png','./icon512.png','./icon192.png','./apple-touch-icon.png','./scenes/beam.jpg','./scenes/sunset.jpg','./scenes/aurora.jpg','./scenes/city.jpg','./scenes/subtitles.jpg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==key).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.headers.has('range')||e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true}))));
});
