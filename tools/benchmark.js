const path = require('node:path')
const { performance } = require('node:perf_hooks')
const { execFileSync } = require('node:child_process')
const targets = process.argv.slice(2)
if (!targets.length) targets.push('.')
let checksum = 0
for (const target of targets) {
  const resolved = require.resolve(path.resolve(target))
  const api = require(resolved)
  // Vary dates to cover different rows instead of measuring one repeated key.
  const dates = api.year(2026).map(entry => entry.date)
  const cases = [
    ['day', 100000, i => api.day(dates[i % dates.length]).lunarDay],
    ['isSilDay', 100000, i => Number(api.isSilDay(dates[i % dates.length]))],
    ['isKorDay', 100000, i => Number(api.isKorDay(dates[i % dates.length]))],
    ['formatKhmer', 100000, i => api.formatKhmer(dates[i % dates.length]).length],
    ['month', 2000, i => api.month(2026, i % 12 + 1).length],
    ['year', 500, i => api.year(2000 + i % 100).length],
  ]
  console.log(`\n${target} (${process.version}; median of 7 warmed runs)`)
  for (const [name, count, run] of cases) {
    for (let i = 0; i < count; i++) checksum += run(i)
    const samples = []
    for (let round = 0; round < 7; round++) {
      const start = performance.now()
      for (let i = 0; i < count; i++) checksum += run(i)
      samples.push((performance.now() - start) * 1000 / count)
    }
    samples.sort((a, b) => a - b)
    console.log(`${name}: ${samples[3].toFixed(3)} microseconds/call`)
  }
  const loads = []
  for (let i = 0; i < 10; i++) {
    const code = `const start=performance.now();require(${JSON.stringify(resolved)});console.log(performance.now()-start)`
    loads.push(Number(execFileSync(process.execPath, ['-e', code], { encoding: 'utf8' })))
  }
  loads.sort((a, b) => a - b)
  console.log(`require: ${loads[5].toFixed(3)} ms (median of 10 fresh processes)`)
}
console.log(`\nChecksum: ${checksum}`)
