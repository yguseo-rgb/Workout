// 오늘 운동 오프라인 캐시. 앱 파일을 바꾸면 V를 올려요.
const V='wk-v5';
const FONT='wk-font';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const FONT_CSS='https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
    try{const f=await caches.open(FONT);if(!(await f.match(FONT_CSS))){const r=await fetch(FONT_CSS,{mode:'cors'});if(r.ok)await f.put(FONT_CSS,r)}}catch(err){}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V&&k!==FONT)await caches.delete(k);
    await self.clients.claim();
  })());
});

// 바로 캐시로 열고, 뒤에서 새 버전을 받아 두면 다음에 열 때 반영돼요.
async function fromCacheThenUpdate(e,key){
  const c=await caches.open(V);
  const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(e.request.mode==='navigate'?new Request(key,{cache:'no-cache'}):e.request).then(r=>{if(r&&r.ok)c.put(key,r.clone());return r}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const r=await net;
  return r||c.match('./index.html')||new Response('오프라인이에요',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
}

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate'&&url.origin===location.origin){e.respondWith(fromCacheThenUpdate(e,'./index.html'));return}
  if(url.origin===location.origin){e.respondWith(fromCacheThenUpdate(e,req));return}
  if(url.hostname==='cdn.jsdelivr.net'){
    e.respondWith((async()=>{
      const c=await caches.open(FONT);
      const hit=await c.match(req);if(hit)return hit;
      try{const r=await fetch(req);if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r}
      catch(err){return new Response('',{status:504})}
    })());
  }
});
