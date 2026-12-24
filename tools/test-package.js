const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'khmer-package-test-'))
const env = { ...process.env, npm_config_cache: path.join(directory, 'cache') }
function npm(args, cwd) {
  const command = process.env.npm_execpath
  return execFileSync(command ? process.execPath : 'npm', command ? [command, ...args] : args,
    { cwd, env, encoding: 'utf8' })
}

try {
  const [archive] = JSON.parse(npm(['pack', '--json', '--pack-destination', directory], root))
  for (const file of ['index.js', 'index.mjs', 'index.browser.js', 'index.d.ts', 'index.d.mts', 'README.md', 'CHANGELOG.md', 'LICENSE'])
    assert.ok(archive.files.some(entry => entry.path === file), `Missing packaged file: ${file}`)
  assert.ok(!archive.files.some(entry => entry.path === 'calendar.json'))
  assert.ok(!archive.files.some(entry => /^(tests|tools|node_modules|\.github|\.test-build)\//.test(entry.path)))
  fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ private: true }))
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
    path.join(directory, archive.filename)], directory)

  const checks = `
assert.equal(day('2026-04-16').isNewMoon, true)
assert.equal(month(2000, 2).length, 29)
assert.equal(year(2100).length, 365)
assert.equal(isSilDay('2026-04-16'), true)
assert.equal(isKorDay('2026-04-15'), true)
assert.ok(formatKhmer('2026-01-03').includes('១៥កើត ពេញបូណ៌មី'))
assert.equal(formatKhmerGregorianDate('2026-04-16'), 'ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦')
assert.throws(() => day('2101-01-01'), RangeError)
assert.equal(toISODate(new Date('2026-04-16T17:00:00Z'), { timeZone: 'Asia/Phnom_Penh' }), '2026-04-17')
assert.deepEqual(fromDate(Date.parse('2026-04-16T17:00:00Z'), { timeZone: 'UTC' }), day('2026-04-16'))
assert.equal(formatKhmerGregorianDate('2026-04-16', { numberingSystem: 'latn' }), 'ថ្ងៃទី16 ខែមេសា ឆ្នាំ2026')
assert.ok(formatKhmer('2026-04-16').includes('ឆ្នាំមមី '))
`
  const names = 'day, month, year, isSilDay, isKorDay, formatKhmer, formatKhmerGregorianDate, toISODate, fromDate'
  fs.writeFileSync(path.join(directory, 'consumer.cjs'),
    `const assert = require('node:assert/strict')\nconst { ${names} } = require('khmer-lunar-chhankitek')\n${checks}`)
  fs.writeFileSync(path.join(directory, 'consumer.mjs'),
    `import assert from 'node:assert/strict'
import api, { ${names} } from 'khmer-lunar-chhankitek'
assert.equal(api.day, day)
assert.ok(import.meta.resolve('khmer-lunar-chhankitek').endsWith('/index.mjs'))
${checks}
const hash = (await import('node:crypto')).createHash('sha256')
for (let y = 1900; y <= 2100; y++)
  for (const entry of year(y)) hash.update(JSON.stringify(entry) + String.fromCharCode(10))
assert.equal(hash.digest('hex'), 'b7344af668e38e496637a7bde1201b8f94dd79ae689c08cb103023fc085d1b0c')
`)
  for (const consumer of ['consumer.cjs', 'consumer.mjs'])
    execFileSync(process.execPath, [consumer], { cwd: directory, stdio: 'inherit' })

  fs.writeFileSync(path.join(directory, 'consumer.ts'), `
import { ${names}, type LunarDay } from 'khmer-lunar-chhankitek'
const entry: LunarDay = day('2026-04-16')
const days: LunarDay[] = month(2026, 4)
const calendar: LunarDay[] = year(2026)
const sil: boolean = isSilDay(entry.date)
const kor: boolean = isKorDay(entry.date)
const text: string = formatKhmer(entry.date)
const gregorian: string = formatKhmerGregorianDate(entry.date)
const instant: LunarDay = fromDate(new Date(), { timeZone: 'Asia/Phnom_Penh' })
const iso: string = toISODate(0, { timeZone: 'UTC' })
formatKhmer(entry.date, { numberingSystem: 'latn' })
// @ts-expect-error A timezone is required for instant conversion.
fromDate(new Date())
// @ts-expect-error Numbering systems are a literal union.
formatKhmer(entry.date, { numberingSystem: 'arab' })
// @ts-expect-error Public date APIs require strings.
const invalid: (date: Date) => LunarDay = day
`)
  const tsSource = fs.readFileSync(path.join(directory, 'consumer.ts'), 'utf8')
  fs.writeFileSync(path.join(directory, 'consumer.cts'), tsSource)
  fs.writeFileSync(path.join(directory, 'consumer.mts'), tsSource + `
import api from 'khmer-lunar-chhankitek'
const defaultEntry: LunarDay = api.day('2026-04-16')
`)
  fs.writeFileSync(path.join(directory, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { strict: true, noEmit: true, target: 'ES2022',
      module: 'Node16', moduleResolution: 'Node16', types: [] },
    files: ['consumer.ts', 'consumer.cts', 'consumer.mts'],
  }))
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', directory],
    { cwd: directory, stdio: 'inherit' })
  // Also verify a browser-oriented resolver can find the ESM declarations.
  const config = JSON.parse(fs.readFileSync(path.join(directory, 'tsconfig.json'), 'utf8'))
  config.compilerOptions.module = 'ESNext'
  config.compilerOptions.moduleResolution = 'Bundler'
  config.files = ['consumer.mts']
  fs.writeFileSync(path.join(directory, 'tsconfig.json'), JSON.stringify(config))
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', directory],
    { cwd: directory, stdio: 'inherit' })
  const context = require('node:vm').createContext({})
  const browserPath = path.join(directory, 'node_modules/khmer-lunar-chhankitek/index.browser.js')
  require('node:vm').runInContext(fs.readFileSync(browserPath, 'utf8'), context)
  assert.equal(context.KhmerLunar.day('2026-04-16').isNewMoon, true)
  console.log('Packed package passed CommonJS, native ESM, browser-global, and strict TypeScript Node16/Bundler checks.')
} finally {
  fs.rmSync(directory, { recursive: true, force: true })
}
