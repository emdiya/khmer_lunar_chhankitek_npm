const { test, expect } = require('@jest/globals')
const lunar = require('..')

test('matches the complete Khmer quick-start example', () => {
  const date = '2026-04-16'
  const gregorian = lunar.formatKhmerGregorianDate(date)
  const isSil = lunar.isSilDay(date)
  const isKor = lunar.isKorDay(date)
  const output = [
    lunar.formatKhmer(date),
    gregorian,
    `Uposatha: ${lunar.day(date).isUposatha}`,
    `Days this month: ${lunar.month(2026, 4).length}`,
    `ថ្ងៃសីល: ${isSil}`,
    `ថ្ងៃកោរ: ${isKor}`,
    `${gregorian} ជា${isSil ? 'ថ្ងៃសីល' : isKor ? 'ថ្ងៃកោរ' : 'ថ្ងៃធម្មតា'}`,
  ].join('\n')
  console.log('\n' + output + '\n')
  expect(output).toBe(`ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមីរ អដ្ឋស័ក ព.ស.២៥៦៩
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦
Uposatha: true
Days this month: 30
ថ្ងៃសីល: true
ថ្ងៃកោរ: false
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦ ជាថ្ងៃសីល`)
})

test.each([
  ['01', 'មករា'], ['02', 'កុម្ភៈ'], ['03', 'មីនា'], ['04', 'មេសា'],
  ['05', 'ឧសភា'], ['06', 'មិថុនា'], ['07', 'កក្កដា'], ['08', 'សីហា'],
  ['09', 'កញ្ញា'], ['10', 'តុលា'], ['11', 'វិច្ឆិកា'], ['12', 'ធ្នូ'],
])('formats Gregorian month %s with Khmer digits', (month, name) => {
  expect(lunar.formatKhmerGregorianDate(`2026-${month}-01`))
    .toBe(`ថ្ងៃទី១ ខែ${name} ឆ្នាំ២០២៦`)
})

test.each([
  ['1900-01-01', 'ថ្ងៃទី១ ខែមករា ឆ្នាំ១៩០០'],
  ['2000-02-29', 'ថ្ងៃទី២៩ ខែកុម្ភៈ ឆ្នាំ២០០០'],
  ['2100-12-31', 'ថ្ងៃទី៣១ ខែធ្នូ ឆ្នាំ២១០០'],
])('formats the supported boundaries and leap day: %s', (date, text) => {
  expect(lunar.formatKhmerGregorianDate(date)).toBe(text)
})
