import {test,expect} from '@playwright/test'

const slot='woc:atlas:v1', pass='synthetic example phrase', note='WOC_FAKE_ATLAS_738', draft='WOC_FAKE_DRAFT_941'
const raw=(p,key=slot)=>p.evaluate(k=>localStorage.getItem(k),key)
const editor=p=>p.locator('.privateSpace textarea')
const entries=p=>p.locator('.privateSpace article')
const status=p=>p.locator('.privateSpace [role=status]')
async function go(p,hash='research'){
  await p.goto('/#'+hash)
  await p.locator('#boot').waitFor({state:'detached',timeout:7000})
}
async function open(p,create=false,password=pass){
  await p.locator('[name=pass]').fill(password)
  if(create)await p.locator('[name=confirm]').fill(password)
  await p.locator('.privateSpace .action').click()
  if(password===pass)await expect(editor(p)).toBeVisible()
}
async function save(p,text=note){
  await editor(p).fill(text)
  await p.getByRole('button',{name:'Save entry'}).click()
  await expect(entries(p).first()).toContainText(text)
}
async function locked(p){
  await expect(p.locator('[name=pass]')).toBeVisible()
  await expect(entries(p)).toHaveCount(0)
  await expect(editor(p)).toHaveCount(0)
  expect(await p.locator('body').textContent()).not.toContain(note)
}
async function warm(p){
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await p.getByLabel('Install and offline access').click()
  await expect(p.locator('.installGuide [role=status]')).toHaveText('Public study available offline')
  await p.locator('.installGuide [aria-label=Close]').click()
}
async function fault(p,key){
  await p.evaluate(key=>{
    const original=Storage.prototype.setItem
    window.repair=()=>{Storage.prototype.setItem=original}
    Storage.prototype.setItem=function(k,v){
      if(k===key)throw new DOMException('synthetic quota','QuotaExceededError')
      return original.call(this,k,v)
    }
  },key)
}
test.beforeEach(async({baseURL,context})=>{
  expect(new URL(baseURL).hostname).toBe('127.0.0.1')
  await context.route('**/*',r=>new URL(r.request().url()).origin===baseURL?r.continue():r.abort())
})
test('A1 lock, wrong password, offline write, reload and reconnect',async({page:p,context})=>{
  await go(p);await warm(p);await open(p,true)
  const before=await raw(p)
  await context.setOffline(true);await save(p)
  await expect(status(p)).toContainText('Saved in Atlas')
  const saved=await raw(p)
  expect(Object.keys(JSON.parse(saved)).sort()).toEqual(['data','iv','salt'])
  expect(JSON.parse(saved).iv).not.toEqual(JSON.parse(before).iv)
  expect(await p.evaluate(()=>JSON.stringify(localStorage))).not.toContain(note)
  await p.getByRole('button',{name:'Lock Atlas'}).click();await locked(p)
  await open(p,false,'synthetic different phrase')
  await expect(status(p)).toContainText('Unable to open')
  expect(await raw(p)).toBe(saved);await locked(p)
  await p.reload();await locked(p);await open(p)
  await expect(entries(p)).toHaveCount(1);await expect(entries(p)).toContainText(note)
  await context.setOffline(false);await p.reload();await locked(p);await open(p)
  await expect(entries(p)).toHaveCount(1);await expect(entries(p)).toContainText(note)
})
test('A2 same profile restores unlocked lesson and week but locks journal',async({page:p,context})=>{
  await go(p);await open(p,true);await save(p)
  await go(p,'kingsmen');await expect(entries(p)).toHaveCount(0)
  await expect(p.locator('#weekForm')).toContainText('without a lock')
  await p.locator('#note').fill(draft)
  await go(p,'manual');await p.locator('.manual-intro .action').click()
  await expect(p.locator('#manual-view')).toContainText('without a lock')
  await p.getByPlaceholder('What would you like to revisit?').fill(draft+'-lesson')
  expect(await raw(p,'wcm_notes')).toContain(draft+'-lesson')
  expect(await raw(p,'kingsmen-public:journal')).toContain(draft)
  await p.close()
  const second=await context.newPage();await go(second);await locked(second)
  await go(second,'kingsmen');await expect(second.locator('#note')).toHaveValue(draft)
  await go(second,'manual');await expect(second.getByPlaceholder('What would you like to revisit?')).toHaveValue(draft+'-lesson')
})
test('A3 quota preserves prior Atlas and retry writes once',async({page:p})=>{
  await go(p);await open(p,true);await save(p)
  const previous=await raw(p);await fault(p,slot)
  await editor(p).fill('WOC_FAKE_RETRY');await p.getByText('Save entry',{exact:true}).click()
  await expect(status(p)).toContainText('Unable to save');expect(await raw(p)).toBe(previous)
  await expect(editor(p)).toHaveValue('WOC_FAKE_RETRY')
  await p.evaluate(()=>window.repair());await p.getByText('Save entry',{exact:true}).click()
  await expect(entries(p)).toHaveCount(2);await p.reload();await open(p)
  await expect(entries(p)).toHaveCount(2)
  await expect(entries(p).filter({hasText:'WOC_FAKE_RETRY'})).toHaveCount(1)
})
test('A4 stale tab cannot silently replace newer Atlas revision',async({page:p,context})=>{
  await go(p);await open(p,true)
  const b=await context.newPage();await go(b);await open(b);await save(b)
  const current=await raw(b)
  await editor(p).fill('WOC_FAKE_STALE');await p.getByText('Save entry',{exact:true}).click()
  await expect(status(p)).toContainText('changed in another tab');expect(await raw(p)).toBe(current)
})
test('A5 invalid nonempty vault remains intact',async({page:p})=>{
  await go(p);await p.evaluate(k=>localStorage.setItem(k,'{bad'),slot);await p.reload()
  await open(p,false,'synthetic example other')
  await expect(status(p)).toContainText('Unable to open');await locked(p)
  expect(await raw(p)).toBe('{bad')
})
test('A6 pagehide and 5 minute simulated idle lock',async({page:p})=>{
  await p.clock.install();await go(p);await open(p,true);await save(p)
  await p.evaluate(()=>dispatchEvent(new Event('pagehide')));await locked(p)
  await open(p);await p.clock.fastForward(301000);await locked(p)
})
test('R1 denied storage still permits public study and a clear Atlas warning',async({page:p})=>{
  await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('synthetic denial','SecurityError')}}))
  await go(p);await expect(p.locator('.privateSpace')).toContainText('requires secure browser storage')
  await go(p,'kingsmen');await expect(p.locator('#weekForm')).toBeVisible()
})
for(const key of ['wcm_zones','wcm_notes'])test('R2 '+key+' malformed manual data must not lock out Atlas',async({page:p})=>{
  await go(p);await open(p,true);await save(p);const before=await raw(p)
  await p.evaluate(k=>{localStorage.setItem('wcm_active_lesson','vis1');localStorage.setItem(k,'{bad')},key)
  await p.reload()
  expect(await raw(p)).toBe(before);expect(await raw(p,key)).toBe('{bad')
  await locked(p);await open(p);await expect(entries(p)).toContainText(note)
})
test('R3 failed autosave must invalidate prior saved message',async({page:p})=>{
  await go(p,'kingsmen');await p.locator('#note').fill(draft);await p.locator('#weekForm [type=submit]').click()
  await expect(p.locator('#weekStatus')).toContainText('Draft saved')
  const before=await raw(p,'kingsmen-public:journal')
  await fault(p,'kingsmen-public:journal');await p.locator('#note').fill(draft+'-unsaved')
  expect(await raw(p,'kingsmen-public:journal')).toBe(before)
  const auto=await p.locator('#weekStatus').textContent()
  await p.locator('#weekForm [type=submit]').click();await expect(p.locator('#weekStatus')).toContainText('Storage unavailable')
  expect(auto).toMatch(/unavailable|unsaved/i)
})
test('R4 lesson quota must warn when the edit is not durable',async({page:p})=>{
  await go(p,'manual');await p.locator('.manual-intro .action').click()
  const box=p.getByPlaceholder('What would you like to revisit?')
  await box.fill(draft);const before=await raw(p,'wcm_notes');await fault(p,'wcm_notes')
  await box.fill(draft+'-second');expect(await raw(p,'wcm_notes')).toBe(before)
  await expect(p.locator('#manual-view').getByText(/unable to save|storage unavailable|unsaved|not saved/i).first()).toBeVisible({timeout:2000})
})
test('R5 damaged weekly journal must survive unrelated draft input',async({page:p})=>{
  await go(p);await p.evaluate(()=>localStorage.setItem('kingsmen-public:journal','{bad'))
  await go(p,'kingsmen');await p.reload();await p.locator('#note').fill(draft)
  expect(await raw(p,'kingsmen-public:journal')).toBe('{bad')
})
test('M1 narrow Atlas keyboard, touch and long text',async({page:p},info)=>{
  await p.setViewportSize({width:320,height:640});await go(p)
  const password=p.locator('[name=pass]')
  await password.focus();await p.keyboard.press('Tab');await expect(p.locator('[name=confirm]')).toBeFocused()
  await open(p,true);await save(p,'WOC_FAKE_LONG_'+'a'.repeat(210))
  const width=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
  const lock=p.getByRole('button',{name:'Lock Atlas'})
  if(info.project.use.hasTouch)await lock.tap();else await lock.click()
  await locked(p);expect(width[0]).toBeLessThanOrEqual(width[1])
})

test('R6 retry preserves manual edits after quota failure and reload',async({page:p})=>{
  await go(p,'manual');await p.locator('.manual-intro .action').click()
  const box=p.getByPlaceholder('What would you like to revisit?')
  await box.fill(draft);await fault(p,'wcm_notes')
  await box.fill(draft+'-v2')
  await expect(box).toHaveValue(draft+'-v2')
  await p.evaluate(()=>window.repair())
  await p.getByRole('button',{name:'Retry save'}).click()
  await p.reload()
  await expect(box).toHaveValue(draft+'-v2')
})
test('R7 stale weekly draft cannot replace a newer save in this profile',async({page:p,context})=>{
  await go(p,'kingsmen')
  const other=await context.newPage();await go(other,'kingsmen')
  await p.locator('#note').fill(draft+'-first')
  await other.locator('#note').fill(draft+'-second')
  await expect(other.locator('#weekStatus')).toContainText('Another tab')
  await expect(other.locator('#note')).toHaveValue(draft+'-second')
  await p.reload()
  await expect(p.locator('#note')).toHaveValue(draft+'-first')
})
test('R8 valid JSON with the wrong shape is kept intact',async({page:p})=>{
  await go(p)
  const bad={wcm_zones:'["unknown"]',wcm_notes:'[]',wcm_lang:'unknown',wcm_reflections:'{"x":null}',wcm_research:'42','kingsmen-public:journal':'{"light-darkness":[null]}'}
  await p.evaluate(vals=>{for(const [k,v] of Object.entries(vals))localStorage.setItem(k,v)},bad)
  await p.reload()
  await go(p,'manual');await p.locator('.manual-intro .action').click()
  await p.getByPlaceholder('What would you like to revisit?').fill(draft)
  await go(p,'kingsmen');await p.locator('#note').fill(draft)
  await expect(p.locator('#weekStatus')).toContainText('left untouched')
  for(const [k,v] of Object.entries(bad))expect(await raw(p,k)).toBe(v)
})
test('A7 malformed empty and null-like records cannot be replaced by journal creation',async({page:p})=>{
  await go(p)
  for(const bad of ['','null','false','0']){
    await p.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,bad])
    await p.reload()
    await expect(p.locator('[name=confirm]')).toHaveCount(0)
    await open(p,false,'other test phrase')
    await expect(status(p)).toContainText('Unable to open')
    await locked(p)
    expect(await raw(p)).toBe(bad)
  }
})
