# Khmer Lunar Chhankitek

Khmer lunar calendar queries, Buddhist observance helpers, and Khmer lunar and
Gregorian date formatting for JavaScript and TypeScript.

Release version: **1.1.0**. See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Features

- Day, month, and year calendar APIs
- Khmer formatted lunar and Gregorian dates
- Buddhist observance helpers for ថ្ងៃសីល and ថ្ងៃកោរ
- Lunar month metadata, Buddhist Era years, and full/new moon flags
- Gregorian civil dates from 1900 through 2100
- Rule-based calculation with no runtime dependencies or bundled calendar data
- CommonJS, native ESM, browser script, and Web Worker builds
- Explicit timezone conversion and Khmer/Latin digit formatting
- Included TypeScript declarations for CommonJS and ESM

The calendar rules are ported from the MIT-licensed Dart package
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
| `formatKhmer(date, options?)` | `string` | Full Khmer lunar date text |
| `formatKhmerGregorianDate(date, options?)` | `string` | Gregorian date with Khmer digits and month name |

| `toISODate(value, { timeZone })` | `string` | Convert a Date or epoch milliseconds to a supported civil date |
| `fromDate(value, { timeZone })` | `LunarDay` | Convert an instant and query its lunar date |

Date arguments are Gregorian `YYYY-MM-DD` strings. Year and month arguments
are integers. Timestamp conversion helpers accept a `Date` or epoch milliseconds
and require an explicit timezone.

## Installation

```sh
npm install khmer-lunar-chhankitek@1.1.0
```

## Modules and Browsers

CommonJS:

```js
const { day } = require('khmer-lunar-chhankitek')
```

Native ESM and TypeScript projects:

```js
import { day, fromDate } from 'khmer-lunar-chhankitek'

const result = fromDate(new Date('2026-04-16T17:00:00Z'), {
  timeZone: 'Asia/Phnom_Penh',
})
console.log(result.date) // 2026-04-17
```

For plain HTML, copy `index.browser.js` from the installed package into your
public assets directory:

```html
<script src="/vendor/index.browser.js"></script>
<script>
  console.log(KhmerLunar.day('2026-04-16'))
</script>
```

For native browser modules, serve the standalone `index.mjs` file:

```html
<script type="module">
  import { day } from '/vendor/index.mjs'
  console.log(day('2026-04-16'))
</script>
```

The ESM file also runs in module Web Workers. Core calendar calculations need
no Node APIs, DOM, network access, or `Intl`. Timestamp conversion additionally
requires `Intl.DateTimeFormat` with timezone data. Supported timezone names
follow the host runtime's timezone database; historical offsets may differ
from today's offsets. The existing date-only string APIs stay timezone independent.
Separate CommonJS, ESM, and script builds maintain separate private caches.

## Timezones and Digit Options

```js
import { toISODate, fromDate, formatKhmer, formatKhmerGregorianDate } from 'khmer-lunar-chhankitek'

const instant = new Date('2026-04-16T17:00:00Z')
toISODate(instant, { timeZone: 'UTC' }) // '2026-04-16'
toISODate(instant, { timeZone: 'Asia/Phnom_Penh' }) // '2026-04-17'
fromDate(instant.getTime(), { timeZone: 'Asia/Phnom_Penh' }) // LunarDay for April 17

formatKhmer('2026-04-16', { numberingSystem: 'latn' })
// ថ្ងៃព្រហស្បតិ៍ 14រោច ខែចេត្រ ឆ្នាំមមី អដ្ឋស័ក ព.ស.2569
formatKhmerGregorianDate('2026-04-16', { numberingSystem: 'latn' })
// ថ្ងៃទី16 ខែមេសា ឆ្នាំ2026
```

`numberingSystem` accepts `khmr` (the default) or `latn`. It changes digits;
the calendar names and wording remain Khmer. There is no English translation
option. Formatting options leave `day(date).formatted` unchanged.

Timestamp strings are deliberately excluded from `fromDate` and `toISODate`;
construct a valid `Date` with an explicit offset or pass epoch milliseconds.
Missing timezone options throw `TypeError`. Invalid instants, unknown timezone
names, or resulting civil dates outside 1900–2100 throw `RangeError`.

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
ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៦៩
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
  "formatted": "ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៦៩"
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
consistency, plus timezone stability, mutation isolation, and calculation without
Node APIs or data files.

```sh
npm run test:js
npm run test:ts
npm run test:types
npm run test:package
npm run test:browser
```

Verified locally on Node.js **24.13.0**:

| Check | Result |
| --- | --- |
| `npm test` | 153 tests passed across 7 suites |
| `npm run test:package` | CommonJS, native ESM, browser-global, and strict TypeScript Node16/Bundler checks passed |
| `npm run test:browser` | All 73,414 dates agree between browser-global and native ESM builds; timezone, digit, and Web Worker checks passed |

The Khmer text printed by the formatting test is expected example output.
These are local verification results; the configured CI matrix runs separately.
Test counts may increase as coverage grows.

The calculated results match the original Dart-derived data for all 73,414
supported dates, including lunar fields, observance flags, and Khmer formatting.
An exhaustive regression fingerprint preserves this comparison without a data file
(with the intentional zodiac spelling correction to មមី).

Browser tests use an installed Chrome/Chromium. Set `CHROME_BIN` if it is not
in a standard macOS/Linux location. The runner uses a temporary localhost server
and isolated browser profile, then removes both. It compares all 73,414 dates in
native browser ESM and script builds, checks timezone/digit behavior, and runs a
module Web Worker. Packed consumer checks cover CommonJS, native ESM, and strict
TypeScript with Node16 and Bundler module resolution.

After editing `index.js` or declarations, regenerate distributable builds:

```sh
npm run build
```

Release and generated-build checks accept LF and Windows CRLF line endings.
Regression tests also verify that genuine stale content is still rejected.
Tests and packaging reject stale generated files. All distributions are included
in the archive, so consumers need no build step.

### Verification Examples

| Case | Input | Expected |
| --- | --- | --- |
| Gregorian leap year | `month(2000, 2).length` | `29` |
| Gregorian century exception | `month(2100, 2).length` | `28` |
| First repeated Asadh | `day('2026-06-15').lunarMonth.index` | `13` |
| Second repeated Asadh | `day('2026-07-15').lunarMonth.index` | `14` |
| Buddhist Era rollover | `day('2026-05-02').beYear` | `2570` |
| Cambodia midnight | `toISODate(new Date('2026-04-16T17:00:00Z'), { timeZone: 'Asia/Phnom_Penh' })` | `2026-04-17` |
| Invalid civil date | `day('2100-02-29')` | `RangeError` |

`tests/international.test.js` adds DST gaps/overlaps, fractional timezone offsets,
all host-supported named timezones, supported-range boundaries, cross-realm Date
objects, invalid input rejection, and formatting/cache isolation checks.

### Test the Khmer Quick Start Example

Run only the April 16, 2026 example test:

```sh
npm run test:js -- --testPathPattern=formatting --testNamePattern='complete Khmer quick-start'
```

The test prints and verifies all seven lines:

```text
ថ្ងៃព្រហស្បតិ៍ ១៤រោច ខែចេត្រ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៦៩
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

The calendar calculates lunar months from the 1900-01-01 anchor using traditional
leap month and leap day rules. Requested years and leap rules are cached in memory. Formatted lunar strings
are cached only when requested; observance helpers read lunar fields directly. Khmer New
Year transitions are calculated with the Dart package’s solar arithmetic.
Returned objects are independent between calls.

Run the local benchmark from this repository:

```sh
npm run benchmark
```

It reports warmed call timings, first-date calculation timings with empty caches,
and package load time in fresh Node processes.
Results depend on your machine and Node version.

## Continuous Integration

GitHub Actions is configured to test Node 22 and 24 on Linux, Intel macOS, and Windows,
run Jest and TypeScript checks, and test the packed archive from an isolated
consumer project. A Linux Node 24 job also runs the headless Chrome checks. After successful checks,
pushes to `main` publish new package versions to npm using OIDC; versions already
published are skipped. The package, README, and changelog versions must agree.
Maintainer setup for npm
trusted publishing is documented in [.github/RELEASING.md](.github/RELEASING.md).
