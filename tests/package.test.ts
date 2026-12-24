import { test, expect } from '@jest/globals'
import { day, month, year, isSilDay, isKorDay, formatKhmer, formatKhmerGregorianDate, type LunarDay } from '..'

test('TypeScript consumers receive the declared lunar date fields', () => {
  const result: LunarDay = day('2026-01-03')
  const phase: 'waxing' | 'waning' = result.phase
  const monthIndex: number = result.lunarMonth.index
  const leapMonth: boolean = result.lunarMonth.isLeapMonth
  const formatted: string = formatKhmer(result.date)
  expect(phase).toBe('waxing')
  expect(result.lunarDay).toBe(15)
  expect(typeof monthIndex).toBe('number')
  expect(typeof leapMonth).toBe('boolean')
  expect(formatted).toBe(result.formatted)
  expect(formatted).toContain('១៥កើត ពេញបូណ៌មី')
  const gregorian: string = formatKhmerGregorianDate('2026-04-16')
  expect(gregorian).toBe('ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦')
})

test('calendar collections and observance helpers work from TypeScript', () => {
  const february: LunarDay[] = month(2000, 2)
  const leapYear: LunarDay[] = year(2000)
  expect(february.length).toBe(29)
  expect(leapYear.length).toBe(366)
  expect(february[28]).toEqual(day('2000-02-29'))
  expect(isSilDay('2026-04-16')).toBe(true)
  expect(isKorDay('2026-04-15')).toBe(true)
  expect(isKorDay('2026-03-10')).toBe(false)
  expect(() => day('2101-01-01')).toThrow(RangeError)
})

// Compiled for declaration checks; never invoked with invalid runtime inputs.
function invalidCallsAreRejectedByTypes(): void {
  // @ts-expect-error Gregorian formatting also requires a civil-date string.
  formatKhmerGregorianDate(new Date())
  // @ts-expect-error Dates must be civil-date strings.
  day(new Date())
  // @ts-expect-error Month numbers must be numeric.
  month(2026, '4')
  // @ts-expect-error Year numbers must be numeric.
  year('2026')
  // @ts-expect-error Observance helpers require a date.
  isSilDay()
  // @ts-expect-error Kor helper requires a date string.
  isKorDay(20260415)
  // @ts-expect-error Formatting returns a string.
  const formatted: number = formatKhmer('2026-04-16')
  // @ts-expect-error Lunar phases are a restricted union.
  const phase: LunarDay['phase'] = 'full'
}

test('international helpers expose strict timezone and numbering option types', () => {
  const options: import('..').TimeZoneOptions = { timeZone: 'Asia/Phnom_Penh' }
  const formatting: import('..').FormatOptions = { numberingSystem: 'latn' }
  const api: typeof import('..') = require('..')
  const date: string = api.toISODate(new Date('2026-04-16T17:00:00Z'), options)
  const result: LunarDay = api.fromDate(Date.parse('2026-04-16T17:00:00Z'), options)
  expect(date).toBe('2026-04-17')
  expect(result.date).toBe(date)
  expect(api.formatKhmerGregorianDate('2026-04-16', formatting)).toBe('ថ្ងៃទី16 ខែមេសា ឆ្នាំ2026')
})

function internationalTypesRejectAmbiguousInputs(): void {
  const api: typeof import('..') = require('..')
  // @ts-expect-error Explicit timezone is required.
  api.fromDate(new Date())
  // @ts-expect-error String timestamps are intentionally excluded.
  api.toISODate('2026-04-16T00:00:00Z', { timeZone: 'UTC' })
  // @ts-expect-error Timezone must be a string.
  api.fromDate(0, { timeZone: 7 })
  // @ts-expect-error Only the supported digit sets are accepted.
  api.formatKhmer('2026-04-16', { numberingSystem: 'arab' })
}
