import { preview } from 'vite'
import cypress from 'cypress'

const server = await preview({ preview: { host: '127.0.0.1', port: 4296, strictPort: true } })
try {
  const result = await cypress.run({ headless: true, browser: 'electron' })
  console.log('Cypress results', result.totalPassed, result.totalFailed, result.message || '')
  if (result.failures || result.totalFailed || !result.totalPassed) process.exitCode = 1
} finally {
  await server.close()
}
