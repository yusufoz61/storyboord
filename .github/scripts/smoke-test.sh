#!/usr/bin/env bash
# Smoke test after a deploy.
# Checks that /api/health returns status UP *and* the version we just deployed.
# Checking the version matters: right after the deploy hook, the OLD version
# is often still running and would also answer "UP".
#
# Usage: smoke-test.sh <base-url> <expected-version>
set -euo pipefail

URL="${1%/}/api/health"
EXPECTED="$2"
ATTEMPTS="${ATTEMPTS:-30}"   # 30 x 10 s = max 5 minutes (deploy + cold start)
WAIT="${WAIT:-10}"

for i in $(seq 1 "$ATTEMPTS"); do
  body=$(curl -fsS --max-time 10 "$URL" 2>/dev/null || true)
  status=$(jq -r '.status // empty' <<<"$body" 2>/dev/null || true)
  version=$(jq -r '.version // empty' <<<"$body" 2>/dev/null || true)
  echo "Attempt $i/$ATTEMPTS: status=${status:-none} version=${version:-none}"

  if [[ "$status" == "UP" && "$version" == "$EXPECTED" ]]; then
    echo "Smoke test passed: $URL is UP with version $EXPECTED"
    exit 0
  fi
  sleep "$WAIT"
done

echo "Smoke test FAILED: $URL did not return UP with version $EXPECTED"
exit 1