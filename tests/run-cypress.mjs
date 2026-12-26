import { preview } from 'vite'
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const server = await preview({ preview: { host: '127.0.0.1', port: 4296, strictPort: true } })
const dir = mkdtempSync(join(tmpdir(), 'wcm-cypress-'))
const file = join(dir, 'result.xml')
try {
  const child = spawn(process.execPath, ['node_modules/cypress/bin/cypress', 'run', '--headless', '--reporter', 'junit', '--reporter-options', 'mochaFile=' + file], {stdio:'inherit'})
  const code = await new Promise((resolve, reject) => {
    child.on('error', reject)
    child.on('exit', resolve)
  })
  if (code !== 0) throw Error('Cypress exited with ' + code)
  const report = readFileSync(file,'utf8')
  const count = report.match(/<testcase\b/g)?.length || 0
  if(count < 2 || /<(failure|error|skipped)\b/.test(report)) throw Error('Incomplete Cypress run')
  console.log('Cypress passed',count)
} finally {
  await server.close()
  rmSync(dir,{recursive:true,force:true})
}
