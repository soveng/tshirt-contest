#!/usr/bin/env bash
# Fails when a line budget from AGENTS.md is exceeded.
set -euo pipefail
cd "$(dirname "$0")/.."

count() { if [ $# -eq 0 ]; then echo 0; else cat "$@" | wc -l; fi; }

mapfile -t code < <(git ls-files 'src/*.ts' 'src/*.tsx' 'scripts/*.ts' | grep -v '\.test\.tsx\?$')
mapfile -t tests < <(git ls-files 'src/*.test.ts' 'src/*.test.tsx' 'scripts/*.test.ts')
code_lines=$(count "${code[@]}")
test_lines=$(count "${tests[@]}")
status=0

if [ "$code_lines" -gt 3000 ]; then
  echo "budget: $code_lines hand-written code lines, limit 3000" >&2
  status=1
fi

if [ $((test_lines * 2)) -gt $((code_lines * 3)) ]; then
  echo "budget: $test_lines test lines, limit 1.5 x $code_lines code lines" >&2
  status=1
fi

for doc in *.md; do
  lines=$(wc -l < "$doc")
  if [ "$lines" -gt 150 ]; then
    echo "budget: $doc has $lines lines, limit 150" >&2
    status=1
  fi
done

echo "budgets: $code_lines code lines, $test_lines test lines"
exit "$status"
