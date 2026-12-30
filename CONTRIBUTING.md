# Contributing

This repository contains a static React site, example code, and small catalog
libraries in several languages. The [web README](web/README.md) describes the
architecture and deployment.

## Development and checks

For the site:

```bash
cd web
npm ci
npm run dev
npm run lint
npm run build
npm run test:coverage
npm run test:e2e
```

For package changes, run the matching checks from the package directory:

| Package | Checks |
| --- | --- |
| npm | `npm ci && npm audit --audit-level=high && npm run build && npm test` |
| Go | `go test ./...` |
| Java | `mvn test` |
| NuGet | `dotnet build && dotnet test` |
| Python | `python -m pip install -e ".[dev]" && python -m pytest && python -m build` |
| Rust | `cargo test && cargo package` |

Run `bash scripts/test-snippets.sh` from the repository root when changing
shared code examples. The script requires Node.js, Go, Python 3 and the .NET
SDK.

When changing pattern examples, regenerate the root README with
`cd web && npm ci && npm run generate:readme`. Keep the package lockfiles and
`packages/rust/Cargo.lock` committed; Dependabot checks the supported package
managers and GitHub Actions weekly.

## Pull requests and security

Pull requests run the build, lint, test, dependency-audit and secret-scan
workflows. CodeQL is not part of this repository's checked-in workflow configuration;
maintainers must enable it separately in repository settings. The web tests also
publish a Playwright report artifact with screenshots. Do not put credentials
in source code or in `VITE_*` variables: those values are bundled into publicly
downloadable client assets. If a workflow ever needs a credential, use a
narrowly scoped GitHub Actions secret or token permission.

## Releases

Add user-visible changes under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
Before a website release, run the pull-request checks, merge to `main`, and
verify the GitHub Pages deployment reports the expected commit in
`build-info.json`. GitHub Releases currently use `vMAJOR.MINOR` tags. Bump the
version in each package manifest when preparing a package release; CI builds
the package artifacts, but this repository does not automatically publish
them to package registries.
