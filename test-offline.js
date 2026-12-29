'use strict';
const page=self.registration.scope;
const store='english-tests-32:'+page;
const valid=async response=>response.ok&&!response.redirected&&(await response.clone().text()).includes('<meta name="test-book" content="options-32">');
async function current(){
 const r=await fetch(page,{cache:'no-cache',credentials:'omit'});
 if(!await valid(r))throw Error('No test');
 const cache=await caches.open(store);
 await cache.put(page,r.clone());
 return r;
}
self.addEventListener('install',event=>event.waitUntil(current().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate'||req.url.split(/[?#]/)[0]!==page)return;
 const saved=caches.open(store).then(cache=>cache.match(page)).catch(()=>null);
 const online=current().catch(()=>null);
 event.waitUntil(online.then(()=>{}));
 event.respondWith(saved.then(async copy=>copy||await online||fetch(req)));
});
