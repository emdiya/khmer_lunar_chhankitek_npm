const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

function validateRelease(root, repository = 'emdiya/khmer_lunar_chhankitek_npm') {
  const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n')
  const pkg = JSON.parse(read('package.json'))
  const lock = JSON.parse(read('package-lock.json'))
  const readme = read('README.md')
  const changelog = read('CHANGELOG.md')
  assert.equal(lock.version, pkg.version, 'Lockfile version must match package.json')
  assert.equal(lock.packages[''].version, pkg.version, 'Lockfile root version must match package.json')
  assert.equal(pkg.repository.url, `git+https://github.com/${repository}.git`, 'Repository URL mismatch')
  assert.equal(readme.match(/^Release version: \*\*([^*]+)\*\*/m)?.[1], pkg.version, 'README release version must match package.json')
  assert.ok(readme.includes(`npm install ${pkg.name}@${pkg.version}\n`), 'README installation version must match package.json')
  assert.equal(changelog.match(/^## (.+)$/m)?.[1], pkg.version, 'Latest changelog heading must match package.json')
  return pkg
}

async function shouldPublish(pkg, fetchRegistry = fetch) {
  const url = `https://registry.npmjs.org/${encodeURIComponent(pkg.name)}/${encodeURIComponent(pkg.version)}`
  const response = await fetchRegistry(url, { signal: AbortSignal.timeout(30000) })
  if (response.status === 404) return true
  if (response.status !== 200)
    throw new Error(`npm registry returned HTTP ${response.status}; refusing to guess publication status`)
  const published = await response.json()
  assert.equal(published.version, pkg.version, 'Unexpected npm registry version response')
  return false
}

module.exports = { validateRelease, shouldPublish }

if (require.main === module) {
  ;(async () => {
    const pkg = validateRelease(path.resolve(__dirname, '..'), process.env.GITHUB_REPOSITORY)
    console.log(`Release files agree on ${pkg.name}@${pkg.version}.`)
    if (process.argv.includes('--registry')) {
      const publish = await shouldPublish(pkg)
      if (process.env.GITHUB_OUTPUT)
        fs.appendFileSync(process.env.GITHUB_OUTPUT, `should_publish=${publish}\n`)
      const message = publish
        ? `Publishing ${pkg.name}@${pkg.version} after successful checks.`
        : `${pkg.name}@${pkg.version} is already published; skipping npm publish.`
      console.log(message)
      if (process.env.GITHUB_STEP_SUMMARY)
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, message + '\n')
    }
  })().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
