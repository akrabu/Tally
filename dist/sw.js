const CACHE='tally-v0.0.2';
const SHELL=['./','./styles.css','./themes.css','./screen.css','./app.js','./theme.js','./model.js','./dial.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./fonts/dm-sans-400.woff','./fonts/dm-sans-500.woff','./fonts/dm-sans-600.woff','./fonts/dm-sans-700.woff','./fonts/manrope-400.woff','./fonts/manrope-500.woff','./fonts/manrope-600.woff','./fonts/manrope-700.woff','./fonts/manrope-800.woff'];

const shellByPath=new Map(SHELL.map(path=>[new URL(path,self.location).pathname,path]));

// The host redirects /index.html to /. Serve both from the canonical cached page.
shellByPath.set(new URL('./index.html',self.location).pathname,'./');

async function installShell(){
 const cache=await caches.open(CACHE);
 await Promise.all(SHELL.map(async path=>{
  const response=await fetch(new URL(path,self.location),{cache:'reload',redirect:'error'});
  if(!response.ok)throw new Error('Could not cache '+path);
  if(path==='./'){
   if(!(await response.clone().text()).includes('<meta name="application-name" content="Tally">'))throw new Error('Unexpected app shell');
  }else if((response.headers.get('Content-Type')||'').includes('text/html'))throw new Error('Unexpected asset content');
  await cache.put(path,response);
 }));
}
// Open tabs keep their current shell until the next worker can activate as a unit.
self.addEventListener('install',event=>event.waitUntil(installShell()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>/^tally-v\d+(?:\.\d+\.\d+)?$/.test(key)&&key!==CACHE).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),asset=shellByPath.get(url.pathname);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!asset)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return await cache.match(asset)||fetch(event.request);
 })());
});
