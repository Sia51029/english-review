'use strict';
const root=self.registration.scope;
const key='unit-study-82-'+root+'-v1';
const page=new URL('index.html',root).href;
const pageFetch=async()=>{
 const response=await fetch(page,{cache:'no-cache',credentials:'omit'});
 if(!response.ok||response.redirected||!(response.headers.get('Content-Type')||'').includes('text/html'))throw Error('Not an exercise page');
 const copy=await response.clone().text();
 if(!copy.includes('id="deck"')||!copy.includes('id="practice"'))throw Error('Incomplete exercise page');
 await (await caches.open(key)).put(page,response);
};
self.addEventListener('install',event=>{event.waitUntil(pageFetch().then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim())});
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(event.request.method!=='GET'||event.request.mode!=='navigate')return;
 u.search='';u.hash='';
 if(u.href!==root && u.href!==page)return;
 const cached=caches.open(key).then(cache=>cache.match(page));
 event.respondWith(cached.then(response=>response||fetch(event.request)));
 event.waitUntil(cached.then(response=>response?pageFetch():null).catch(()=>{}));
});
