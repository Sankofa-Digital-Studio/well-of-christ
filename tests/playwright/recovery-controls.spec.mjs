import {test,expect} from '@playwright/test'

test.beforeEach(async({baseURL,context})=>{
  expect(new URL(baseURL).hostname).toBe('127.0.0.1')
  await context.route('**/*',r=>new URL(r.request().url()).origin===baseURL?r.continue():r.abort())
})
test('D1 restoring only synthetic Manual fixtures reopens the original vault',async({page:p})=>{
  const read=()=>p.evaluate(()=>localStorage.getItem('woc:atlas:v1'))
  const pass='synthetic control phrase'
  const unlock=async(create=false)=>{
    await p.locator('[name=pass]').fill(pass)
    if(create)await p.locator('[name=confirm]').fill(pass)
    await p.locator('.privateSpace .action').click()
    await expect(p.locator('.privateSpace textarea')).toBeVisible()
  }
  const errors=[]
  p.on('pageerror',e=>errors.push(e.name))
  await p.goto('/#research');await unlock(true)
  await p.locator('.privateSpace textarea').fill('WOC_FAKE_RESTORE')
  await p.locator('.privateSpace .action').click()
  await expect(p.locator('.privateSpace article')).toHaveCount(1)
  const before=await read()
  for(const k of ['wcm_zones','wcm_notes']){
    const original=await p.evaluate(k=>{
      const prior=localStorage.getItem(k)
      localStorage.setItem('wcm_active_lesson','vis1')
      localStorage.setItem(k,'{bad')
      return prior
    },k)
    errors.length=0
    await p.reload()
    await p.waitForFunction(()=>!!document.querySelector('[name=pass]'),null,{timeout:2500}).catch(()=>{})
    console.log(k,'page errors',errors.join(',')||'none','form count',await p.locator('[name=pass]').count())
    expect(await read()).toBe(before)
    await p.evaluate(([k,v])=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v),[k,original])
    await p.reload();await unlock()
    await expect(p.locator('.privateSpace article')).toHaveCount(1)
    await expect(p.locator('.privateSpace article')).toContainText('WOC_FAKE_RESTORE')
    expect(await read()).toBe(before)
  }
})
test('D2 cold offline has no shell, reconnect restores all 23 study results',async({context,page:p})=>{
  await context.setOffline(true)
  await expect(p.goto('/#map')).rejects.toThrow(/ERR_INTERNET_DISCONNECTED/)
  await context.setOffline(false);await p.goto('/#map')
  await p.getByRole('button',{name:'List',exact:true}).click({timeout:7000})
  await expect(p.locator('.catalog .result')).toHaveCount(23)
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await context.setOffline(true);await p.reload()
  await p.getByRole('button',{name:'List',exact:true}).click()
  await expect(p.locator('.catalog .result')).toHaveCount(23)
})
