import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'tests/playwright',timeout:120000, expect:{timeout:30000},
 use:{baseURL:'http://127.0.0.1:4288',channel:process.env.PW_CHANNEL||undefined},
 webServer:{command:'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4288 --strictPort',url:'http://127.0.0.1:4288',timeout:120000},
 projects:[{name:'desktop',use:{viewport:{width:1440,height:960}}},{name:'phone',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}]
})
