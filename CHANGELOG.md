# Changelog

## 1.1.0

- Adds native ESM and standalone browser-global builds, with matching TypeScript
  declarations, explicit package exports, and generated-build checks.
- Adds `toISODate` and `fromDate` with required timezone selection, plus Khmer
  and Latin digit options for lunar/Gregorian formatting.
- Adds timezone, DST, international date-line, browser, worker, package, and
  TypeScript module-resolution tests; expands CI to Linux/macOS/Windows.
- Corrects the horse zodiac spelling from មមីរ to មមី.
- Speeds up observance helpers by avoiding result and text allocation, caches
  calculated formatting and leap rules, and adds transition and cold-cache tests.
- Replaces bundled calendar lookup data with traditional calendar calculations
  ported from Dart, preserving all supported results and public APIs.
- Verifies 145 tests across 6 suites on Node 24.13.0, plus packed-package
  compatibility and real Chrome checks covering all 73,414 supported dates,
  timezone conversion, digit formatting, and module Web Workers.

## 1.0.3

- Publishes new package versions automatically on pushes to `main` using npm
  trusted publishing with OIDC, without manual version input or Git tags.
- Skips publication when the package version already exists on npm.
- Checks that package metadata, lockfile, README, and the latest changelog
  heading agree before publication; registry errors fail rather than publish.

## 1.0.2

- Adds GitHub Actions CI for Node 22/24 and manual npm trusted publishing with
  OIDC, using the package version without requiring a Git tag.
- Adds a portable dependency lockfile, npm repository metadata, and
  `npm run test:package` for isolated archive consumer checks.
- Adds `formatKhmerGregorianDate(date)` and a complete Khmer quick-start demo.
- Adds `npm run demo -- YYYY-MM-DD`, with one shared date for every output.
- Documents the exact Jest commands for the Khmer example and all formatting
  tests, including the seven-line console output.
- Tests Gregorian formatting for all 12 months, supported boundaries, and leap
  day, with 59 tests across four suites in total.
- Speeds up lookups by converting field dictionaries once, reading observance
  flags directly, and decoding month/year rows without repeated date parsing.
- Adds `npm run benchmark` for repeatable local performance measurements.
- Provides offline Khmer lunar calendar lookups for Gregorian civil dates from
  1900-01-01 through 2100-12-31, based on the Dart package
  `khmer_lunar_chhankitek` version 1.0.2.
- Exposes `day`, `month`, `year`, `isSilDay`, `isKorDay`, and `formatKhmer`,
  with TypeScript declarations.
- Includes lunar month metadata, Buddhist Era years, full/new moon flags,
  Sil and Kor observances, and Khmer formatted dates.
- Verified all 73,414 supported dates against the local Dart source, including
  lunar fields, observance flags, and formatted output.
- Includes Jest regression tests for observances and input boundaries.
- Adds strict TypeScript consumer tests covering declarations, invalid argument
  types, calendar collections, formatting, and observance helpers.
- Adds full-range lunar continuity and observance consistency tests, timezone
  checks, mutation isolation, and decoding without Node's `Buffer`.

The separate Dart New Year calculator and standalone digit conversion utilities
are excluded from this npm package.
