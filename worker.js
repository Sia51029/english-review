'use strict';
const base=self.registration.scope;
const version='unit-study-82-'+base+'-v7';
const home=new URL('index.html',base).href;
const typing=new URL('fill.html',base).href;
const former=new URL('write.html',base).href;
const reading=new URL('read.html',base).href;
const review=new URL('review.html',base).href;
const recall=new URL('recall.html',base).href;
const routes=new Map([[base,home],[home,home],[typing,typing],[former,typing],[reading,reading],[review,reading],[recall,reading]]);
const expected=new Map([[home,'data-mode="choice"'],[typing,'data-mode="write"'],[reading,'data-mode="read"']]);
async function refresh(url) {
  const r=await fetch(url===reading?recall:url,{cache:'no-cache',credentials:'omit'});
  if(!r.ok||r.redirected||!(r.headers.get('Content-Type')||'').includes('text/html'))throw Error('No exercise page');
  const html=await r.clone().text();
  if(!html.includes('id="deck"')||!html.includes('id="practice"')||!html.includes('content="unit4-20261229"')||
     !html.includes(expected.get(url))||!html.includes('背诵版')||
     (url===reading?!html.includes('function recallCard('):!html.includes('function translationPractice('))||
     (url===typing&&!html.includes('referenceBank(q,p,r)')))throw Error('Incomplete page');
  await (await caches.open(version)).put(url,r);
}
self.addEventListener('install',event=>{
  event.waitUntil(Promise.all([refresh(home),refresh(typing),refresh(reading)]).then(()=>self.skipWaiting()));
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
