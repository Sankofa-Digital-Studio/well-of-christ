import {relative,join,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync,readdirSync} from 'node:fs'
import handler from '../api/woc-leadership.js'

const read=path=>readFileSync(new URL('../'+path,import.meta.url))
const origin='https://study.invalid'
const code=read('dist/study-sw.js').toString()
const [,list,name]=code.match(/^const ASSETS=(\[.*?\]), CACHE="([^"]+)"/)
const paths=JSON.parse(list)
function fixture({badAsset,writeError,headers={}}={}){
  const events={},old='woc-public-old',cache=new Map([[old,new Map([['/','old']])],['other-app',new Map()]])
  const calls=[]
  let claimed=0,skipped=0
  const self={location:{origin},addEventListener:(k,f)=>{events[k]=f},clients:{claim(){claimed++}},skipWaiting(){skipped++}}
  const caches={keys:async()=>[...cache.keys()],delete:async k=>cache.delete(k),open:async k=>{
    if(!cache.has(k))cache.set(k,new Map())
    return {match:async path=>cache.get(k).get(path),put:async(path,r)=>{
      if(writeError===path)throw Error('synthetic quota')
      cache.get(k).set(path,r)
    }}
  }}
  async function fetch(input,options){
    const path=typeof input==='string'?input:new URL(input.url).pathname
    calls.push([path,options])
    if(path===badAsset)return new Response('<html>fallback</html>',{headers:{'Content-Type':'text/html'}})
    const file=path==='/'?'/index.html':path
    const type = {html:'text/html',png:'image/png',webmanifest:'application/manifest+json',css:'text/css',js:'text/javascript'}[file.split('.').at(-1)]
    return new Response(read('dist'+file),{headers:{'Content-Type':type,...headers[path]}})
  }
  vm.runInNewContext(code,{self,caches,fetch,URL})
  function emit(type,obj={}){
    let value
    events[type]({...obj,waitUntil:p=>{value=p},respondWith:p=>{value=p}})
    return value
  }
  async function ready(){
    let answer
    await emit('message',{data:'study-ready',ports:[{postMessage:x=>{answer=x}}]})
    return answer
  }
  return {old,cache,calls,emit,ready,claimed:()=>claimed,skipped:()=>skipped}
}
test('C1 real API routes and companion never intercepted, even after warm install',async()=>{
  const f=fixture();await f.emit('install')
  for(const path of ['/leadership/','/leadership/app.mjs','/ministry.html','/api/woc-leadership',...['members','access','session','summary','sync','login','logout','grant','revoke'].map(r=>'/api/woc-leadership?route='+r)]){
    for(const method of ['GET','POST'])assert.equal(f.emit('fetch',{request:{method,mode:method==='GET'?'navigate':'cors',url:origin+path}}),undefined)
  }
  assert.deepEqual(f.calls.map(c=>c[0]),paths)
  assert.deepEqual([...f.cache.get(name).keys()].sort(),paths.slice().sort())
})
test('C2 install, explicit update, claim, readiness and repair after eviction',async()=>{
  const f=fixture();await f.emit('install')
  assert.ok(f.calls.every(([,o])=>o.cache==='reload'&&o.redirect==='error'))
  assert.equal(await f.ready(),true);assert.ok(f.cache.has(f.old));assert.equal(f.skipped(),0)
  await f.emit('message',{data:'apply-update'});assert.equal(f.skipped(),1)
  await f.emit('activate');assert.equal(f.claimed(),1);assert.ok(!f.cache.has(f.old));assert.ok(f.cache.has('other-app'))
  const path=paths.at(-1)
  f.cache.get(name).delete(path);assert.equal(await f.ready(),false)
  await f.emit('fetch',{request:{method:'GET',url:origin+path}})
  assert.equal(await f.ready(),true)
})
for(const [label,options] of [['bad shell',{badAsset:'/'}],['HTML for asset',{badAsset:paths.at(-1)}],['quota',{writeError:paths.at(-1)}]])test('C3 failed update retains old cache: '+label,async()=>{
  const f=fixture(options)
  await assert.rejects(f.emit('install'),/Missing public study asset|synthetic quota/)
  assert.equal(f.cache.get(f.old).get('/'),'old');assert.equal(f.claimed(),0);assert.equal(await f.ready(),false)
})
test('C4 query navigation serves cached public shell without storing query',async()=>{
  const f=fixture();await f.emit('install')
  const request={method:'GET',mode:'navigate',url:origin+'/?synthetic=1'}
  const r=await f.emit('fetch',{request});assert.match(await r.clone().text(),/id="study-root"/)
  assert.equal(f.calls.length,paths.length)
  assert.ok(![...f.cache.get(name).keys()].some(p=>p.includes('?')))
  f.cache.get(name).delete('/');await f.emit('fetch',{request})
  assert.ok(!f.cache.get(name).has('/'))
})
test('L1 anonymous routes and logout have no-store and scoped cookie removal',async()=>{
  for(const route of ['session','access','summary','members','logout']){
    let status
    const headers={}
    const res={setHeader(k,v){headers[k.toLowerCase()]=v},status(c){status=c;return this},json(){}}
    await handler({method:'POST',query:{route},headers:{origin,host:'study.invalid'}},res)
    assert.equal(status,route==='logout'?200:401);assert.equal(headers['cache-control'],'private, no-store')
    if(route==='logout')for(const field of ['Max-Age=0','HttpOnly','Secure','SameSite=Strict','Path=/api/woc-leadership'])assert.ok(headers['set-cookie'].includes(field))
  }
})
const staticFiles=['leadership/app.mjs','leadership/icon.png','leadership/index.html','leadership/manifest.webmanifest','vite.svg','study.webmanifest','study-180.png','study-192.png','study-512.png']
const allowed=new Set([...staticFiles,'index.html','ministry.html','study-sw.js',...paths.filter(p=>/^\/assets\/kingsmen-[\w-]+\.(css|js)$/.test(p)).map(p=>p.slice(1))])
const patterns=[
 /WOC_FAKE_|WOC_SYNTH_|synthetic@example\.invalid/i,
 /SQLite format 3|-----BEGIN [\w ]*PRIVATE KEY-----|sb_secret_[\w-]+|\beyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/,
 /WOC_(SUPABASE_(URL|KEY|SERVICE_KEY)|SYNC_SECRET)|https?:\/\/(meet\.google\.com|chat\.whatsapp\.com|docs\.google\.com\/spreadsheets)\//i,
 /[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i
]
function inspect(file,bytes){
  assert.ok(allowed.has(file),'unexpected artifact')
  for(const [i,re] of patterns.entries())assert.ok(!re.test(bytes.toString('utf8')),'marker rule '+i+' in approved artifact '+file)
}
test('B1 complete dist inventory, static copy parity and sensitive markers',()=>{
  const actual=readdirSync(new URL('../dist/',import.meta.url),{recursive:true,withFileTypes:true})
  let total=0
  for(const e of actual){
    if(e.isDirectory())continue
    assert.ok(e.isFile(),'unexpected symlink')
    const root=new URL('../dist/',import.meta.url)
    const file=relative(fileURLToPath(root),join(e.parentPath,e.name)).split(sep).join("/")
    assert.ok(allowed.has(file),'unapproved artifact')
    const bytes=read('dist/'+file)
    inspect(file,bytes);total++
    if(staticFiles.includes(file))assert.ok(bytes.equals(read('public/'+file)),'static copy mismatch')
  }
  assert.equal(total,allowed.size)
  assert.deepEqual(Object.keys(JSON.parse(read('src/kingsmen/study-data.json'))).sort(),['edges','scriptures','themes'])
})
test('B2 negative controls reject extra files and planted content without changing dist',()=>{
  for(const file of ['private.sqlite','exports/attendance.csv','notes.txt','.env','assets/a.js.map','extra.html'])assert.throws(()=>inspect(file,Buffer.from('sample')),/unexpected artifact/)
  for(const value of ['WOC_FAKE_ATLAS_738','WOC_FAKE_DRAFT_941','person@example.invalid','SQLite format 3','WOC_SYNC_SECRET','https://meet.google.com/synthetic'])assert.throws(()=>inspect('index.html',Buffer.from(value)),/marker rule/)
})

for(const [label,policy] of Object.entries({
  private:{'Cache-Control':'Private="Example"'},
  noStore:{'Cache-Control':'max-age=0, NO-STORE'},
  varies:{Vary:'Accept-Encoding, Cookie'},
  wrongType:{'Content-Type':'application/json'}
}))test('C7 '+label+' excluded during install and cache repair',async()=>{
  const path='/study-192.png'
  const headers={}
  const f=fixture({headers})
  await f.emit('install')
  f.cache.get(name).delete(path)
  headers[path]=policy
  const res=await f.emit('fetch',{request:{method:'GET',url:origin+path}})
  assert.equal(res.status,200)
  assert.equal(await f.ready(),false)
  assert.ok(!f.cache.get(name).has(path))
  const fresh=fixture({headers})
  await assert.rejects(fresh.emit('install'),/Missing public study asset/)
  assert.ok(fresh.cache.has(fresh.old))
})

test('L8 real handler distinguishes owner and leader, rechecks revocation and removes cookie',async t=>{
  const original=process.env
  process.env={WOC_SUPABASE_URL:'https://fixture.invalid',WOC_SUPABASE_KEY:'synthetic',
    WOC_LINK_SHEET:'https://docs.google.com/spreadsheets/synthetic'}
  t.after(()=>{process.env=original})
  const user={email:'synthetic@example.invalid',email_confirmed_at:'2026-12-28'}
  let role='owner',cookie=''
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    const u=new URL(url)
    assert.equal(u.origin,'https://fixture.invalid')
    if(u.pathname==='/auth/v1/token')return Response.json({access_token:'test-only',expires_in:7200,user})
    assert.equal(options.headers.Authorization,'Bearer test-only')
    if(u.pathname==='/auth/v1/user')return Response.json(user)
    if(u.pathname==='/rest/v1/woc_access')return Response.json(role?[{role,email:user.email}]:[])
    throw Error('unexpected fixture path')
  })
  async function invoke(route,body={}){
    const headers={}
    let status,data
    await handler({method:'POST',query:{route},headers:{host:'study.invalid',origin,cookie},body},{
      setHeader(k,v){headers[k.toLowerCase()]=v},status(s){status=s;return this},json(v){data=v}
    })
    assert.equal(headers['cache-control'],'private, no-store')
    if(headers['set-cookie'])cookie=headers['set-cookie'].split(';')[0]
    return {status,data,headers}
  }
  const login=await invoke('login',{email:user.email,password:'fixture only'})
  assert.equal(login.status,200)
  assert.match(login.headers['set-cookie'],/Max-Age=3600/)
  assert.equal((await invoke('session')).data.links.sheet,process.env.WOC_LINK_SHEET)
  assert.equal((await invoke('access')).status,200)
  role='leader'
  assert.equal((await invoke('session')).data.links.sheet,undefined)
  assert.equal((await invoke('access')).status,403)
  role=null
  assert.equal((await invoke('session')).status,403)
  assert.equal((await invoke('logout')).status,200)
  assert.equal((await invoke('session')).status,401)
})
