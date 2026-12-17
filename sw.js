const prefix='merogith-yaprakdokumu-';
const cacheName=prefix+'77a475a984d81396';
const assets=['./','./index.html','./app.webmanifest','./simge192.png','./simge512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
 assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))
))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 const u=new URL(event.request.url);u.search='';u.hash='';
 const url=u.href;if(!assets.some(a=>new URL(a,self.registration.scope).href===url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const result=await fetch(event.request);
   if(result.ok&&!result.redirected)await cache.put(url,result.clone()).catch(()=>{});
   if(result.ok)return result;
   return (await cache.match(url))||result;
  }catch{ return (await cache.match(url))||Response.error(); }
 })());
});
