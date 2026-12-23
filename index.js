const [tables, encoded] = require('./calendar.json')
const data = typeof Buffer === 'undefined'
  ? Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
  : Buffer.from(encoded, 'base64')
const epoch = Date.UTC(1900, 0, 1)
const rowSize = 17
const daysPerMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const datePattern = /^\d{4}-\d\d-\d\d$/
const khmerDigits = '០១២៣៤៥៦៧៨៩'
const solarMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ']
// Convert small dictionaries once, rather than converting every returned field.
const values = tables.map((table, column) => table.map(value =>
  [0, 2, 5, 9].includes(column) ? Number(value)
    : [4, 6, 7, 8, 10].includes(column) ? value === 'true' : value))

function monthLength(year, month) {
  return month === 2 && year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    ? 29 : daysPerMonth[month - 1]
}

function offsetFor(date) {
  if (typeof date !== 'string' || date.length !== 10 || !datePattern.test(date))
    throw new TypeError('Expected YYYY-MM-DD')
  const year = +date.slice(0, 4)
  const month = +date.slice(5, 7)
  const day = +date.slice(8, 10)
  if (year < 1900 || year > 2100 || month < 1 || month > 12 ||
      day < 1 || day > monthLength(year, month))
    throw new RangeError('Expected a valid date in 1900–2100')
  return (Date.UTC(year, month - 1, day) - epoch) / 86400000 * rowSize
}

function formattedAt(offset) {
  return values[11][data[offset + 11]] + ' ' + values[12][data[offset + 12]] +
    ' ' + values[13][data[offset + 13]] + ' ' + values[14][data[offset + 14]] +
    ' ' + values[15][data[offset + 15]] + ' ' + values[16][data[offset + 16]]
}

function readDay(date, offset) {
  const name = values[3][data[offset + 3]]
  return {
    date,
    lunarDay: values[0][data[offset]],
    phase: values[1][data[offset + 1]],
    lunarMonth: {
      index: values[2][data[offset + 2]],
      name,
      isLeapMonth: values[4][data[offset + 4]],
      lengthDays: values[5][data[offset + 5]],
    },
    khmerMonth: name,
    isUposatha: values[6][data[offset + 6]],
    isFullMoon: values[7][data[offset + 7]],
    isNewMoon: values[8][data[offset + 8]],
    beYear: values[9][data[offset + 9]],
    isKorDay: values[10][data[offset + 10]],
    formatted: formattedAt(offset),
  }
}

function day(date) {
  return readDay(date, offsetFor(date))
}

function validateYear(year) {
  if (!Number.isInteger(year) || year < 1900 || year > 2100)
    throw new RangeError('Expected year 1900–2100')
}

function month(year, month) {
  validateYear(year)
  if (!Number.isInteger(month) || month < 1 || month > 12)
    throw new RangeError('Expected month 1–12')
  const count = monthLength(year, month)
  const result = new Array(count)
  const prefix = year + '-' + String(month).padStart(2, '0') + '-'
  let offset = (Date.UTC(year, month - 1, 1) - epoch) / 86400000 * rowSize
  for (let i = 0; i < count; i++, offset += rowSize)
    result[i] = readDay(prefix + String(i + 1).padStart(2, '0'), offset)
  return result
}

function year(year) {
  validateYear(year)
  const result = []
  for (let m = 1; m <= 12; m++) result.push(...month(year, m))
  return result
}

exports.day = day
exports.month = month
exports.year = year
exports.isSilDay = date => values[6][data[offsetFor(date) + 6]]
exports.isKorDay = date => values[10][data[offsetFor(date) + 10]]
exports.formatKhmer = date => formattedAt(offsetFor(date))
exports.formatKhmerGregorianDate = date => {
  offsetFor(date)
  const digits = value => String(value).replace(/\d/g, digit => khmerDigits[+digit])
  return 'ថ្ងៃទី' + digits(+date.slice(8, 10)) +
    ' ខែ' + solarMonths[+date.slice(5, 7) - 1] + ' ឆ្នាំ' + digits(+date.slice(0, 4))
}
