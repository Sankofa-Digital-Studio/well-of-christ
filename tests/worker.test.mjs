import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const origin = 'https://example.org'
const events = {}
const self = {
  location: { origin },
  addEventListener(type, handler) { events[type] = handler }
}
vm.runInNewContext(readFileSync(new URL('../src/study-sw.js', import.meta.url), 'utf8'), {
  self, URL, ASSETS: ['/', '/study-192.png'], CACHE: 'woc-public-test'
})

test('worker passes private and non-public requests directly to the browser', () => {
  const requests = [
    { url: '/api/leadership' },
    { url: '/api/evidence' },
    { url: '/study-192.png?private=1' },
    { url: 'https://other.example/study-192.png' },
    { url: '/', method: 'POST', mode: 'navigate' },
    { url: '/research', mode: 'navigate' }
  ]
  for (const item of requests) {
    const request = { method: 'GET', ...item, url: new URL(item.url, origin).href }
    events.fetch({ request, respondWith() { assert.fail('Intercepted ' + item.url) } })
  }
})

test('unrelated messages cannot activate a pending worker', () => {
  events.message({ data: 'unexpected', waitUntil() { assert.fail('Unexpected activation') } })
})
