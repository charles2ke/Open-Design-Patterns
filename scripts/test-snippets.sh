#!/usr/bin/env bash
# Compiles every published code sample, then runs the tests for the snippets that have them.
# Needs Node.js 22.18+, Go 1.23+, Python 3, the .NET SDK, JDK 17+ and Rust, plus `npm ci` in web/.
# CI runs this in the "Code Example Tests" job.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "== Every published sample compiles"
npx --yes tsx scripts/verify-examples.ts
npx --yes tsx scripts/generate-readme.ts --check

npx --yes tsx scripts/extract-snippets.ts

echo "== Go"
(cd snippet-tests/go && go test ./...)

echo "== Python"
python3 -m unittest discover --start-directory snippet-tests/python --verbose

echo "== C#"
dotnet run --project snippet-tests/csharp
