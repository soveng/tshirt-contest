#!/usr/bin/env bash
# Keeps contest names in src/contests/ and colors in src/index.css. Scans src/ only.
set -euo pipefail
cd "$(dirname "$0")/.."
status=0

if git grep -niE 'sec-[0-9]+' -- src ':!src/contests/' ':!*.test.*'; then
  echo "guard: contest names belong in src/contests/" >&2
  status=1
fi

if git grep -nE '#[0-9a-fA-F]{3,8}\b' -- src ':!src/index.css' ':!*.test.*'; then
  echo "guard: colors belong in the @theme block of src/index.css" >&2
  status=1
fi

exit "$status"
