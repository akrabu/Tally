import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

// The public host redirects /index.html to /. Mimic fetch's redirect policy
// during installation, then disconnect and request both supported launch URLs.
export async function checkOfflineLaunch(){
  const dist=new URL('../dist/',import.meta.url);
  const location=new URL('https://tally.test/sw.js');
  const handlers=new Map();
  const entries=new Map();
  let offline=false;
  const cache={
    put:async(key,response)=>entries.set(key,response),
    match:async key=>entries.get(key)?.clone()
  };
  const fetch=async(input,options)=>{
    const url=new URL(input.url||input,location);
    if(offline)throw new Error('Network unavailable');
    if(url.pathname==='/index.html' && options?.redirect==='error')throw new Error('Redirect rejected');
    const filename=url.pathname.slice(1)||'index.html';
    return new Response(await readFile(new URL(filename,dist)),{
      headers:{'Content-Type':filename.endsWith('.html')?'text/html':'application/octet-stream'}
    });
  };
  const self={location,addEventListener:(type,handler)=>handlers.set(type,handler)};
  runInNewContext(await readFile(new URL('sw.js',dist),'utf8'),{URL,fetch,self,caches:{open:async()=>cache}});
  let install;
  handlers.get('install')({waitUntil:task=>{install=task;}});
  await install;
  offline=true;
  const manifest=JSON.parse(await readFile(new URL('manifest.webmanifest',dist),'utf8'));
  for(const path of [manifest.start_url,'/index.html','/?launch=homescreen','/app.js']){
    let response;
    handlers.get('fetch')({
      request:{url:new URL(path,location).href,method:'GET'},
      respondWith:task=>{response=task;}
    });
    const file=await response;
    assert(file?.ok,'Offline response for '+path);
    const expected=path==='/app.js'?'app.js':'index.html';
    assert.equal(await file.text(),await readFile(new URL(expected,dist),'utf8'));
  }
}
