# Khmer Lunar Chhankitek

Khmer lunar calendar queries, Buddhist observance helpers, and Khmer lunar and
Gregorian date formatting for JavaScript and TypeScript.

Release version: **1.0.3**. See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Features

- Day, month, and year calendar APIs
- Khmer formatted lunar and Gregorian dates
- Buddhist observance helpers for ថ្ងៃសីល and ថ្ងៃកោរ
- Lunar month metadata, Buddhist Era years, and full/new moon flags
- Gregorian civil dates from 1900 through 2100
- Offline lookup data with no runtime dependencies
- Included TypeScript declarations

The lookup tables follow the MIT-licensed Dart package
[khmer_lunar_chhankitek 1.0.2](https://pub.dev/packages/khmer_lunar_chhankitek/versions/1.0.2).
The npm API covers calendar queries and lunar/Gregorian formatting. The separate
`KhmerNewYearCal` and standalone digit conversion utilities
from the Dart package are not included.

## API Overview

| Function | Returns | Description |
| --- | --- | --- |
| `day(date)` | `LunarDay` | Lunar fields and observances for a Gregorian date |
| `month(year, month)` | `LunarDay[]` | Every day in a Gregorian month, numbered 1–12 |
| `year(year)` | `LunarDay[]` | Every day in a Gregorian year |
| `isSilDay(date)` | `boolean` | Whether the date is ថ្ងៃសីល |
| `isKorDay(date)` | `boolean` | Whether the date is ថ្ងៃកោរ |
| `formatKhmer(date)` | `string` | Full Khmer lunar date text |
| `formatKhmerGregorianDate(date)` | `string` | Gregorian date with Khmer digits and month name |

Date arguments are Gregorian `YYYY-MM-DD` strings. Year and month arguments
are integers.

## Installation

```sh
npm install khmer-lunar-chhankitek@1.0.3
```

## Quick Start

Set `date` once; every result below uses that date, including the month count.

```js
const lunar = require('khmer-lunar-chhankitek')

const date = '2026-04-16'
const result = lunar.day(date)
const [year, month] = date.split('-').map(Number)
const monthDays = lunar.month(year, month)
const gregorianDate = lunar.formatKhmerGregorianDate(date)
const isSil = lunar.isSilDay(date)
const isKor = lunar.isKorDay(date)

console.log(lunar.formatKhmer(date))
console.log(gregorianDate)
console.log(`Uposatha: ${result.isUposatha}`)
console.log(`Days this month: ${monthDays.length}`)
console.log(`ថ្ងៃសីល: ${isSil}`)
console.log(`ថ្ងៃកោរ: ${isKor}`)
console.log(`${gregorianDate} ជា${isSil ? 'ថ្ងៃសីល' : isKor ? 'ថ្ងៃកោរ' : 'ថ្ងៃធម្មតា'}`)
```

Example output:

```text
ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមីរ អដ្ឋស័ក ព.ស.២៥៦៩
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦
Uposatha: true
Days this month: 30
ថ្ងៃសីល: true
ថ្ងៃកោរ: false
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦ ជាថ្ងៃសីល
```

Run the demo from this repository with the default date or your own date:

```sh
npm run demo
npm run demo -- 2026-01-03
npm run demo -- 2000-02-29
```

The default date is set in [examples/quick-start.js](examples/quick-start.js).
Dates use the Gregorian `YYYY-MM-DD` format; JavaScript `Date` objects are not
accepted by this API.

## TypeScript

```ts
import {
  day,
  month,
  isSilDay,
  formatKhmer,
  type LunarDay,
} from 'khmer-lunar-chhankitek'

const result: LunarDay = day('2026-04-16')
const silDays: LunarDay[] = month(2026, 4).filter(entry => entry.isUposatha)

console.log(result.lunarMonth.name) // ចេត្រ
console.log(isSilDay(result.date)) // true
console.log(formatKhmer(result.date))
console.log(silDays.map(entry => entry.date))
```

Type declarations are included; no separate types package is needed.

## Khmer Formatted Lunar Date

```js
const { formatKhmer } = require('khmer-lunar-chhankitek')

console.log(formatKhmer('2026-01-03'))
```

Example output:

```text
ថ្ងៃសៅរ៍ ១៥កើត ពេញបូណ៌មី ខែបុស្ស ឆ្នាំម្សាញ់ សប្ដស័ក ព.ស.២៥៦៩
```

## Lunar Day Result

`day('2026-04-16')` returns:

```json
{
  "date": "2026-04-16",
  "lunarDay": 29,
  "phase": "waning",
  "lunarMonth": {
    "index": 5,
    "name": "ចេត្រ",
    "isLeapMonth": false,
    "lengthDays": 29
  },
  "khmerMonth": "ចេត្រ",
  "isUposatha": true,
  "isFullMoon": false,
  "isNewMoon": true,
  "beYear": 2569,
  "isKorDay": false,
  "formatted": "ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមីរ អដ្ឋស័ក ព.ស.២៥៦៩"
}
```

## Month and Year Queries

```js
const { month, year } = require('khmer-lunar-chhankitek')

const april = month(2026, 4)
const silDays = april.filter(entry => entry.isUposatha)
const calendar = year(2026)

console.log(april.length) // 30
console.log(calendar.length) // 365
console.log(silDays.map(entry => entry.date))
```

## Supported Range and Calendar Conventions

- Supported dates: `1900-01-01` through `2100-12-31`, inclusive.
- Gregorian month arguments are numbered 1–12.
- `lunarDay` is 1–15 for waxing and 16–29/30 for waning.
- `lunarMonth.index` uses 1–12 for regular months and 13/14 for repeated Asadh
  months; both repeated months have `isLeapMonth: true`.
- Sil days are the 8th and 15th waxing days, the 8th waning day, and the last
  waning day. Kor days precede full/new moon observances, excluding quarters.
- Buddhist Era changes on the day after the full moon of Pisakh.

Inputs are civil dates. Convert timestamps to the intended local date before
calling the API. Pass a date string without a time or timezone suffix.

Malformed date inputs throw `TypeError`. Invalid dates, unsupported years, and
invalid year/month arguments throw `RangeError`.

```js
const { day } = require('khmer-lunar-chhankitek')

day('2026-04-31') // throws RangeError: invalid Gregorian date
day('2101-01-01') // throws RangeError: outside supported range
day('2026-4-16')  // throws TypeError: expected YYYY-MM-DD
```

## Testing

From this source repository:

```sh
npm install
npm test
```

Jest runs the JavaScript regressions and TypeScript consumer tests. TypeScript
tests compile under strict checking before running against the JavaScript
package; they also check that invalid argument types are rejected.
Tests cover all 73,414 supported dates for lunar continuity and observance
consistency, plus timezone stability, mutation isolation, and decoding without
Node's `Buffer`.

```sh
npm run test:js
npm run test:ts
npm run test:types
npm run test:package
```

The bundled data was checked against the local Dart source for all 73,414
supported dates, including lunar fields, observance flags, and Khmer formatting.

### Test the Khmer Quick Start Example

Run only the April 16, 2026 example test:

```sh
npm run test:js -- --testPathPattern=formatting --testNamePattern='complete Khmer quick-start'
```

The test prints and verifies all seven lines:

```text
ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមីរ អដ្ឋស័ក ព.ស.២៥៦៩
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦
Uposatha: true
Days this month: 30
ថ្ងៃសីល: true
ថ្ងៃកោរ: false
ថ្ងៃទី១៦ ខែមេសា ឆ្នាំ២០២៦ ជាថ្ងៃសីល
```

Run all formatting tests, including every Gregorian month, supported boundaries,
and leap-day formatting:

```sh
npm run test:js -- --testPathPattern=formatting
```

To explore another date without changing the fixed regression expectations, run
the demo instead:

```sh
npm run demo -- 2026-04-16
npm run demo -- 2026-01-03
npm run demo -- 2000-02-29
```

## Performance

Lookups decode only the requested fields. Month and year queries read sequential
calendar rows, and returned objects are independent between calls.

Run the local benchmark from this repository:

```sh
npm run benchmark
```

It reports warmed call timings and package load time in fresh Node processes.
Results depend on your machine and Node version.

## Continuous Integration

GitHub Actions tests Node 22 and 24, runs Jest and TypeScript checks, and tests
the packed archive from an isolated consumer project. After successful checks,
pushes to `main` publish new package versions to npm using OIDC; versions already
published are skipped. The package, README, and changelog versions must agree.
Maintainer setup for npm
trusted publishing is documented in [.github/RELEASING.md](.github/RELEASING.md).
