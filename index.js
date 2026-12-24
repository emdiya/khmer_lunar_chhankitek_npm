const epoch = Date.UTC(1900, 0, 1)
const daysPerMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const datePattern = /^\d{4}-\d\d-\d\d$/
const khmerDigits = '០១២៣៤៥៦៧៨៩'
const solarMonths = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ']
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
  return (Date.UTC(year, month - 1, day) - epoch) / 86400000
}

function day(date) {
  return calculateDay(date, offsetFor(date))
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
  let offset = (Date.UTC(year, month - 1, 1) - epoch) / 86400000
  for (let i = 0; i < count; i++, offset++)
    result[i] = calculateDay(prefix + String(i + 1).padStart(2, '0'), offset)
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
exports.isSilDay = date => {
  const lunar = lunarAt(date)
  return lunar.day === 7 || lunar.day === 14 || lunar.day === 22 || lunar.day === lunar.length - 1
}
exports.isKorDay = date => {
  const lunar = lunarAt(date)
  return lunar.day === 13 || lunar.day === lunar.length - 2
}
exports.formatKhmer = (date, options) => applyNumbering(formatLunar(lunarAt(date)), options)
exports.formatKhmerGregorianDate = (date, options) => {
  offsetFor(date)
  return applyNumbering('ថ្ងៃទី' + digits(+date.slice(8, 10)) +
    ' ខែ' + solarMonths[+date.slice(5, 7) - 1] + ' ឆ្នាំ' + digits(+date.slice(0, 4)), options)
}

// Ported from the MIT-licensed Dart traditional_calendar.dart and
// khmer_new_year_cal.dart. All arithmetic uses UTC civil dates.
const lunarMonths = ['មិគសិរ', 'បុស្ស', 'មាឃ', 'ផល្គុន', 'ចេត្រ', 'ពិសាខ',
  'ជេស្ឋ', 'អាសាឍ', 'ស្រាពណ៍', 'ភទ្របទ', 'អស្សុជ', 'កក្ដិក', 'បឋមាសាឍ', 'ទុតិយាសាឍ']
const weekdays = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍']
const animals = ['ជូត', 'ឆ្លូវ', 'ខាល', 'ថោះ', 'រោង', 'ម្សាញ់', 'មមី', 'មមែ', 'វក', 'រកា', 'ច', 'កុរ']
const eras = ['សំរឹទ្ធិស័ក', 'ឯកស័ក', 'ទោស័ក', 'ត្រីស័ក', 'ចត្វាស័ក', 'បញ្ចស័ក', 'ឆស័ក', 'សប្ដស័ក', 'អដ្ឋស័ក', 'នព្វស័ក']
const msPerDay = 86400000
const trunc = Math.trunc
const mod = (n, d) => ((n % d) + d) % d
const digits = value => String(value).replace(/\d/g, digit => khmerDigits[+digit])
const computedYears = new Map()
const leapTypes = new Map()
const moonDays = Array.from({ length: 30 }, (_, day) =>
  digits(day % 15 + 1) + (day < 15 ? 'កើត' : 'រោច') + (day === 14 ? ' ពេញបូណ៌មី' : ''))

function aharkun(year) { return trunc((year * 292207 + 499) / 800) + 4 }
function avoman(year) { return (11 * aharkun(year) + 25) % 692 }
function bodithey(year) { return (trunc((11 * aharkun(year) + 25) / 692) + aharkun(year) + 29) % 30 }
function boditheyLeap(year) {
  const b = bodithey(year)
  let month = b >= 25 || b <= 5
  if (b === 25 && bodithey(year + 1) === 5) month = false
  if (b === 24 && bodithey(year + 1) === 6) month = true
  const leap = 800 - (year * 292207 + 499) % 800 <= 207
  const day = leap ? avoman(year) <= 126 : avoman(year) <= 137 && avoman(year + 1) !== 0
  return month ? (day ? 3 : 1) : (day ? 2 : 0)
}
function leapType(year) {
  if (leapTypes.has(year)) return leapTypes.get(year)
  const b = boditheyLeap(year)
  const type = b === 3 ? 1 : b || (boditheyLeap(year - 1) === 3 ? 2 : 0)
  leapTypes.set(year, type)
  return type
}
function maybeBE(timestamp) {
  const date = new Date(timestamp)
  return date.getUTCFullYear() + (date.getUTCMonth() <= 3 ? 543 : 544)
}
function lunarLength(month, year) {
  return month >= 12 || month === 6 && leapType(year) === 2 ? 30 : month % 2 === 0 ? 29 : 30
}
function nextMonth(month, year) {
  if (month === 6) return leapType(year) === 1 ? 12 : 7
  if (month === 12) return 13
  if (month === 13) return 8
  return (month + 1) % 12
}
function lunarYear(year) {
  if (computedYears.has(year)) return computedYears.get(year)
  let cursor = epoch
  let month = 1
  const start = Date.UTC(year, 0, 1)
  while (true) {
    const length = lunarLength(month, maybeBE(cursor))
    if (cursor + length * msPerDay > start) break
    cursor += length * msPerDay
    month = nextMonth(month, maybeBE(cursor))
  }
  let day = (start - cursor) / msPerDay
  const days = []
  const end = Date.UTC(year + 1, 0, 1)
  let visakha
  for (let date = start; date < end; date += msPerDay) {
    const length = lunarLength(month, maybeBE(date))
    days.push({ day, month, length })
    if (month === 5 && day === 14) visakha = date
    day++
    if (day === length) {
      day = 0
      month = nextMonth(month, maybeBE(date + msPerDay))
    }
  }
  const newYear = newYearTime(year, days)
  // Share year text between rows; format individual dates only when requested.
  const beTexts = [digits(year + 543), digits(year + 544)]
  const eraTexts = [543, 544].map(delta =>
    ' ឆ្នាំ' + animals[(year + delta + 4) % 12] + ' ' + eras[(year + delta - 1182) % 10])
  let weekday = new Date(start).getUTCDay()
  for (let i = 0; i < days.length; i++) {
    const date = start + i * msPerDay
    const lunar = days[i]
    const afterVisakha = date > visakha ? 1 : 0
    lunar.beYear = year + 543 + afterVisakha
    lunar.weekday = weekday
    lunar.suffix = eraTexts[date < newYear ? 0 : 1] + ' ព.ស.' + beTexts[afterVisakha]
    lunar.formatted = undefined
    weekday = (weekday + 1) % 7
  }
  const result = { days, start }
  computedYears.set(year, result)
  return result
}

function yearInfo(year) {
  const h = 292207 * year + 373
  const harkun = trunc(h / 800) + 1
  const a = 11 * harkun + 650
  return { krom: 800 - h % 800, avaman: a % 692, bodithey: (harkun + trunc(a / 692)) % 30 }
}
function athikameas(year) {
  const b = yearInfo(year).bodithey
  const next = yearInfo(year + 1).bodithey
  return !(b === 25 && next === 5) && (b > 24 || b < 6 || b === 24 && next === 6)
}
function chantreathimeas(year) {
  const info = yearInfo(year)
  const leap = info.krom <= 207
  return leap && info.avaman < 127 ||
    !(info.avaman === 137 && yearInfo(year + 1).avaman === 0) &&
    (!leap && info.avaman < 138 || yearInfo(year - 1).avaman === 137 && info.avaman === 0)
}
function sunInauguration(sotin, previous) {
  const r2 = 800 * sotin + previous.krom
  const r3 = r2 % 24350
  const average = 1800 * trunc(r2 / 24350) + 60 * trunc(r3 / 811) + trunc((r3 % 811) / 14) - 3
  const left = mod(average - 4800, 21600)
  const kaen = trunc(left / 1800)
  const rs = kaen <= 2 ? left : kaen <= 5 ? 10800 - left : kaen <= 8 ? left - 10800 : 21600 - left
  const angsar = trunc(mod(rs, 1800) / 60)
  const khan = 2 * trunc(rs / 1800) + (angsar >= 15 ? 1 : 0)
  const pouichalip = 60 * (angsar >= 15 ? angsar - 15 : angsar) + mod(rs, 60)
  const phol = khan < 6 ? trunc(pouichalip * [35, 32, 27, 22, 13, 5][khan] / 900) + [0, 35, 67, 94, 116, 129][khan] : 134
  return average + (kaen <= 5 ? -phol : phol)
}
function newYearTime(year, days) {
  const jsYear = year - 638
  const previous = yearInfo(jsYear - 1)
  const first = previous.krom <= 207 ? 363 : 362
  const suns = [0, 1, 2, 3].map(i => sunInauguration(first + i, previous))
  const zero = suns.find(sun => trunc(mod(sun, 1800) / 60) === 0)
  if (zero === undefined) throw new Error('Cannot calculate Khmer New Year time')
  const minutes = 1440 - mod(zero, 60) * 24
  let b = yearInfo(jsYear).bodithey
  if (athikameas(jsYear - 1) && chantreathimeas(jsYear - 1)) b = (b + 1) % 30
  const sakMonth = b >= 6 ? 4 : 5
  const sakDay = b >= 6 ? b - 1 : b
  const april17 = Date.UTC(year, 3, 17)
  // Dart normalizes 24:00 to April 18 before choosing the lunar date.
  const lunar = days[(april17 - Date.UTC(year, 0, 1)) / msPerDay + trunc(minutes / 1440)]
  const diff = (lunar.month - 4) * 30 + lunar.day - ((sakMonth - 4) * 30 + sakDay)
  const count = trunc(mod(suns[0], 1800) / 60) === 0 ? 4 : 3
  return april17 + minutes * 60000 - (diff + count - 1) * msPerDay
}
function lunarAt(date) {
  const offset = offsetFor(date)
  const calendar = lunarYear(+date.slice(0, 4))
  return calendar.days[(epoch + offset * msPerDay - calendar.start) / msPerDay]
}
function formatLunar(lunar) {
  if (lunar.formatted === undefined) {
    lunar.formatted = 'ថ្ងៃ' + weekdays[lunar.weekday] + ' ' + moonDays[lunar.day] +
      ' ខែ' + lunarMonths[lunar.month] + lunar.suffix
  }
  return lunar.formatted
}
function calculateDay(date, offset) {
  const calendar = lunarYear(+date.slice(0, 4))
  const lunar = calendar.days[(epoch + offset * msPerDay - calendar.start) / msPerDay]
  const day = lunar.day + 1
  const name = lunarMonths[lunar.month]
  const beYear = lunar.beYear
  const full = day === 15
  const formatted = formatLunar(lunar)
  return {
    date, lunarDay: day, phase: day <= 15 ? 'waxing' : 'waning',
    lunarMonth: { index: lunar.month + 1, name, isLeapMonth: lunar.month >= 12, lengthDays: lunar.length },
    khmerMonth: name, isUposatha: day === 8 || full || day === 23 || day === lunar.length,
    isFullMoon: full, isNewMoon: day === lunar.length, beYear,
    isKorDay: day === 14 || day === lunar.length - 1, formatted,
  }
}

// A timestamp is an instant; callers choose which civil timezone to use.
const zoneFormatters = new Map()
function toISODate(value, options) {
  validateOptions(options)
  if (typeof options?.timeZone !== 'string' || !options.timeZone.trim())
    throw new TypeError('Expected an explicit timeZone, such as Asia/Phnom_Penh')
  let timestamp
  if (typeof value === 'number') timestamp = value
  else {
    try { timestamp = Date.prototype.getTime.call(value) }
    catch { throw new TypeError('Expected a Date or epoch milliseconds') }
  }
  const instant = new Date(timestamp)
  if (!Number.isFinite(instant.getTime())) throw new RangeError('Expected a valid instant')
  const zone = options.timeZone
  let formatter = zoneFormatters.get(zone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, calendar: 'gregory', numberingSystem: 'latn',
      year: 'numeric', month: '2-digit', day: '2-digit', era: 'short',
    })
    // Keep applications with user-selected timezones from growing this cache indefinitely.
    if (zoneFormatters.size >= 32) zoneFormatters.delete(zoneFormatters.keys().next().value)
    zoneFormatters.set(zone, formatter)
  }
  const fields = {}
  for (const part of formatter.formatToParts(instant)) fields[part.type] = part.value
  if (fields.era !== 'AD' || +fields.year < 1900 || +fields.year > 2100) throw new RangeError('Expected a valid date in 1900–2100')
  const date = fields.year.padStart(4, '0') + '-' + fields.month + '-' + fields.day
  offsetFor(date)
  return date
}
exports.toISODate = toISODate
exports.fromDate = (value, options) => day(toISODate(value, options))

function validateOptions(options) {
  if (options !== undefined && (options === null || typeof options !== 'object' || Array.isArray(options)))
    throw new TypeError('Expected an options object')
}
function applyNumbering(text, options) {
  validateOptions(options)
  const system = options?.numberingSystem === undefined ? 'khmr' : options.numberingSystem
  if (system !== 'khmr' && system !== 'latn')
    throw new RangeError('Expected numberingSystem khmr or latn')
  return system === 'latn' ? text.replace(/[០-៩]/g, digit => String(khmerDigits.indexOf(digit))) : text
}
