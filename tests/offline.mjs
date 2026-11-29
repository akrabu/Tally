import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

// The public host redirects /index.html to /. Mimic fetch's redirect policy
// during installation, then disconnect and request both supported launch URLs.
export async function checkOfflineLaunch(){
  const dist=new URL('../dist/',import.meta.url);
  const location=new URL('https://tally.test/sw.js');
  const handlers=new Map();
  const previousCaches=['tally-v12','tally-v0.0.2','other-app'];
  const stores=new Map(previousCaches.map(key=>[key,new Map()]));
  let offline=false;
  let staleApp=false;
  let activationRequests=0;
  const caches={
    keys:async()=>[...stores.keys()],
    delete:async key=>stores.delete(key),
    open:async name=>{
      if(!stores.has(name))stores.set(name,new Map());
      const entries=stores.get(name);
      return {
        put:async(key,response)=>entries.set(key,response),
        match:async key=>entries.get(key)?.clone()
      };
    }
  };
  const fetch=async(input,options)=>{
    const url=new URL(input.url||input,location);
    if(offline)throw new Error('Network unavailable');
    if(url.pathname==='/index.html' && options?.redirect==='error')throw new Error('Redirect rejected');
    if(staleApp && url.pathname==='/app.js')return new Response("const APP_VERSION='0.0.2';");
    const filename=url.pathname.slice(1)||'index.html';
    return new Response(await readFile(new URL(filename,dist)),{
      headers:{'Content-Type':filename.endsWith('.html')?'text/html':'application/octet-stream'}
    });
  };
  const self={
    location,clients:{claim:async()=>{}},skipWaiting:async()=>{activationRequests++;},
    addEventListener:(type,handler)=>handlers.set(type,handler)
  };
  runInNewContext(await readFile(new URL('sw.js',dist),'utf8'),{URL,fetch,self,caches});
  const dispatch=async(type,data)=>{
    let completion;
    handlers.get(type)({data,waitUntil:task=>{completion=task;}});
    await completion;
  };
  const app=await readFile(new URL('app.js',dist),'utf8');
  const version=app.match(/^const APP_VERSION='(\d+\.\d+\.\d+)';$/m)?.[1];
  assert(version,'Settings needs a semantic app version');
  const currentCache=`tally-v${version}`;
  staleApp=true;
  await assert.rejects(dispatch('install'),/App files are still updating/);
  assert.deepEqual(await caches.keys(),[...previousCaches,currentCache]);
  assert.equal(activationRequests,0);
  staleApp=false;
  await dispatch('install');
  assert.deepEqual(await caches.keys(),[...previousCaches,currentCache]);
  await dispatch('message','anything-else');
  assert.equal(activationRequests,0);
  await dispatch('message','activate-update');
  assert.equal(activationRequests,1);
  await dispatch('activate');
  assert.deepEqual(await caches.keys(),['other-app',currentCache]);
  offline=true;
  const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',dist),'utf8'));
  for(const path of [manifest.start_url,'/index.html','/?launch=homescreen','/app.js','/updates.js']){
    let response;
    handlers.get('fetch')({
      request:{url:new URL(path,location).href,method:'GET'},
      respondWith:task=>{response=task;}
    });
    const file=await response;
    assert(file?.ok,'Offline response for '+path);
    const expected=path.endsWith('.js')?path.slice(1):'index.html';
    assert.equal(await file.text(),await readFile(new URL(expected,dist),'utf8'));
  }
}
