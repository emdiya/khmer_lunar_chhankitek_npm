const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test, expect, jest: mocks, beforeEach, afterEach } = require('@jest/globals')
const { validateRelease, shouldPublish } = require('../tools/check-release')

let directory
beforeEach(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'khmer-release-test-'))
  for (const file of ['package.json', 'package-lock.json', 'README.md', 'CHANGELOG.md'])
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(directory, file))
})
afterEach(() => fs.rmSync(directory, { recursive: true, force: true }))

test('accepts release files with matching package, lockfile, README, and changelog versions', () => {
  expect(validateRelease(directory).version).toBe(require('../package.json').version)
})

test.each(['package-lock.json', 'README.md', 'CHANGELOG.md'])(
  'rejects a mismatched version in %s', file => {
    const target = path.join(directory, file)
    const version = require('../package.json').version
    fs.writeFileSync(target, fs.readFileSync(target, 'utf8').replace(version, '0.0.0'))
    expect(() => validateRelease(directory)).toThrow()
  },
)

test('rejects a stale README installation command', () => {
  const target = path.join(directory, 'README.md')
  fs.writeFileSync(target, fs.readFileSync(target, 'utf8')
    .replace(/npm install khmer-lunar-chhankitek@[^\n]+/, 'npm install khmer-lunar-chhankitek@0.0.0'))
  expect(() => validateRelease(directory)).toThrow('installation version')
})

test('rejects a different repository', () => {
  expect(() => validateRelease(directory, 'other/repo')).toThrow('Repository URL mismatch')
})

test('publishes only when the exact registry version returns 404', async () => {
  const pkg = validateRelease(directory)
  const fetchRegistry = mocks.fn().mockResolvedValue({ status: 404 })
  await expect(shouldPublish(pkg, fetchRegistry)).resolves.toBe(true)
  expect(fetchRegistry.mock.calls[0][0])
    .toBe(`https://registry.npmjs.org/${pkg.name}/${pkg.version}`)
})

test('skips an already published version', async () => {
  const pkg = validateRelease(directory)
  const fetchRegistry = mocks.fn().mockResolvedValue({
    status: 200, json: async () => ({ version: pkg.version }),
  })
  await expect(shouldPublish(pkg, fetchRegistry)).resolves.toBe(false)
})

test.each([401, 403, 429, 500, 503])('fails on HTTP %i instead of attempting publication', async status => {
  const fetchRegistry = mocks.fn().mockResolvedValue({ status })
  await expect(shouldPublish(validateRelease(directory), fetchRegistry)).rejects.toThrow(`HTTP ${status}`)
})

test('fails on network errors instead of attempting publication', async () => {
  const fetchRegistry = mocks.fn().mockRejectedValue(new Error('Network unavailable'))
  await expect(shouldPublish(validateRelease(directory), fetchRegistry)).rejects.toThrow('Network unavailable')
})

test('rejects an unexpected registry response', async () => {
  const fetchRegistry = mocks.fn().mockResolvedValue({ status: 200, json: async () => ({ version: '0.0.0' }) })
  await expect(shouldPublish(validateRelease(directory), fetchRegistry)).rejects.toThrow('Unexpected npm registry version')
})

test('accepts Windows CRLF release files', () => {
  for (const file of ['package.json', 'package-lock.json', 'README.md', 'CHANGELOG.md']) {
    const target = path.join(directory, file)
    fs.writeFileSync(target, fs.readFileSync(target, 'utf8').replace(/\r?\n/g, '\r\n'))
  }
  expect(validateRelease(directory).version).toBe(require('../package.json').version)
})

test('still rejects a stale installation version with CRLF line endings', () => {
  const target = path.join(directory, 'README.md')
  fs.writeFileSync(target, fs.readFileSync(target, 'utf8')
    .replace(/npm install khmer-lunar-chhankitek@[^\r\n]+/, 'npm install khmer-lunar-chhankitek@0.0.0')
    .replace(/\r?\n/g, '\r\n'))
  expect(() => validateRelease(directory)).toThrow('installation version')
})
