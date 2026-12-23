#!/usr/bin/env bash
# Probe the signed-in user's read-only config without displaying the response.
set -euo pipefail
# shellcheck source=desktop/verify/lib.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
trap verify_exit EXIT
VERIFY_SERVER_URL=$(verify_origin --default -- "${VERIFY_SERVER_URL:-}") || die 'invalid VERIFY_SERVER_URL'
need_cmds curl jq node
need_env VERIFY_APPROVER_COOKIE
response=$(mktemp)
extra_cleanup() { rm -f "$response"; }

if ! approver GET /api/config >"$response" 2>/dev/null || [ "$WEB_STATUS" != 200 ]; then
  fail signin-config "HTTP ${WEB_STATUS:-err} request failed"
elif projects=$(jq -ers 'if length == 1 and (.[0] | type == "object" and (has("error") | not) and (.commit | type == "string") and (.projects | type == "boolean")) then (.[0].projects | tostring) else empty end' <"$response" 2>/dev/null) && [ -n "$projects" ]; then
  pass "signin-config (HTTP 200; projects=$projects)"
else
  fail signin-config 'HTTP 200 invalid config'
fi
finish
