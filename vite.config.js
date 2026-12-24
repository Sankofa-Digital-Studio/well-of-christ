import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export default defineConfig({plugins:[react(),publicStudy()],base:'./',build:{rollupOptions:{input:{kingsmen:fileURLToPath(new URL('./index.html',import.meta.url)),ministry:fileURLToPath(new URL('./ministry.html',import.meta.url))}}}})
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
function publicStudy(){
 return {name:'public-study-offline', apply:'build', enforce:'post',generateBundle(_,bundle){
   const assets=['/','/study.webmanifest','/study-180.png','/study-192.png','/study-512.png',...Object.keys(bundle).filter(f=>/^assets\/kingsmen-.*\.(js|css)$/.test(f)).map(f=>'/'+f)]
   const worker=readFileSync('src/study-sw.js','utf8')
   const hash=createHash('sha256').update(worker).update(JSON.stringify(assets)).update(bundle['index.html'].source)
   for(const path of assets.slice(1,5)) hash.update(readFileSync('public'+path))
   this.emitFile({type:'asset',fileName:'study-sw.js',source:'const ASSETS='+JSON.stringify(assets)+', CACHE="woc-public-'+hash.digest('hex').slice(0,16)+'";\n'+worker})
 }}
}

