// Uses an installed Chrome/Chromium; no downloaded browser or test dependency.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const http = require('node:http')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const root = path.resolve(__dirname, '..')
const candidates = [process.env.CHROME_BIN,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
const chrome = candidates.find(file => file && fs.existsSync(file))
async function main() {
  if (!chrome) throw new Error('Set CHROME_BIN to an installed Chrome/Chromium executable')
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'khmer-browser-test-'))
  const files = {
    '/': ['tools/browser-test.html', 'text/html'],
    '/index.mjs': ['index.mjs', 'text/javascript'],
    '/index.browser.js': ['index.browser.js', 'text/javascript'],
  }
  const server = http.createServer((request, response) => {
    const entry = files[request.url]
    if (!entry) { response.writeHead(404); response.end(); return }
    response.writeHead(200, { 'Content-Type': entry[1] + '; charset=utf-8' })
    response.end(fs.readFileSync(path.join(root, entry[0])))
  })
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject)
      server.listen(0, '127.0.0.1', resolve)
    })
    const { stdout } = await promisify(execFile)(chrome, [
      '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      '--disable-background-networking', `--user-data-dir=${profile}`,
      '--virtual-time-budget=20000', '--dump-dom', `http://127.0.0.1:${server.address().port}/`,
    ], { timeout: 45000, maxBuffer: 1024 * 1024 })
    const message = stdout.match(/<pre[^>]*>([\s\S]*?)<\/pre>/)?.[1]
    if (!stdout.includes('data-status="passed"')) throw new Error(message || 'Browser did not finish checks')
    console.log(message)
  } finally {
    await new Promise(resolve => server.close(resolve))
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
