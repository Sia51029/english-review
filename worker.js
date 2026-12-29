'use strict';
const base=self.registration.scope;
const version='unit-study-82-'+base+'-v3';
const home=new URL('index.html',base).href;
const typing=new URL('fill.html',base).href;
const former=new URL('write.html',base).href;
const routes=new Map([[base,home],[home,home],[typing,typing],[former,typing]]);
async function refresh(url) {
  const r=await fetch(url,{cache:'no-cache',credentials:'omit'});
  if(!r.ok||r.redirected||!(r.headers.get('Content-Type')||'').includes('text/html'))throw Error('No exercise page');
  const html=await r.clone().text();
  if(!html.includes('id="deck"')||!html.includes('id="practice"')||
     !html.includes(url===typing?'data-mode="write"':'data-mode="choice"')||
     !html.includes(url===typing?'referenceBank(q,p,r)':'./fill.html'))throw Error('Incomplete page');
  await (await caches.open(version)).put(url,r);
}
self.addEventListener('install',event=>{
  event.waitUntil(Promise.all([refresh(home),refresh(typing)]).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||event.request.mode!=='navigate')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  const canonical=routes.get(url.href);
  if(!canonical)return;
  const saved=caches.open(version).then(cache=>cache.match(canonical)).catch(()=>null);
  event.respondWith(saved.then(copy=>copy||fetch(event.request)));
  event.waitUntil(saved.then(copy=>copy?refresh(canonical):null).catch(()=>{}));
});
