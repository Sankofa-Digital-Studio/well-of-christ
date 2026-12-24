/* global ASSETS, CACHE */
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const responses=await Promise.all(ASSETS.map(async path=>{
    const r=await fetch(path,{cache:'reload',redirect:'error'})
    if(!r.ok || (path==='/' && !(await r.clone().text()).includes('id="study-root"')))throw Error('Missing public study asset')
    return [path,r]
  }))
  const cache=await caches.open(CACHE)
  await Promise.all(responses.map(([path,r])=>cache.put(path,r)))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('woc-public-') && key!==CACHE)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url)
  if(r.method!=='GET'||u.origin!==self.location.origin||u.search||!ASSETS.includes(u.pathname))return
  event.respondWith(caches.open(CACHE).then(async c=>(await c.match(u.pathname))||fetch(r)))
})

