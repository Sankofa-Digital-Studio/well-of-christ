import {chromium,expect} from '@playwright/test'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import assert from 'node:assert/strict'

const [base,candidate] = process.argv.slice(2)
if (!base || !candidate) throw Error('Supply two local dist directories, baseline then candidate')
function build(dir) {
  const worker=readFileSync(resolve(dir,'study-sw.js'),'utf8')
  const [,files,key]=worker.match(/^const ASSETS=(\[.*?\]), CACHE="([^"]+)"/)
  const assets=new Map([['/study-sw.js',worker]])
  for (const path of JSON.parse(files)) {
    assert.match(path,/^\/(?:study\.webmanifest|study-\d+\.png|assets\/kingsmen-[\w-]+\.(js|css))?$/)
    assets.set(path,readFileSync(resolve(dir,path==='/'?'index.html':path.slice(1))))
  }
  return {key,assets}
}
const prior=build(base),next=build(candidate)
assert.notEqual(prior.key,next.key)
let active=prior
const server=createServer((req,res)=>{
  if(!active.assets.has(req.url)){res.writeHead(404);res.end();return}
  const type={'.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'}
  res.writeHead(200,{'Content-Type':type[extname(req.url)]||'text/html','Cache-Control':'no-cache'})
  res.end(active.assets.get(req.url))
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const origin='http://127.0.0.1:'+server.address().port
let browser
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
  for(const mobile of [false,true]){
    active=prior
    const context=await browser.newContext({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:1440,height:960}})
    const p=await context.newPage()
    p.setDefaultTimeout(20000)
    await p.goto(origin+'/#manual')
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await p.locator('.manual-intro .action').click()
    await p.getByPlaceholder('What would you like to revisit?').fill('WOC_FAKE_LESSON')
    await p.goto(origin+'/#kingsmen')
    await p.locator('#note').fill('WOC_FAKE_WEEK')
    await p.goto(origin+'/#research')
    const unlock=async create=>{
      await p.locator('[name=pass]').fill('synthetic transfer control')
      if(create)await p.locator('[name=confirm]').fill('synthetic transfer control')
      await p.locator('.privateSpace .action').click()
      await p.locator('.privateSpace textarea').waitFor()
    }
    await unlock(true)
    await p.locator('.privateSpace textarea').fill('WOC_FAKE_ATLAS')
    await p.locator('.privateSpace .action').click()
    await expect(p.locator('.privateSpace article')).toHaveCount(1)
    const snapshot=()=>p.evaluate(()=>['wcm_notes','kingsmen-public:journal','woc:atlas:v1'].map(k=>localStorage.getItem(k)))
    const saved=await snapshot()
    assert.ok(saved.every(Boolean))
    await p.evaluate(()=>caches.open('other-app').then(()=>true))
    for(const target of [next,prior]){
      await p.getByRole('button',{name:'Lock Atlas'}).click()
      active=target
      await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
      await p.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting)
      await p.evaluate(()=>dispatchEvent(new Event('focus')))
      await Promise.all([p.waitForEvent('load'),p.getByText('Update study',{exact:true}).click()])
      await context.setOffline(true)
      await p.reload()
      await expect(p.locator('[name=pass]')).toBeVisible()
      await expect(p.locator('.privateSpace article')).toHaveCount(0)
      assert.deepEqual(await snapshot(),saved)
      const keys=await p.evaluate(()=>caches.keys())
      assert.deepEqual(keys.sort(),['other-app',target.key].sort())
      await unlock(false)
      await expect(p.locator('.privateSpace article')).toHaveCount(1)
      await expect(p.locator('.privateSpace article')).toContainText('WOC_FAKE_ATLAS')
      await p.goto(origin+'/#manual')
      await expect(p.getByPlaceholder('What would you like to revisit?')).toHaveValue('WOC_FAKE_LESSON')
      await p.goto(origin+'/#kingsmen')
      await expect(p.locator('#note')).toHaveValue('WOC_FAKE_WEEK')
      await p.goto(origin+'/#research')
      await unlock(false)
      await context.setOffline(false)
      console.log('PASS',mobile?'phone':'desktop',target===next?'upgrade':'rollback',target.key,'three records unchanged and readable offline, unrelated cache retained')
    }
    await context.close()
  }
} finally {
  if(browser)await browser.close()
  server.closeAllConnections()
  server.close()
}
