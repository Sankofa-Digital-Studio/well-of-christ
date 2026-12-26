/* global ASSETS, CACHE */
const rootRequest = request => {
  const u = new URL(request.url)
  if (u.origin !== self.location.origin || request.method !== 'GET') return null
  if (u.pathname === '/' && request.mode === 'navigate') return '/'
  return !u.search && ASSETS.includes(u.pathname) ? u.pathname : null
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const responses=await Promise.all(ASSETS.map(async path=>{
    const r=await fetch(path,{cache:'reload',redirect:'error'})
    if(!r.ok || (path==='/' ? !(await r.clone().text()).includes('id="study-root"') : r.headers.get('content-type')?.includes('text/html')))throw Error('Missing public study asset')
    return [path,r]
  }))
  const cache=await caches.open(CACHE)
  await Promise.all(responses.map(([path,r])=>cache.put(path,r)))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('woc-public-') && key!==CACHE)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('message',event=>{
  if(event.data==='apply-update')event.waitUntil(self.skipWaiting())
  if(event.data==='study-ready' && event.ports[0])event.waitUntil((async()=>{
    const cache=await caches.open(CACHE)
    const files=await Promise.all(ASSETS.map(path=>cache.match(path)))
    event.ports[0].postMessage(files.every(Boolean))
  })())
})
self.addEventListener('fetch',event=>{
  const path=rootRequest(event.request)
  if(!path)return
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE)
    const match=await cache.match(path)
    if(match)return match
    const response=await fetch(event.request)
    if(response.ok && !response.redirected && !event.request.url.includes('?') &&
      (path==='/' ? (await response.clone().text()).includes('id="study-root"') : !response.headers.get('content-type')?.includes('text/html')))await cache.put(path,response.clone())
    return response
  })())
})
