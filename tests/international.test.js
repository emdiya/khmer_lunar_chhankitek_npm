const { test, expect, describe } = require('@jest/globals')
const vm = require('node:vm')
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')
const api = require('..')

describe('explicit timezone conversion', () => {
  test.each([
    ['2026-04-16T17:00:00Z', 'Asia/Phnom_Penh', '2026-04-17'],
    ['2026-04-16T16:59:59.999Z', 'Asia/Phnom_Penh', '2026-04-16'],
    ['2026-04-16T00:00:00Z', 'UTC', '2026-04-16'],
    ['2026-04-16T10:00:00Z', 'Pacific/Kiritimati', '2026-04-17'],
    ['2026-04-16T10:00:00Z', 'Pacific/Pago_Pago', '2026-04-15'],
    ['2026-04-16T18:15:00Z', 'Asia/Kathmandu', '2026-04-17'],
    ['2026-03-08T04:59:59Z', 'America/New_York', '2026-03-07'],
    ['2026-03-08T05:00:00Z', 'America/New_York', '2026-03-08'],
    ['2026-03-08T07:00:00Z', 'America/New_York', '2026-03-08'],
    ['2026-11-01T05:30:00Z', 'America/New_York', '2026-11-01'],
    ['2026-11-01T06:30:00Z', 'America/New_York', '2026-11-01'],
    ['2026-12-31T17:00:00Z', 'Asia/Phnom_Penh', '2027-01-01'],
    ['1899-12-31T17:00:00Z', 'Asia/Bangkok', '1899-12-31'],
    ['1899-12-31T17:00:00Z', 'Etc/GMT-7', '1900-01-01'],
    ['2101-01-01T04:59:59Z', 'America/New_York', '2100-12-31'],
    ['2101-01-01T05:00:00Z', 'America/New_York', '2101-01-01'],
  ])('%s in %s resolves to %s', (instant, timeZone, expected) => {
    const value = new Date(instant)
    if (+expected.slice(0, 4) < 1900 || +expected.slice(0, 4) > 2100) {
      expect(() => api.fromDate(value, { timeZone })).toThrow(RangeError)
      return
    }
    expect(api.toISODate(value, { timeZone })).toBe(expected)
    expect(api.fromDate(value, { timeZone })).toEqual(api.day(expected))
    expect(api.toISODate(value.getTime(), { timeZone })).toBe(expected)
    expect(value.toISOString()).toBe(new Date(instant).toISOString())
  })

  test.each([undefined, null, {}, [], { timeZone: '' }, { timeZone: 7 }])(
    'requires an explicit timezone: %p', options => {
      expect(() => api.toISODate(new Date(), options)).toThrow(TypeError)
    },
  )
  test.each([null, undefined, '2026-04-16', {}, true, 1n])('rejects ambiguous input %p', value => {
    expect(() => api.fromDate(value, { timeZone: 'UTC' })).toThrow(TypeError)
  })
  test.each([new Date(NaN), NaN, Infinity, -Infinity, 9e15])('rejects invalid instant %p', value => {
    expect(() => api.toISODate(value, { timeZone: 'UTC' })).toThrow(RangeError)
  })
  test.each(['Mars/Olympus', ' ', 'Asia/Not_A_City'])(
    'rejects unsupported timezone %s', timeZone => {
      expect(() => api.toISODate(new Date(), { timeZone })).toThrow()
    },
  )
  test.each(['1900-01-01', '2100-12-31'])('allows supported endpoint %s', date => {
    expect(api.toISODate(new Date(date + 'T12:00:00Z'), { timeZone: 'UTC' })).toBe(date)
  })
  test.each(['1899-12-31', '2101-01-01', '0001-01-01', '+010000-01-01'])(
    'rejects dates outside the supported calendar: %s', date => {
      expect(() => api.toISODate(new Date(date + 'T12:00:00Z'), { timeZone: 'UTC' })).toThrow(RangeError)
    },
  )
  test('accepts Date objects from other realms', () => {
    expect(api.toISODate(vm.runInNewContext("new Date('2026-04-16T00:00:00Z')"), {
      timeZone: 'UTC',
    })).toBe('2026-04-16')
  })
  test('works across all host-supported named timezones and cache eviction', () => {
    const instant = new Date('2026-07-01T00:00:00Z')
    for (const timeZone of Intl.supportedValuesOf('timeZone')) {
      const date = api.toISODate(instant, { timeZone })
      expect(['2026-06-30', '2026-07-01']).toContain(date)
      expect(api.fromDate(instant, { timeZone })).toEqual(api.day(date))
    }
    expect(api.toISODate(instant, { timeZone: 'Asia/Phnom_Penh' })).toBe('2026-07-01')
  })
  test.each(['UTC', 'Asia/Phnom_Penh', 'America/New_York', 'Pacific/Apia'])(
    'explicit timezone conversion ignores host timezone %s', TZ => {
      const code = `const a=require('./');console.log(a.toISODate(new Date('2026-04-16T17:00:00Z'),{timeZone:'Asia/Phnom_Penh'}))`
      expect(execFileSync(process.execPath, ['-e', code], {
        cwd: require('node:path').resolve(__dirname, '..'), env: { ...process.env, TZ }, encoding: 'utf8',
      }).trim()).toBe('2026-04-17')
    },
  )
})

describe('digit selection', () => {
  test.each(['formatKhmer', 'formatKhmerGregorianDate'])('%s keeps Khmer wording with Latin digits', name => {
    const khmer = api[name]('2026-04-16')
    const latin = api[name]('2026-04-16', { numberingSystem: 'latn' })
    expect(latin).toBe(khmer.replace(/[០-៩]/g, d => String('០១២៣៤៥៦៧៨៩'.indexOf(d))))
    expect(latin).not.toMatch(/[០-៩]/)
    expect(api[name]('2026-04-16', { numberingSystem: 'khmr' })).toBe(khmer)
    expect(api[name]('2026-04-16', {})).toBe(khmer)
    expect(api[name]('2026-04-16')).toBe(khmer)
    for (const options of [null, [], true, 'latn']) expect(() => api[name]('2026-04-16', options)).toThrow(TypeError)
    for (const numberingSystem of ['arab', '', null, 1])
      expect(() => api[name]('2026-04-16', { numberingSystem })).toThrow(RangeError)
    expect(() => api[name]('2026-02-30', { numberingSystem: 'latn' })).toThrow(RangeError)
  })
})

test('browser build exposes a global without Node globals or dependencies', () => {
  const context = vm.createContext({})
  const source = fs.readFileSync(require('node:path').resolve(__dirname, '../index.browser.js'), 'utf8')
  vm.runInContext(source, context)
  const browser = context.KhmerLunar
  expect(Object.keys(browser).sort()).toEqual(Object.keys(api).sort())
  const hash = require('node:crypto').createHash('sha256')
  for (let year = 1900; year <= 2100; year++)
    for (const entry of browser.year(year)) hash.update(JSON.stringify(entry) + '\n')
  expect(hash.digest('hex')).toBe('b7344af668e38e496637a7bde1201b8f94dd79ae689c08cb103023fc085d1b0c')
  expect(browser.toISODate(Date.parse('2026-04-16T17:00:00Z'), { timeZone: 'Asia/Phnom_Penh' })).toBe('2026-04-17')
  // Loading twice must not fail with duplicate top-level declarations.
  vm.runInContext(source, context)
  expect(context.KhmerLunar.formatKhmer('2026-04-16')).toContain('ឆ្នាំមមី ')
})

test('ESM builds are generated from the canonical implementation', () => {
  const { build } = require('../tools/build')
  expect(() => build(true)).not.toThrow()
})

test('core calendar works without Intl, DOM, or Node runtime APIs', () => {
  const context = vm.createContext({ Intl: undefined })
  vm.runInContext(fs.readFileSync(require('node:path').resolve(__dirname, '../index.browser.js'), 'utf8'), context)
  expect(context.KhmerLunar.day('2026-04-16')).toEqual(api.day('2026-04-16'))
  expect(context.KhmerLunar.formatKhmer('2026-04-16', { numberingSystem: 'latn' })).toContain('ឆ្នាំមមី ')
})
