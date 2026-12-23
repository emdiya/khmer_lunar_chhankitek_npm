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
  for (const file of ['index.js', 'index.d.ts', 'calendar.json', 'README.md', 'CHANGELOG.md', 'LICENSE'])
    assert.ok(archive.files.some(entry => entry.path === file), `Missing packaged file: ${file}`)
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
`
  const names = 'day, month, year, isSilDay, isKorDay, formatKhmer, formatKhmerGregorianDate'
  fs.writeFileSync(path.join(directory, 'consumer.cjs'),
    `const assert = require('node:assert/strict')\nconst { ${names} } = require('khmer-lunar-chhankitek')\n${checks}`)
  fs.writeFileSync(path.join(directory, 'consumer.mjs'),
    `import assert from 'node:assert/strict'\nimport { ${names} } from 'khmer-lunar-chhankitek'\n${checks}`)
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
// @ts-expect-error Public date APIs require strings.
const invalid: (date: Date) => LunarDay = day
`)
  fs.writeFileSync(path.join(directory, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { strict: true, noEmit: true, target: 'ES2022',
      module: 'Node16', moduleResolution: 'Node16', types: [] },
    files: ['consumer.ts'],
  }))
  execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', directory],
    { cwd: directory, stdio: 'inherit' })
  console.log('Packed package passed CommonJS, ESM, and strict TypeScript consumer checks.')
} finally {
  fs.rmSync(directory, { recursive: true, force: true })
}
