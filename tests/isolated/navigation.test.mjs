import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

test('Sankofa study trail preserves parent link and marks just the leaf',async()=>{
 const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}})
 try{
  const {default:Trail}=await server.ssrLoadModule('/src/PathTrail.jsx')
  const html=renderToStaticMarkup(createElement(Trail,{label:'Neural Map',href:'#map',detail:'Week 1'}))
  assert.match(html,/href="#home"/)
  assert.match(html,/href="#map"/)
  assert.match(html,/Week 1/)
  assert.equal(html.split('aria-current="page"').length,2)
 }finally{await server.close()}
})
