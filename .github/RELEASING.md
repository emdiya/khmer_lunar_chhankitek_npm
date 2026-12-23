# GitHub Actions and npm trusted publishing

## Continuous integration

`ci.yml` runs on pushes to `main`, pull requests, and manual runs. It installs
locked dependencies with `npm ci`, runs Jest and strict TypeScript checks on
Node 22 and 24, and tests the packed archive in an isolated consumer project.

The archive checks cover CommonJS imports, ESM imports, and TypeScript types.
You can run them locally with `npm run test:package`.

## One-time npm configuration

After committing and pushing these workflow files to `main`, open the package's
[npm settings](https://www.npmjs.com/package/khmer-lunar-chhankitek/access)
and add a GitHub Actions trusted publisher with these exact values:

| Field | Value |
| --- | --- |
| Organization or user | `emdiya` |
| Repository | `khmer_lunar_chhankitek_npm` |
| Workflow filename | `publish.yml` |
| Environment name | Leave empty |
| Allowed actions | Enable direct publishing with `npm publish` |

No `NPM_TOKEN` or `NODE_AUTH_TOKEN` secret is needed. This workflow uses a
GitHub-hosted runner, Node 24, npm 11, and the `id-token: write` permission.
Dependency caching is disabled for release builds.

If the npm package does not exist yet, its first publication and ownership must
be established before a package trusted publisher can be configured.

The npm documentation says new trusted-publisher configurations expire if they
do not complete a first successful publication within two days. Configure the
publisher when you are ready to publish; recreate it if it has expired.

## Publish a version without a Git tag

1. Set a new, unpublished version in `package.json` and `package-lock.json`,
   and update the README installation version and `CHANGELOG.md` heading.
   `npm version <version> --no-git-tag-version` updates both package files.
2. Commit and push the changes to `main`.
3. Open GitHub Actions → **Publish to npm** → **Run workflow**.
4. Select `main` and enter the exact version from `package.json`.

The workflow checks the version, repository URL, and changelog heading, installs
locked dependencies, runs the tests and archive checks, and publishes with OIDC.
It only runs the publish job for this repository's `main` branch. It does not
create Git tags or GitHub releases. An existing npm version cannot be republished.

npm automatically generates provenance for trusted publishing from public
GitHub repositories to public npm packages. The workflow does not disable it.

See [npm's trusted publishing documentation](https://docs.npmjs.com/trusted-publishers/)
for account configuration and troubleshooting.
