import {test,expect} from '@playwright/test'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {extname} from 'node:path'

const marker='WOC_FAKE_MEMBER_815'
const response=(route,json,status=200)=>route.fulfill({status,json,headers:{'Cache-Control':'private, no-store'}})
async function leadership(p,baseURL){
  expect(new URL(baseURL).hostname).toBe('127.0.0.1')
  let active=true,expired=false,failSignout=false
  await p.route('**/*',async r=>{
    const url=new URL(r.request().url())
    if(url.origin!==baseURL)return r.abort()
    if(url.pathname!=='/api/woc-leadership')return r.continue()
    const key=url.searchParams.get('route')
    if(key==='login'){active=true;expired=false;return response(r,{ok:true})}
    if(key==='logout'){if(failSignout)return r.abort();active=false;return response(r,{ok:true})}
    if(expired||!active)return response(r,{ok:false,message:'Synthetic expiry'},401)
    if(key==='session')return response(r,{ok:true,role:'leader',links:{meet:'https://example.invalid/synthetic'}})
    if(key==='members')return response(r,{ok:true,members:[{name:marker,email:'synthetic@example.invalid',attendance:'Yes'}]})
    if(key==='summary')return response(r,{ok:true,summary:{records:1},asOf:'2026-12-26T12:30:00Z'})
    return response(r,{ok:false},403)
  })
  await p.goto('/')
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await p.goto('/leadership/')
  await expect(p.locator('#records')).toHaveText('1')
  await p.locator('#follow summary').click()
  await expect(p.locator('#memberList')).toContainText(marker)
  await p.locator('#memberSearch').fill(marker)
  return {expire(){expired=true},breakLogout(){failSignout=true},restoreLogout(){failSignout=false}}
}
test('L2 ordinary logout and cache isolation with a simulated leader',async({page:p,baseURL})=>{
  await leadership(p,baseURL)
  const observed=await p.evaluate(async marker=>{
    const result={persistent:JSON.stringify([localStorage,sessionStorage]).includes(marker),badPaths:0,badBodies:0,keys:0}
    for(const key of await caches.keys()){
      const c=await caches.open(key)
      for(const req of await c.keys()){
        result.keys++
        if(/leadership|\/api\//.test(req.url))result.badPaths++
        if((await (await c.match(req)).text()).includes(marker))result.badBodies++
      }
    }
    return result
  },marker)
  expect(observed).toEqual({persistent:false,badPaths:0,badBodies:0,keys:7})
  await p.locator('#signout').click()
  await expect(p.locator('#authStatus')).toContainText('Synthetic expiry')
  await expect(p.locator('#dashboard')).toBeHidden()
  await expect(p.locator('#memberSearch')).toHaveValue('')
  await expect(p.locator('#memberList')).toBeEmpty()
})
test('L3 expiry must clear the prior search before another synthetic sign-in',async({page:p,baseURL})=>{
  const state=await leadership(p,baseURL)
  state.expire();await p.locator('#liveBtn').click()
  await expect(p.locator('#auth')).toBeVisible()
  await expect(p.locator('#memberList')).toBeEmpty()
  await expect(p.locator('[data-private-link][href]')).toHaveCount(0)
  await p.locator('#email').fill('second@example.invalid')
  await p.locator('#password').fill('synthetic example password')
  await p.locator('#login button').click();await expect(p.locator('#records')).toHaveText('1')
  await expect(p.locator('#memberSearch')).toHaveValue('',{timeout:1500})
})
test('L4 unconfirmed logout must not silently return to a signed-in dashboard',async({page:p,baseURL})=>{
  const state=await leadership(p,baseURL);state.breakLogout()
  await Promise.all([p.waitForEvent('load',{timeout:4000}).catch(()=>{}),p.locator('#signout').click()])
  await expect(p.locator('#dashboard')).toBeHidden({timeout:3000})
  await expect(p.locator('#authStatus')).toContainText(/retry|sign.out|confirm/i)
})

test('C5 browser update via Update study retains saved data and offline access',async({page:p,context})=>{
  const read=file=>readFileSync(new URL('../../dist/'+file,import.meta.url))
  const script=read('study-sw.js').toString()
  const old=script.match(/CACHE="([^"]+)"/)[1],next=old+'-synthetic'
  const paths=new Set(JSON.parse(script.match(/ASSETS=(\[.*?\]),/)[1]))
  let upgrade=false
  const server=createServer((req,res)=>{
    const path=req.url
    if(!paths.has(path)&&path!=='/study-sw.js'){res.writeHead(404);res.end();return}
    const mime={'.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'}
    res.writeHead(200,{'Content-Type':mime[extname(path)]||'text/html','Cache-Control':'no-cache'})
    res.end(path==='/study-sw.js'&&upgrade?script.replace(old,next):read(path==='/'?'index.html':path.slice(1)))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  try{
    await p.goto('http://127.0.0.1:'+server.address().port+'/#research')
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await p.locator('[name=pass]').fill('synthetic sample phrase')
    await p.locator('[name=confirm]').fill('synthetic sample phrase')
    await p.locator('.privateSpace .action').click()
    await p.locator('.privateSpace textarea').fill('WOC_FAKE_UPGRADE')
    await p.locator('.privateSpace .action').click()
    await expect(p.locator('.privateSpace article')).toHaveCount(1)
    await p.locator('.privateSpace button[type=button]').click()
    await p.goto('http://127.0.0.1:'+server.address().port+'/#kingsmen')
    await p.locator('#note').fill('WOC_FAKE_WEEK')
    const snapshot=()=>p.evaluate(()=>['woc:atlas:v1','kingsmen-public:journal'].map(k=>localStorage.getItem(k)))
    const before=await snapshot()
    await p.evaluate(()=>caches.open('unrelated-app').then(()=>true));upgrade=true
    await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
    await p.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting)
    await p.evaluate(()=>dispatchEvent(new Event('focus')))
    await Promise.all([p.waitForEvent('load'),p.getByText('Update study',{exact:true}).click()])
    await expect.poll(()=>p.evaluate(()=>caches.keys())).toEqual(expect.arrayContaining([next,'unrelated-app']))
    expect(await p.evaluate(()=>caches.keys())).not.toContain(old)
    await context.setOffline(true);await p.reload()
    await expect(p.locator('#note')).toHaveValue('WOC_FAKE_WEEK')
    expect(await snapshot()).toEqual(before)
    await p.locator('#weekForm a[href="#research"]').click()
    await p.locator('[name=pass]').fill('synthetic sample phrase')
    await p.locator('.privateSpace .action').click()
    await expect(p.locator('.privateSpace article')).toHaveText(/WOC_FAKE_UPGRADE/)
  }finally{server.closeAllConnections();server.close()}
})

test('C6 proposed policy: do not persist private no-store responses at a public URL',async({page:p})=>{
  const read=file=>readFileSync(new URL('../../dist/'+file,import.meta.url))
  const script=read('study-sw.js').toString()
  const paths=new Set(JSON.parse(script.match(/ASSETS=(\[.*?\]),/)[1]))
  const canary='WOC_SYNTH_NO_STORE'
  let served=false
  const server=createServer((req,res)=>{
    if(req.url==='/probe'){
      res.writeHead(200,{'Content-Type':'text/html'})
      res.end('<title>Synthetic cache control</title>')
      return
    }
    const path=req.url
    if(!paths.has(path)&&path!=='/study-sw.js'){res.writeHead(404);res.end();return}
    const mime={'.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'}
    const controlled=path==='/study.webmanifest'
    res.writeHead(200,{'Content-Type':mime[extname(path)]||'text/html','Cache-Control':controlled?'private, no-store':'no-cache'})
    if(controlled)served=true
    res.end(controlled?JSON.stringify({...JSON.parse(read('study.webmanifest')),description:canary}):read(path==='/'?'index.html':path.slice(1)))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  try{
    await p.goto('http://127.0.0.1:'+server.address().port+'/probe')
    const state=await p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.register('/study-sw.js')
      const worker=reg.installing||reg.waiting||reg.active
      if(!worker)throw Error('Missing study worker')
      return new Promise(resolve=>{
        const check=()=>{if(['activated','redundant'].includes(worker.state))resolve(worker.state)}
        worker.addEventListener('statechange',check)
        check()
      })
    })
    expect(served).toBe(true)
    console.log('Worker state',state)
    const result=await p.evaluate(async marker=>{
      const response=await caches.match('/study.webmanifest')
      return {header:response?.headers.get('cache-control')??'absent',stored:!!response&&(await response.text()).includes(marker)}
    },canary)
    console.log('Synthetic manifest',result)
    expect(result.stored).toBe(false)
  }finally{server.closeAllConnections();server.close()}
})

test('L5 a failed sign-out stays locked across reload until a confirmed retry',async({page:p,baseURL})=>{
  const state=await leadership(p,baseURL)
  state.breakLogout()
  await p.locator('#signout').click()
  const retry=p.getByRole('button',{name:'Retry sign-out'})
  await expect(retry).toBeEnabled()
  await p.reload()
  await expect(retry).toBeVisible()
  await expect(p.locator('#dashboard')).toBeHidden()
  await expect(p.locator('#memberList')).toBeEmpty()
  await expect(p.locator('[data-private-link][href]')).toHaveCount(0)
  state.restoreLogout()
  await retry.click()
  await expect(p.locator('#authStatus')).toContainText('Signed out')
  await expect(p.locator('#login')).toBeVisible()
  await expect(p.locator('#dashboard')).toBeHidden()
})

test('L6 stale member response cannot refill a cleared dashboard',async({page:p,baseURL})=>{
  await leadership(p,baseURL)
  let release
  const gate=new Promise(resolve=>{release=resolve})
  const members='**/api/woc-leadership?route=members'
  await p.route(members,async route=>{
    await gate
    await response(route,{ok:true,members:[{name:'WOC_FAKE_LATE'}]})
  })
  const incoming=p.waitForRequest(members)
  await p.locator('#reloadMembers').click()
  await incoming
  await p.locator('#signout').click()
  await expect(p.locator('#authStatus')).toContainText('Signed out')
  const completed=p.waitForResponse(members)
  release()
  await (await completed).finished()
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  await expect(p.locator('#memberList')).toBeEmpty()
  await expect(p.locator('#memberSearch')).toHaveValue('')
  await expect(p.locator('#follow')).not.toHaveAttribute('open','')
})

test('L7 sign-out closes a second leadership tab in the same profile',async({page:p,context,baseURL})=>{
  await leadership(p,baseURL)
  const other=await context.newPage()
  await leadership(other,baseURL)
  await p.locator('#signout').click()
  await expect(p.locator('#authStatus')).toContainText('Signed out')
  await expect(other.locator('#dashboard')).toBeHidden()
  await expect(other.locator('#memberList')).toBeEmpty()
  await expect(other.locator('#memberSearch')).toHaveValue('')
  await expect(other.locator('[data-private-link][href]')).toHaveCount(0)
})
