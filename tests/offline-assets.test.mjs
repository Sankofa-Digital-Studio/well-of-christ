import { readFileSync, existsSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'

const read = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8')
const manifest = JSON.parse(read('study.webmanifest'))
const worker = read('study-sw.js')
const assets = JSON.parse(worker.match(/^const ASSETS=(\[.*?\]), CACHE=/)[1])

test('offline cache includes the public shell and only its icons and hashed assets', () => {
  const required = ['/', '/study.webmanifest','/study-180.png','/study-192.png','/study-512.png']
  for (const path of required) assert.ok(assets.includes(path), path)
  assert.equal(assets.length, required.length + 2)
  for (const path of assets) {
    if (!required.includes(path)) {
      assert.match(path, /^\/assets\/kingsmen-[\w-]+\.(js|css)$/)
      assert.ok(read('index.html').includes(path.slice(1)))
    }
    assert.ok(existsSync(new URL('../dist' + (path === '/' ? '/index.html' : path), import.meta.url)),path)
  }
})

test('offline install opens the study and uses cached app icons', () => {
  assert.equal(manifest.start_url, '/#home')
  assert.equal(manifest.display, 'standalone')
  assert.ok(manifest.icons.length >= 2)
  for (const icon of manifest.icons) assert.ok(assets.includes(new URL(icon.src, 'https://example.org').pathname))
})
