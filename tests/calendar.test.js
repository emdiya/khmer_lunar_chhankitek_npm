const { describe, test, expect } = require('@jest/globals')
const api = require('..')

describe('Gregorian date validation and supported range', () => {
  test.each(['day', 'isSilDay', 'isKorDay', 'formatKhmer', 'formatKhmerGregorianDate'])(
    '%s validates dates before reading calendar data', name => {
      for (const date of ['1900-02-29', '2100-02-29', '2000-02-30',
        '2026-00-01', '2026-13-01', '2026-01-00', '2026-01-32',
        '2026-06-31', '1899-12-31', '2101-01-01']) {
        expect(() => api[name](date)).toThrow(RangeError)
      }
      for (const date of [null, undefined, new Date(), '2026-04-16\n']) {
        expect(() => api[name](date)).toThrow(TypeError)
      }
    },
  )
  test.each(['1900-02-29', '1899-12-31', '2101-01-01', '2026-04-31'])(
    'rejects invalid or unsupported date %s', date => {
      expect(() => api.day(date)).toThrow(RangeError)
    },
  )
  test.each([null, undefined, 20260414, '2026-4-14', '2026-04-14T00:00:00Z'])(
    'rejects non-civil-date input %p', date => {
      expect(() => api.day(date)).toThrow(TypeError)
    },
  )
  test.each([1899, 2101, 2026.5, NaN, '2026'])(
    'rejects invalid year %p', year => {
      expect(() => api.year(year)).toThrow(RangeError)
    },
  )
  test.each([0, 13, 1.5, NaN, '4'])(
    'rejects invalid month %p', month => {
      expect(() => api.month(2026, month)).toThrow(RangeError)
    },
  )
  test('supports both endpoint dates', () => {
    expect(api.day('1900-01-01').beYear).toBe(2443)
    expect(api.day('2100-12-31').date).toBe('2100-12-31')
  })
})

describe('calendar collections', () => {
  test.each([[2000, 29, 366], [2100, 28, 365]])(
    'handles Gregorian leap-year rules for %i', (year, days, total) => {
      expect(api.month(year, 2)).toHaveLength(days)
      expect(api.year(year)).toHaveLength(total)
    },
  )
})

describe('Khmer observances and formatting', () => {
  test('identifies the full moon and its Khmer wording', () => {
    expect(api.day('2026-01-03').isFullMoon).toBe(true)
    expect(api.formatKhmer('2026-01-03')).toContain('១៥កើត ពេញបូណ៌មី')
  })
  test('identifies the new moon at the end of a short month', () => {
    expect(api.day('2026-04-16').isNewMoon).toBe(true)
    expect(api.isSilDay('2026-04-16')).toBe(true)
    expect(api.isSilDay('2026-04-17')).toBe(false)
  })
  test.each([
    ['2026-04-15', true], ['2026-04-14', false],
    ['2026-04-16', false], ['2026-03-10', false],
  ])('Kor flag for %s is %s', (date, expected) => {
    expect(api.isKorDay(date)).toBe(expected)
  })
  test('quarter Sil observances do not create a Kor day', () => {
    expect(api.isSilDay('2026-03-11')).toBe(true)
    expect(api.isKorDay('2026-03-10')).toBe(false)
  })
})

describe('traditional calendar transitions', () => {
  test.each([
    ['2026-06-14', 29, 7, false],
    ['2026-06-15', 1, 13, true],
    ['2026-07-14', 30, 13, true],
    ['2026-07-15', 1, 14, true],
    ['2026-08-13', 30, 14, true],
    ['2026-08-14', 1, 9, false],
  ])('repeated Asadh boundary %s', (date, lunarDay, index, isLeapMonth) => {
    expect(api.day(date)).toMatchObject({ lunarDay, lunarMonth: { index, isLeapMonth } })
  })

  test.each([['2024-07-05', 29], ['2025-06-25', 30]])(
    'Jesth month length for %s is %i', (date, length) => {
      expect(api.day(date)).toMatchObject({
        lunarDay: length, lunarMonth: { index: 7, lengthDays: length },
        isNewMoon: true, isUposatha: true,
      })
      const previous = new Date(Date.parse(date) - 86400000).toISOString().slice(0, 10)
      expect(api.isKorDay(previous)).toBe(true)
    },
  )

  test('Buddhist Era changes after the full moon of Pisakh', () => {
    expect(api.day('2026-05-01')).toMatchObject({ beYear: 2569, isFullMoon: true })
    expect(api.day('2026-05-02')).toMatchObject({ beYear: 2570, lunarDay: 16 })
  })

  test('New Year calculation handles a time of 24:00 in 1916', () => {
    expect(api.formatKhmer('1916-04-11')).toBe('ថ្ងៃអង្គារ ៩កើត ខែចេត្រ ឆ្នាំថោះ សប្ដស័ក ព.ស.២៤៥៩')
    expect(api.formatKhmer('1916-04-12')).toBe('ថ្ងៃពុធ ១០កើត ខែចេត្រ ឆ្នាំរោង អដ្ឋស័ក ព.ស.២៤៥៩')
  })
})
