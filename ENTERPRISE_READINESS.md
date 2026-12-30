# Production and enterprise readiness

This repository is a public static learning site and a set of illustrative
pattern-catalog libraries. It does not host an application backend.

| Checklist item | Status and scope |
| --- | --- |
| Dependencies and known vulnerabilities | npm dependencies are pinned and locked; Python build/test dependencies and Maven dependencies are version-pinned; Rust has a committed lockfile. Versions are kept compatible with the supported runtimes/tooling: Node types match Node 22, and TypeScript stays at 6 until the npm declaration bundler supports 7. Go, NuGet and Rust currently have no external dependencies. `npm audit` is part of PR CI and Dependabot checks all package managers weekly. |
| CI, builds, lint and tests | `All Tests` and `Web CI` run for pull requests. Web lint/build/unit coverage/E2E, language package tests/builds, and snippet checks are included. Web coverage thresholds are 100% for statements, branches, functions and lines. |
| Secret management | The site requires no application secrets. GitHub Actions use the built-in token with per-job permissions; never put secrets in `VITE_*` variables because they are public in the built assets. The Security Scanning workflow runs Gitleaks over the event's commit range for PRs and pushes, and over full Git history for scheduled or manually dispatched runs. A successful scheduled or manually dispatched Secret scan job is required to confirm repository history. |
| Dependency and code scanning | Dependabot updates dependencies and actions weekly; npm audits fail CI on high or critical findings. This PR does not add or enable CodeQL: it must be enabled separately in repository settings, and it is not guaranteed in forks or newly configured repositories. |
| Authentication, authorization and server-side input validation | Not applicable: this site has no user accounts, privileged operations, API server or database. User input is limited to browser-side search and filters. |
| Observability and error tracking | Not applicable to the application runtime: GitHub Pages serves static assets and there is no application process to log, instrument or health-check. CI captures build/test results; deployment verifies the live page and its commit metadata. |
| Configuration and environments | There is no runtime environment configuration or separate staging backend. `VITE_BASE_PATH` is a public build-time asset path for GitHub Pages, not a secret. The production deployment is the static site built from `main`. |
| Documentation and security policy | Root and web READMEs cover setup, architecture and deployment; this repository has `CONTRIBUTING.md`, `LICENSE` and `SECURITY.md`. |
| Versioning, changelog and reproducible builds | GitHub Releases use version tags and changes are recorded in `CHANGELOG.md`. CI uses npm and Rust lockfiles, exact Python/Maven direct dependency pins, and pinned workflow actions. Package registry publishing is not automated; CI builds artifacts for maintainers to publish manually if needed. |
| Timeouts, retries and graceful shutdown | Not applicable to a static site and data-only libraries; they have no long-running service to time out or shut down. The Pages deploy workflow retries availability and commit-verification checks. |
| Load testing | Not applicable: the repository runs no API or server workload. Static asset load testing is not part of this project. |

The Gitleaks job scans the complete Git history on scheduled or manually
dispatched Security Scanning runs. PR and push scans cover only the event's
commit range, even with a full-history checkout. This shallow local checkout
cannot independently certify past commits; confirm a successful Secret scan job
from a scheduled or manually dispatched run before treating historical scanning
as complete.
