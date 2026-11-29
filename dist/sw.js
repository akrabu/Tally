const CACHE='tally-v4';
const SHELL=['./','./index.html','./styles.css','./themes.css','./screen.css','./app.js','./theme.js','./model.js','./dial.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./fonts/dm-sans-400.woff','./fonts/dm-sans-500.woff','./fonts/dm-sans-600.woff','./fonts/dm-sans-700.woff','./fonts/manrope-400.woff','./fonts/manrope-500.woff','./fonts/manrope-600.woff','./fonts/manrope-700.woff','./fonts/manrope-800.woff'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!SHELL.some(path=>new URL(path,self.location).pathname===url.pathname))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok&&response.type!=='opaqueredirect'&&!response.redirected){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;}).catch(async()=>{const cached=await caches.match(event.request);if(cached)return cached;if(event.request.mode==='navigate'){const shell=await caches.match('./index.html');if(shell)return shell;}return Response.error();}));
});
