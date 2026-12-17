const prefix='merogith-yaprakdokumu-';
const cacheName=prefix+'f6d04a5782c8c5de';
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
  const cache=await caches.open(cacheName),saved=await cache.match(url);
  if(saved&&self.navigator.onLine===false)return saved;
  const controller=new AbortController();
  let timer;
  try{
   const request=fetch(event.request,{signal:controller.signal}).then(async result=>{
    if(result.ok&&!result.redirected)await cache.put(url,result.clone()).catch(()=>{});
    return result.ok?result:saved||result;
   });
   // Bağlantı var görünse bile sunucu hiç yanıt vermeyebilir.
   if(!saved)return await request;
   return await Promise.race([request,new Promise(resolve=>{
    timer=setTimeout(()=>{resolve(saved);controller.abort()},1800);
   })]);
  }catch{ return saved||Response.error(); }
  finally{clearTimeout(timer)}
 })());
});
