'use strict';
const $=id=>document.getElementById(id);
const initial={records:null,people:null,atLeast:false,meet:null,whatsapp:null,confirmed:null,maybe:null,wifi:null,mobile:null,help:null,no:null,source:'Not yet synchronised'};
let data=initial;
function render(){for(const k of ['records','meet','whatsapp','confirmed','maybe','wifi','mobile','help','no'])$(k).textContent=data[k]??'—';$('people').textContent=data.people==null?'—':data.people+(data.atLeast?'+':'');$('fresh').textContent=data.source+(data.live||data.records==null?'':' · saved snapshot');const sum=data.meet+data.whatsapp,m=sum?Math.round(data.meet/sum*100):0,w=sum?100-m:0;$('meetBar').style.width=m+'%';$('waBar').style.width=w+'%';$('meetPct').textContent=m+'% of platform selections';$('waPct').textContent=w+'%';}
function parseCsv(csv){let rows=[],row=[],field='',q=false;csv=csv.replace(/^\uFEFF/,'');for(let i=0;i<csv.length;i++){let c=csv[i];if(q){if(c==='"'&&csv[i+1]==='"'){field+='"';i++}else if(c==='"')q=false;else field+=c;}else if(c==='"'&&field==='')q=true;else if(c===','){row.push(field);field=''}else if(c==='\n'){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field=''}else field+=c;}if(q)throw Error('The CSV contains an unfinished quoted field.');if(field||row.length){row.push(field.replace(/\r$/,''));rows.push(row)}return rows;}
function summarize(rows){if(!rows.length)throw Error('This file is empty.');const h=rows[0].map(v=>v.trim().toLowerCase()),inds=(f)=>h.flatMap((v,i)=>f(v)?[i]:[]),requireHeader=(f)=>{const ix=inds(f);if(!ix.length)throw Error('This is not the expected Well of Christ response CSV.');return ix;};const stamp=requireHeader(v=>v==='timestamp'),att=requireHeader(v=>v.includes('will you be attending')),plat=requireHeader(v=>v.includes('preferred meeting platform')),people=requireHeader(v=>v.includes('how many people')),internet=requireHeader(v=>v.includes('internet connection')),help=requireHeader(v=>v.includes('technical assistance'));const get=(r,ix)=>ix.map(i=>(r[i]||'').trim()).filter(Boolean)[0]||'';const s={records:0,people:0,atLeast:false,meet:0,whatsapp:0,confirmed:0,maybe:0,no:0,wifi:0,mobile:0,help:0,source:'Imported '+new Date().toLocaleString()};for(const r of rows.slice(1)){if(!get(r,stamp))continue;s.records++;const a=get(r,att).toLowerCase(),p=get(r,plat).toLowerCase();if(a==='yes'){s.confirmed++;let n=get(r,people);s.people+=parseInt(n,10)||1;if(n.toLowerCase().includes('more'))s.atLeast=true;}else if(a==='no')s.no++;else s.maybe++;if(p.includes('google meet'))s.meet++;else if(p.includes('whatsapp'))s.whatsapp++;const net=get(r,internet).toLowerCase();if(net.includes('wi-fi')||net.includes('wifi'))s.wifi++;else if(net.includes('mobile'))s.mobile++;if(get(r,help).toLowerCase()==='yes')s.help++}return s;}
const tasks=['Phone charged or connected to power','Internet connection checked','Microphone and speaker tested','Camera and presentation tested','Technical advisor available','Recording readiness checked'];let checks=tasks.map(()=>false);try{const v=JSON.parse(localStorage.getItem('woc-checklist'));if(Array.isArray(v)&&v.length===tasks.length)checks=v.map(Boolean)}catch{}
function drawChecks(){$('checks').replaceChildren();tasks.forEach((t,i)=>{let l=document.createElement('label');l.className='checkline';let c=document.createElement('input');c.type='checkbox';c.checked=checks[i];c.onchange=()=>{checks[i]=c.checked;saveChecks();updateProgress()};let s=document.createElement('span');s.textContent=t;l.append(c,s);$('checks').append(l)});updateProgress()}
function saveChecks(){try{localStorage.setItem('woc-checklist',JSON.stringify(checks))}catch{}}
function updateProgress(){const n=checks.filter(Boolean).length;$('progressLabel').textContent=n+' of '+tasks.length;$('progressBar').style.width=(n/tasks.length*100)+'%'}
$('importBtn').onclick=()=>$('importDialog').showModal();$('closeImport').onclick=()=>$('importDialog').close();$('install').onclick=()=>$('installDialog').showModal();$('closeInstall').onclick=()=>$('installDialog').close();$('file').onchange=async()=>{const id=generation;let f=$('file').files[0];if(!f||$('dashboard').hidden)return;try{if(f.size>5000000)throw Error('Choose a CSV smaller than 5 MB.');const text=await f.text();if(id!==generation)return;data=summarize(parseCsv(text));render();$('err').textContent='Attendance updated. No personal information saved.';$('file').value=''}catch(e){if(id!==generation)return;$('err').textContent=e.message;$('file').value=''}};$('reset').onclick=()=>{checks=tasks.map(()=>false);saveChecks();drawChecks()};render();drawChecks();


const lockKey = 'woc:leadership:locked'
let generation = 0, refreshTimer, inFlight = false
let members = [], memberRequestId = 0, memberInFlight = false
let pending = false
const retry = document.createElement('button')
retry.type = 'button'
retry.textContent = 'Retry sign-out'
retry.hidden = true
$('auth').append(retry)

// No account data in the marker. A pending sign-out must survive navigation.
function lockState() {
  try {
    const state = localStorage.getItem(lockKey) || sessionStorage.getItem(lockKey)
    if (state) return state
    // A full store can permit reads while rejecting the durable sign-out marker.
    const probe = lockKey + ':probe'
    localStorage.setItem(probe, '1')
    localStorage.removeItem(probe)
    return null
  } catch {
    return 'locked'
  }
}
function remember(state) {
  for (const key of ['localStorage', 'sessionStorage']) {
    try {
      if (state) window[key].setItem(lockKey, state)
      else window[key].removeItem(lockKey)
    } catch { /* Storage may be denied. Never depend on it to hide the UI. */ }
  }
}
function clearMembers() {
  memberRequestId++
  memberInFlight = false
  members = []
  $('memberList').replaceChildren()
  $('memberSearch').value = ''
  $('memberFilter').value = ''
  $('memberStatus').textContent = 'Expand to load.'
}
function lock(message, waiting = false) {
  generation++
  pending = waiting
  $('dashboard').hidden = true
  $('auth').hidden = false
  $('login').reset()
  $('login').hidden = waiting
  $('login').querySelector('button').disabled = false
  retry.hidden = !waiting
  retry.disabled = false
  $('authStatus').textContent = message
  clearInterval(refreshTimer)
  refreshTimer = null
  inFlight = false
  $('liveBtn').disabled = false
  $('liveBtn').textContent = 'Refresh live'
  $('follow').open = false
  clearMembers()
  $('access').open = false
  $('access').hidden = true
  $('accessForm').reset()
  $('accessList').replaceChildren()
  $('importBtn').hidden = true
  $('file').value = ''
  for (const id of ['err','accessStatus','dataNote']) $(id).textContent = ''
  for (const id of ['importDialog','installDialog']) if ($(id).open) $(id).close()
  for (const a of document.querySelectorAll('[data-private-link]')) {
    a.removeAttribute('href')
    a.hidden = true
  }
  data = initial
  render()
}
const warning = 'Sign-out not confirmed. Keep this device with you and retry when connected.'
function restoreLock(state) {
  lock(state === 'pending' ? warning : 'Please sign in.', state === 'pending')
}
window.addEventListener('storage', event => {
  if (event.key === lockKey || event.key === null) {
    // Never open a second tab when another person signs in elsewhere.
    try { sessionStorage.removeItem(lockKey) } catch { /* No session storage. */ }
    restoreLock(event.newValue)
  }
})
window.addEventListener('pagehide', () => lock('Please sign in.', pending))
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreLock(lockState())
})

async function request(route, body = {}) {
  const r = await fetch('/api/woc-leadership?route=' + encodeURIComponent(route), {
    method:'POST', credentials:'same-origin', cache:'no-store',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
    signal:typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(15000) : undefined
  })
  const value = await r.json().catch(() => null)
  if (!r.ok || !value?.ok) {
    const error = new Error(value?.message || 'Unable to confirm this request.')
    error.status = r.status
    error.confirmed = value?.ok === false
    throw error
  }
  return value
}

// Discard completed requests from an earlier session, even after a rapid new login.
async function run(route, body, success, failure) {
  const id = generation
  try {
    const value = await request(route, body)
    if (id === generation) success(value)
  } catch (error) {
    if (id !== generation) return
    if (route !== 'login' && [401,403].includes(error.status)) {
      lock(error.message || 'Session expired. Please sign in.')
      remember('locked')
    } else failure(error)
  }
}
function refreshLive() {
  if (inFlight || $('dashboard').hidden) return
  const id = generation
  inFlight = true
  $('liveBtn').disabled = true
  $('liveBtn').textContent = 'Refreshing…'
  $('dataNote').textContent = 'Checking the private response register…'
  run('summary', {}, v => {
    data = {...v.summary, live:true, source:'Last sync · '+new Date(v.asOf).toLocaleString()}
    render()
    $('dataNote').textContent = 'Synced response register. Attendance refreshes while this page is open.'
    if (!refreshTimer) refreshTimer = setInterval(() => { if (!document.hidden) refreshLive() },120000)
  }, error => {
    clearInterval(refreshTimer)
    refreshTimer = null
    data = {...data,live:false,source:data.source.replace(/^Live · /,'Last synchronised ')}
    render()
    $('dataNote').textContent = 'Live update unavailable. '+error.message+' If you have owner access, CSV import remains available.'
  }).finally(() => {
    if (id === generation) {
      inFlight = false
      $('liveBtn').disabled = false
      $('liveBtn').textContent = 'Refresh live'
    }
  })
}
function renderMembers(){const q=$('memberSearch').value.trim().toLowerCase(),filter=$('memberFilter').value;const rows=members.filter(m=>(!filter||m.attendance===filter)&&(!q||[m.name,m.email,m.mobile].some(x=>String(x||'').toLowerCase().includes(q))));$('memberList').replaceChildren();for(const m of rows){const div=document.createElement('article');div.className='member';const name=document.createElement('b');name.textContent=m.name||'Name not supplied';div.append(name);const status=document.createElement('p');status.textContent=[m.attendance||'Unknown attendance',m.platform||'No platform',m.assistance==='Yes'?'Needs assistance':''].filter(Boolean).join(' · ');div.append(status);if(m.email){const a=document.createElement('a');a.textContent=m.email;if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email))a.href='mailto:'+encodeURIComponent(m.email).replace('%40','@');div.append(a)}if(m.mobile){const a=document.createElement('a');a.textContent=m.mobile;const n=m.mobile.replace(/[^\d+]/g,'');if(/^\+?\d{7,15}$/.test(n))a.href='tel:'+n;div.append(a)}if(!m.email&&!m.mobile){const p=document.createElement('p');p.textContent='No contact supplied';div.append(p)}$('memberList').append(div)}$('memberStatus').textContent=rows.length+' of '+members.length+' records shown';}
function loadMembers() {
  if (memberInFlight || !$('follow').open || $('dashboard').hidden) return
  const id = ++memberRequestId
  memberInFlight = true
  $('memberStatus').textContent = 'Loading authorised member details…'
  run('members', {}, v => {
    if (id !== memberRequestId || !$('follow').open) return
    members = v.members
    renderMembers()
  }, error => {
    if (id !== memberRequestId || !$('follow').open) return
    clearMembers()
    $('memberStatus').textContent = 'Cannot load member records. '+error.message
  }).finally(() => { if (id === memberRequestId) memberInFlight = false })
}
$('follow').addEventListener('toggle', () => $('follow').open ? loadMembers() : clearMembers())
$('reloadMembers').onclick = loadMembers
$('memberSearch').oninput = renderMembers
$('memberFilter').onchange = renderMembers
$('liveBtn').onclick = refreshLive

function accessError(error) { $('accessStatus').textContent = error.message }
function loadAccess() {
  run('access', {}, v => {
    $('accessList').replaceChildren()
    for (const x of v.users) {
      const div = document.createElement('div')
      div.className = 'member'
      const name = document.createElement('b')
      name.textContent = x.email+' · '+x.role
      div.append(name)
      if (x.role !== 'owner') {
        const button = document.createElement('button')
        button.className = 'subtle'
        button.textContent = 'Revoke'
        button.onclick = () => run('revoke', {email:x.email}, loadAccess, accessError)
        div.append(button)
      }
      $('accessList').append(div)
    }
  }, accessError)
}
$('accessForm').onsubmit = event => {
  event.preventDefault()
  run('grant', {email:$('newEmail').value}, () => {
    $('newEmail').value = ''
    $('accessStatus').textContent = 'Access granted. Sign-in account must also be provisioned.'
    loadAccess()
  }, accessError)
}
function enter() {
  run('session', {}, v => {
    $('auth').hidden = true
    $('dashboard').hidden = false
    $('access').hidden = v.role !== 'owner'
    $('importBtn').hidden = v.role !== 'owner'
    for (const a of document.querySelectorAll('[data-private-link]')) {
      const url = v.links[a.dataset.privateLink]
      if (url) { a.href = url; a.hidden = false }
      else { a.removeAttribute('href'); a.hidden = true }
    }
    refreshLive()
    if (v.role === 'owner') loadAccess()
  }, error => lock(error.message))
}
$('login').onsubmit = event => {
  event.preventDefault()
  if (pending) return
  const credentials = {email:$('email').value,password:$('password').value}
  lock('Signing in…')
  $('login').querySelector('button').disabled = true
  run('login', credentials, () => {
    remember('')
    enter()
  }, error => lock(error.message))
}
async function signOut() {
  lock('Confirming sign-out…', true)
  remember('pending')
  const id = generation
  retry.disabled = true
  try {
    await request('logout')
    if (id !== generation) return
    // An acknowledged POST alone does not prove the browser cookie was removed.
    try { await request('session') }
    catch (error) {
      if (id !== generation) return
      if (error.status === 401 && error.confirmed) {
        remember('locked')
        lock('Signed out. '+error.message)
        return
      }
    }
  } catch { /* The cookie may still be valid. Keep the dashboard locked. */ }
  if (id === generation) lock(warning, true)
}
$('signout').onclick = retry.onclick = signOut
const state = lockState()
if (state) restoreLock(state)
else enter()
