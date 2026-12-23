const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { execFileSync } = require('node:child_process')
const { test, expect } = require('@jest/globals')
const api = require('..')

test('all 73,414 dates have continuous lunar days and consistent observances', () => {
  let previous
  let count = 0
  for (let year = 1900; year <= 2100; year++) {
    const entries = api.year(year)
    assert.equal(entries.length, (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000)
    for (const entry of entries) {
      const { date, lunarDay: day, lunarMonth: month } = entry
      assert.ok(month.lengthDays === 29 || month.lengthDays === 30, date)
      assert.ok(day >= 1 && day <= month.lengthDays, date)
      assert.ok(month.index >= 1 && month.index <= 14, date)
      assert.equal(month.isLeapMonth, month.index > 12, date)
      assert.equal(entry.phase, day <= 15 ? 'waxing' : 'waning', date)
      assert.equal(entry.khmerMonth, month.name, date)
      assert.equal(entry.isFullMoon, day === 15, date)
      assert.equal(entry.isNewMoon, day === month.lengthDays, date)
      assert.equal(entry.isUposatha, [8, 15, 23, month.lengthDays].includes(day), date)
      assert.equal(entry.isKorDay, day === 14 || day === month.lengthDays - 1, date)
      assert.deepEqual(api.day(date), entry, date)
      assert.equal(api.isSilDay(date), entry.isUposatha, date)
      assert.equal(api.isKorDay(date), entry.isKorDay, date)
      assert.equal(api.formatKhmer(date), entry.formatted, date)
      assert.ok(entry.formatted.includes(month.name), date)
      if (previous) {
        assert.equal(Date.parse(date) - Date.parse(previous.date), 86400000, date)
        assert.equal(day, previous.lunarDay === previous.lunarMonth.lengthDays
          ? 1 : previous.lunarDay + 1, date)
      }
      previous = entry
      count++
    }
  }
  expect(count).toBe(73414)
})

test('mutating returned objects cannot change future lookups', () => {
  const expected = api.day('2026-04-16')
  const changed = api.day(expected.date)
  changed.lunarMonth.name = 'changed'
  changed.lunarDay = 0
  expect(api.day(expected.date)).toEqual(expected)
})

test('decodes the calendar without Node Buffer', () => {
  const exports = {}
  vm.runInNewContext(fs.readFileSync(require.resolve('..'), 'utf8'), {
    exports,
    require: name => {
      assert.equal(name, './calendar.json')
      return require('../calendar.json')
    },
    atob: value => Buffer.from(value, 'base64').toString('binary'),
  })
  for (const date of ['1900-01-01', '2026-04-16', '2100-12-31']) {
    expect(exports.day(date)).toEqual(api.day(date))
  }
})

test.each(['UTC', 'Asia/Phnom_Penh', 'America/New_York', 'Pacific/Apia'])(
  'civil date results are stable in %s', timezone => {
    const dates = ['1900-01-01', '2000-02-29', '2011-12-30', '2026-03-08', '2026-11-01', '2100-12-31']
    const code = `console.log(JSON.stringify(${JSON.stringify(dates)}.map(require('./').day)))`
    const result = execFileSync(process.execPath, ['-e', code], {
      cwd: require('node:path').resolve(__dirname, '..'),
      env: { ...process.env, TZ: timezone }, encoding: 'utf8',
    })
    expect(JSON.parse(result)).toEqual(dates.map(api.day))
  },
)
