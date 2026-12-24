# GitHub Actions and npm trusted publishing

## Continuous integration

`ci.yml` runs on pushes to `main`, pull requests, and manual runs. It installs
locked dependencies with `npm ci`, runs Jest and strict TypeScript checks on
Node 22 and 24 across Linux, Intel macOS (`macos-15-intel`), and Windows, and
tests the packed archive in an isolated consumer project. The explicit Intel
macOS label avoids the ARM64 runner pool that has reported capacity constraints.
Runner availability remains controlled by GitHub.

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

## Publish automatically on push

1. Set a new, unpublished version in `package.json` and `package-lock.json`,
   and update the README installation version and `CHANGELOG.md` heading.
   `npm version <version> --no-git-tag-version` updates both package files;
   update README and changelog to the same version before committing.
2. Commit and push the changes to `main`.

The push starts **Publish to npm** automatically. The workflow reads the version
from `package.json`; there is no separate version input. It validates the
lockfile, README release version and install command, and latest changelog
heading, then runs all tests and package consumer checks.

Before publication, it checks the exact version on the public npm registry.
An existing version is skipped successfully. Only a 404 response allows a new
publication; network errors, rate limits, and other registry errors fail the
workflow. README and changelog are included in the published package.

For example, release `1.0.3` must have:

- `package.json` version `1.0.3` and matching lockfile versions.
- README release version `1.0.3` and installation command ending in `@1.0.3`.
- Latest changelog heading `## 1.0.3` with the release notes.

For future releases, run `npm run check:release` locally before pushing. A push
that keeps an already published version runs checks but does not update npm;
use a new version to publish code or documentation changes.

Manual reruns remain available through **Actions → Publish to npm → Run
workflow**, selecting `main`, without a version input. The workflow only runs
the publish job for this repository's `main` branch. It does not create Git tags
or GitHub releases, or modify committed release files. An existing npm version
cannot be republished.

npm automatically generates provenance for trusted publishing from public
GitHub repositories to public npm packages. The workflow does not disable it.

See [npm's trusted publishing documentation](https://docs.npmjs.com/trusted-publishers/)
for account configuration and troubleshooting.
