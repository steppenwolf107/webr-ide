// Service worker of the R IDE. It does two things:
// 1. Keeps the app, R and the packages on the device, for a faster start and work without internet.
// 2. Adds the two headers that let R be interrupted, which GitHub Pages cannot send.
const APP='app-1',LIB='lib-1';
const SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const HOSTS=['webr.r-wasm.org','repo.r-wasm.org','cdn.jsdelivr.net'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(APP);await c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  // Other apps on the same github.io address share this storage, so only own caches are removed.
  for(const k of await caches.keys())if(/^(app|lib)-\d+$/.test(k)&&k!=APP&&k!=LIB)await caches.delete(k);
  await self.clients.claim()})()));

// A copy with the headers for cross-origin isolation. The body is already decompressed here, so its old length is wrong.
function isolate(r){
  if(r.type=='opaque'||r.type=='error'||r.status==304)return r;
  const h=new Headers(r.headers);h.delete('content-encoding');h.delete('content-length');
  h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','cross-origin');
  return new Response([204,205].includes(r.status)?null:r.body,{status:r.status,statusText:r.statusText,headers:h})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// Newest version first, the stored copy when there is no connection or it takes too long.
async function fresh(e,cache,key,req,ms){
  const c=await caches.open(cache),old=await c.match(key);
  const net=fetch(req).then(async r=>{if(r.ok){const k=r.clone();e.waitUntil(c.put(key,k).catch(()=>{}))}return r});
  if(!old)return net;
  net.catch(()=>{});
  return Promise.race([net.then(r=>r.status>=500?old:r,()=>old),wait(ms).then(()=>old)])}

// Files whose address contains a version never change.
async function kept(e,url){
  const c=await caches.open(LIB),old=await c.match(url);if(old)return old;
  const r=await fetch(url,{mode:'cors',credentials:'omit'});
  // webR asks for a few files that do not exist. Offline it needs the same answer again.
  if(r.status==200||r.status==404&&new URL(url).host=='webr.r-wasm.org'){const k=r.clone();e.waitUntil(c.put(url,k).then(()=>prune(c,url)).catch(()=>{}))}
  return r}
// webR asks for the size of some files first. The answer comes from the stored file, so it also works offline.
async function head(e,url){try{const r=isolate(await kept(e,url)),n=(await r.blob()).size,h=new Headers(r.headers);h.set('Content-Length',n);h.delete('accept-ranges');return new Response(null,{status:r.status,headers:h})}
  catch{return new Response(null,{status:504})}}
// Drops older versions of the same package and of webR itself.
const ident=u=>{const x=new URL(u),p=x.pathname;
  if(x.host=='webr.r-wasm.org')return'webr'+p.replace(/^\/[^/]+/,'');
  if(x.host=='repo.r-wasm.org'){const f=p.split('/').pop();return'repo/'+f.replace(/_[^_]*?(?=\.(tgz|tar\.gz|data|js\.metadata|data\.gz)$)/,'')}
  return u};
async function prune(c,url){const id=ident(url);if(id==url)return;for(const k of await c.keys())if(k.url!=url&&ident(k.url)==id)await c.delete(k)}

self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method=='HEAD'&&u.host=='webr.r-wasm.org'){e.respondWith(head(e,u.href));return}
  if(q.method!='GET'||q.headers.has('range')||q.cache=='only-if-cached'&&q.mode!='same-origin')return;
  if(u.origin==location.origin){
    if(!u.href.startsWith(self.registration.scope))return;
    const key=u.origin+u.pathname.replace(/index\.html$/,'');
    e.respondWith(fresh(e,APP,key,new Request(u.href,{cache:'no-cache',credentials:'same-origin'}),4000).then(isolate));return}
  if(!HOSTS.includes(u.host))return;
  // The package index changes daily, everything else is versioned.
  const index=u.host=='repo.r-wasm.org'&&/\/PACKAGES(\.\w+)?$/.test(u.pathname);
  e.respondWith((index?fresh(e,LIB,u.href,new Request(u.href,{mode:'cors',credentials:'omit',cache:'no-cache'}),4000):kept(e,u.href)).catch(()=>new Response('',{status:504,statusText:'Offline'})).then(isolate))});
