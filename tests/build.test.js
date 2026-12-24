const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test, expect, beforeEach, afterEach } = require('@jest/globals')
const { artifacts, build } = require('../tools/build')
let directory
beforeEach(() => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), 'khmer-build-test-'))
  for (const file of ['index.js', 'index.d.ts'])
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(directory, file))
  build(false, directory)
})
afterEach(() => fs.rmSync(directory, { recursive: true, force: true }))
function makeCRLF(files) {
  for (const file of files) {
    const target = path.join(directory, file)
    fs.writeFileSync(target, fs.readFileSync(target, 'utf8').replace(/\r?\n/g, '\r\n'))
  }
}

test('validates a Windows CRLF checkout without rebuilding', () => {
  makeCRLF(['index.js', 'index.d.ts', ...Object.keys(artifacts(directory))])
  expect(() => build(true, directory)).not.toThrow()
})

test('generates identical LF distributions from LF and CRLF sources', () => {
  const expected = artifacts(directory)
  makeCRLF(['index.js', 'index.d.ts'])
  expect(artifacts(directory)).toEqual(expected)
  build(false, directory)
  for (const [file, contents] of Object.entries(expected)) {
    const actual = fs.readFileSync(path.join(directory, file), 'utf8')
    expect(actual).toBe(contents)
    expect(actual).not.toContain('\r')
  }
})

test.each(['index.mjs', 'index.browser.js', 'index.d.mts'])(
  'detects a real stale change in %s even with CRLF line endings', file => {
    makeCRLF(['index.js', 'index.d.ts', ...Object.keys(artifacts(directory))])
    fs.appendFileSync(path.join(directory, file), '// stale content\r\n')
    expect(() => build(true, directory)).toThrow(`${file} is stale`)
  },
)

test('detects source edits that have not been rebuilt', () => {
  fs.appendFileSync(path.join(directory, 'index.js'), '\n// source changed\n')
  expect(() => build(true, directory)).toThrow('index.mjs is stale')
})
