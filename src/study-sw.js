/* global ASSETS, CACHE */
const rootRequest = request => {
  const u = new URL(request.url)
  if (u.origin !== self.location.origin || request.method !== 'GET') return null
  if (u.pathname === '/' && request.mode === 'navigate') return '/'
  return !u.search && ASSETS.includes(u.pathname) ? u.pathname : null
}
// The Cache API does not enforce HTTP privacy directives. Apply one policy
// before both install and runtime repair. Always leave API requests alone.
async function publicResponse(path, response) {
  if (response.status !== 200 || response.redirected) return false
  const directives = response.headers.get('cache-control') || ''
  if (/(?:^|,)\s*(?:private|no-store)\s*(?:[,=]|$)/i.test(directives)) return false
  const vary = response.headers.get('vary') || ''
  if (vary.split(',').some(field => ['*','cookie','authorization'].includes(field.trim().toLowerCase()))) return false
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (path === '/') return type === 'text/html' && (await response.clone().text()).includes('id="study-root"')
  if (path.endsWith('.webmanifest')) return ['application/manifest+json', 'application/json'].includes(type)
  if (path.endsWith('.png')) return type === 'image/png'
  if (path.endsWith('.css')) return type === 'text/css'
  return path.endsWith('.js') && ['application/javascript','text/javascript'].includes(type)
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const responses=await Promise.all(ASSETS.map(async path=>{
    const r=await fetch(path,{cache:'reload',redirect:'error'})
    if (!await publicResponse(path, r)) throw Error('Missing public study asset')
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
    let cache
    try {
      cache = await caches.open(CACHE)
      const match = await cache.match(path)
      if (match) return match
    } catch {
      // Online reading remains available when Cache Storage is disabled.
      return fetch(event.request)
    }
    const response = await fetch(event.request)
    if (!event.request.url.includes('?') && await publicResponse(path, response)) {
      try { await cache.put(path, response.clone()) }
      catch { /* Cache pressure must not turn a successful read into a failed one. */ }
    }
    return response
  })())
})
