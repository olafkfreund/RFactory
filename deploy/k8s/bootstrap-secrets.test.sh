#!/usr/bin/env bash
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
mkdir -p "$root/bin"
cat >"$root/bin/kubectl" <<'SH'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >>"$FAKE_LOG"
case " $* " in
  *' get deploy rfactory '*)
    [[ ${FAKE_NO_DEPLOY:-0} != 1 ]] || exit 1
    case " $* " in
      *RFACTORY_WRITES*) printf '%s' "${FAKE_WRITES:-on}" ;;
      *RFACTORY_INVESTIGATIONS*) printf '%s' "${FAKE_INVESTIGATIONS:-}" ;;
      *RFACTORY_ELEVATED_BUILDS*) [[ ${FAKE_FAIL_ELEVATED_READ:-0} != 1 ]] || exit 1; printf '%s' "${FAKE_ELEVATED_BUILDS:-}" ;;
      *RFACTORY_NOTES*) printf '%s' "${FAKE_NOTES:-}" ;;
      *RFACTORY_AGREED_ITEMS*) [[ ${FAKE_FAIL_AGREED_READ:-0} != 1 ]] || exit 1; printf '%s' "${FAKE_AGREED_ITEMS:-}" ;;
      *RFACTORY_AGENTS*) printf '%s' "${FAKE_AGENTS:-}" ;;
      *) printf '%s' "${FAKE_SHARES:-on}" ;;
    esac ;;
  *' get secret '*'jsonpath='*) echo 2026-01-02 ;;
  *' get secret '*) if [[ ${FAKE_EXISTING:-0} == 1 ]]; then echo secret/existing; fi ;;
  *' create secret generic '*)
    for arg in "$@"; do
      case $arg in
        --from-file=allowed-emails=*|--from-file=approvers=*|--from-file=admins=*)
          file=${arg#--from-file=}
          file=${file#*=}
          [[ $(stat -c %a "$file") == 600 ]]
          [[ $(tail -c1 "$file" | od -An -c | tr -d ' ') != '\n' ]]
          ;;
        --from-file=atlassian-*=*|--from-file=github-read=*)
          key=${arg#--from-file=}
          [[ $(stat -c %a "${key#*=}") == 600 ]]
          cat "${key#*=}" >"$FAKE_BYTES/${key%%=*}"
          ;;
      esac
    done
    # rotate every source file once the first Secret is being written
    if [[ ${FAKE_ROTATE:-0} == 1 ]]; then
      for f in "$RFACTORY_CONFIG"/atlassian-keys/* "$RFACTORY_CONFIG"/github-read; do
        [[ ! -e $f ]] || printf 'rotated-after-validation' >"$f"
      done
    fi
    printf 'kind: Secret\n' ;;
  *' annotate --local -f - '*) cat; printf 'annotated: %s\n' "${@: -3:1}" >>"$FAKE_LOG" ;;
  *' replace -f - '*|*' create -f - '*) cat >>"$FAKE_LOG"; [[ ${FAKE_FAIL:-0} != 1 ]] ;;
esac
SH
chmod 755 "$root/bin/kubectl"
export PATH="$root/bin:$PATH" FAKE_LOG="$root/kubectl.log" FAKE_BYTES="$root/bytes"

fixture() {
  export RFACTORY_CONFIG="$root/config"
  rm -rf "$RFACTORY_CONFIG"
  mkdir -p "$RFACTORY_CONFIG/desktop-runner"
  printf '{"writes_enabled":true,"shares_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
  printf 'read-key' >"$RFACTORY_CONFIG/cfactory-read-key"
  printf 'write-key' >"$RFACTORY_CONFIG/cfactory-write-key"
  printf '0123456789abcdef0123456789abcdef' >"$RFACTORY_CONFIG/stt-path"
  printf 'keycloak-value' >"$RFACTORY_CONFIG/keycloak-client-secret"
  printf '0123456789abcdef' >"$RFACTORY_CONFIG/oauth2-cookie-secret"
  printf 'ALLOWED=owner@example.test,admin@example.test\nAPPROVERS=owner@example.test\nADMINS=admin@example.test\n' >"$RFACTORY_CONFIG/roles.env"
  for f in client.crt client.key ca.crt; do printf 'certificate-value' >"$RFACTORY_CONFIG/desktop-runner/$f"; done
  find "$RFACTORY_CONFIG" -type f -exec chmod 600 {} +
  : >"$FAKE_LOG"
}
run() {
  local result=0
  bash "$here/bootstrap-secrets.sh" "$@" >"$root/output" 2>&1 || result=$?
  if grep -Eqi 'keycloak-value|certificate-value|0123456789abcdef|owner@example.test|admin@example.test|rfk_[A-Za-z0-9]{32,}|synthetic|reader@|writer[0-9]*@' "$root/output"; then
    echo 'secret value appeared in output' >&2
    exit 1
  fi
  return "$result"
}
refused() {
  if run "${@}"; then echo "expected refusal: $*" >&2; exit 1; fi
  if grep -v ' get ' "$FAKE_LOG" | grep -q .; then echo "kubectl wrote after refusal: $*" >&2; exit 1; fi
}

fixture; rm "$RFACTORY_CONFIG/cfactory-read-key"; refused
fixture; chmod 644 "$RFACTORY_CONFIG/desktop-runner/client.key"; refused
fixture; printf '\n' >>"$RFACTORY_CONFIG/keycloak-client-secret"; refused
fixture; : >"$RFACTORY_CONFIG/keycloak-client-secret"; refused
fixture; printf '\n' >>"$RFACTORY_CONFIG/oauth2-cookie-secret"; refused
fixture; printf 'short' >"$RFACTORY_CONFIG/oauth2-cookie-secret"; refused
fixture; printf 'not-a-hex-path' >"$RFACTORY_CONFIG/stt-path"; refused
fixture; printf '0123456789abcdef0123456789abcdef\n' >"$RFACTORY_CONFIG/stt-path"; refused
fixture; printf 'ALLOWED=owner@example.test\nAPPROVERS=other@example.test\nADMINS=\n' >"$RFACTORY_CONFIG/roles.env"; refused
fixture; printf 'ALLOWED=not-an-email\nAPPROVERS=\nADMINS=\n' >"$RFACTORY_CONFIG/roles.env"; refused
fixture; printf 'ALLOWED=owner@example.test\nAPPROVERS=owner@example.test\n' >"$RFACTORY_CONFIG/roles.env"; refused
fixture; printf '{broken' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
fixture; printf '{"writes_enabled":false,"shares_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
fixture; FAKE_SHARES=off refused
fixture; FAKE_INVESTIGATIONS=on refused
fixture; FAKE_INVESTIGATIONS=maybe refused
fixture; printf '{"writes_enabled":true,"shares_enabled":true,"investigations_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
fixture; FAKE_ELEVATED_BUILDS=on refused
fixture; FAKE_ELEVATED_BUILDS=maybe refused
fixture; printf '{"writes_enabled":true,"shares_enabled":true,"elevated_builds_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
fixture; FAKE_NOTES=on refused
fixture; FAKE_NOTES=maybe refused
fixture; printf '{"writes_enabled":true,"shares_enabled":true,"notes_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
# #131: RFACTORY_AGREED_ITEMS must agree with agreed_items_enabled
fixture; FAKE_AGREED_ITEMS=on refused
fixture; FAKE_AGREED_ITEMS=maybe refused
fixture; printf '{"writes_enabled":true,"shares_enabled":true,"agreed_items_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"; refused
FAKE_AGREED_ITEMS=off refused
fixture; printf '{"writes_enabled":true,"shares_enabled":true,"agreed_items_enabled":false}' >"$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGREED_ITEMS=on refused
fixture; FAKE_FAIL_AGREED_READ=1 refused --dry-run
fixture
printf '{"writes_enabled":false,"shares_enabled":true,"elevated_builds_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_WRITES=off FAKE_ELEVATED_BUILDS=on refused --dry-run
FAKE_WRITES=off FAKE_ELEVATED_BUILDS=on refused
fixture; FAKE_FAIL_ELEVATED_READ=1 refused --dry-run
fixture; FAKE_NO_DEPLOY=1 refused
fixture; refused --writes off

fixture
run --dry-run
if grep -v ' get ' "$FAKE_LOG" | grep -q .; then exit 1; fi
[[ $(wc -l <"$root/output") == 5 ]]
grep -q '^rfactory-config: scope.json allowed-emails approvers admins$' "$root/output"

fixture
printf '{"writes_enabled":false,"shares_enabled":false}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_WRITES=off FAKE_SHARES=off run --dry-run

fixture
printf '{"writes_enabled":true,"shares_enabled":true,"investigations_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_INVESTIGATIONS=on run --dry-run

fixture
FAKE_INVESTIGATIONS=off run --dry-run
printf '{"writes_enabled":true,"shares_enabled":true,"elevated_builds_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_ELEVATED_BUILDS=on run --dry-run

fixture
printf '{"writes_enabled":true,"shares_enabled":true,"notes_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_NOTES=on run --dry-run

fixture
printf '{"writes_enabled":true,"shares_enabled":true,"agreed_items_enabled":false}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGREED_ITEMS=off run --dry-run
printf '{"writes_enabled":true,"shares_enabled":true,"agreed_items_enabled":true}' >"$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGREED_ITEMS=on run --dry-run

fixture
run --no-restart
[[ $(grep -c ' create secret generic ' "$FAKE_LOG") == 5 ]]
[[ $(grep -c ' create -f -' "$FAKE_LOG") == 5 ]]
# a new Secret gets today's date, in the same request as its data
[[ $(grep -c "^annotated: rotation.factory.dev/rotated-at=$(date -u +%Y-%m-%d)$" "$FAKE_LOG") == 5 ]]
if grep -q ' replace\| rollout restart\| apply \|annotate --overwrite secret' "$FAKE_LOG"; then exit 1; fi
grep -q -- '--from-file=allowed-emails=' "$FAKE_LOG"
grep -q -- '--from-file=scope.json=' "$FAKE_LOG"
grep -q -- '--context k3d-factory -n factory' "$FAKE_LOG"

fixture
FAKE_EXISTING=1 run
[[ $(grep -c ' replace -f -' "$FAKE_LOG") == 5 ]]
# never a delete-and-recreate, never apply
if grep -q ' replace --force\| create -f -\| apply ' "$FAKE_LOG"; then exit 1; fi
# a rerun keeps each Secret's existing rotation date, carried in the same replace
[[ $(grep -c '^annotated: rotation.factory.dev/rotated-at=2026-01-02$' "$FAKE_LOG") == 5 ]]
grep -q ' rollout restart deploy/rfactory' "$FAKE_LOG"

fixture
if FAKE_FAIL=1 run --no-restart; then echo 'expected a failed write to fail' >&2; exit 1; fi
grep -q '^writing rfactory-config failed$' "$root/output"

fixture
FAKE_EXISTING=1 run --rotated --no-restart
[[ $(grep -c "^annotated: rotation.factory.dev/rotated-at=$(date -u +%Y-%m-%d)$" "$FAKE_LOG") == 5 ]]
if grep -q ' rollout restart\| apply ' "$FAKE_LOG"; then exit 1; fi

agent_fixture() {
  fixture
  mkdir -p "$RFACTORY_CONFIG/agent-keys"
  printf 'rfk_%s' "$(printf 'a%.0s' {1..32})" >"$RFACTORY_CONFIG/agent-keys/claude-code"
  chmod 600 "$RFACTORY_CONFIG/agent-keys/claude-code"
  printf '{"writes_enabled":true,"shares_enabled":true,"source":{"kind":"cfactory"},"projects":{"allow":[{"id":"repo:2"}]},"agents":[{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/agent-claude-code","projects":["repo:2"]}]}' >"$RFACTORY_CONFIG/scope.cluster.json"
  chmod 600 "$RFACTORY_CONFIG/scope.cluster.json"
}

agent_fixture
FAKE_AGENTS=on run --dry-run
grep -q '^rfactory-keys: cfactory-read-key cfactory-write-key agent-claude-code$' "$root/output"

agent_fixture
sed -i 's/"scope":"read"/"scope":"write"/' "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGENTS=on run --no-restart
grep -q -- "--from-file=agent-claude-code=$RFACTORY_CONFIG/agent-keys/claude-code" "$FAKE_LOG"

agent_fixture; FAKE_AGENTS=off refused
fixture; FAKE_AGENTS=on refused
agent_fixture; chmod 644 "$RFACTORY_CONFIG/agent-keys/claude-code"; FAKE_AGENTS=on refused
agent_fixture; printf 'wrong-key' >"$RFACTORY_CONFIG/agent-keys/claude-code"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/"scope":"read"/"scope":"admin"/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/"projects":\["repo:2"\]/"projects":[]/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/"projects":\["repo:2"\]/"projects":["repo:2","repo:2"]/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/"projects":\["repo:2"\]/"projects":["repo:3"]/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/,"projects":{"allow":\[{"id":"repo:2"}\]}//' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture; sed -i 's/"kind":"cfactory"/"kind":"github"/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=on refused
agent_fixture
cp "$RFACTORY_CONFIG/agent-keys/claude-code" "$RFACTORY_CONFIG/agent-keys/beta"
python3 - "$RFACTORY_CONFIG/scope.cluster.json" <<'PY'
import json
import pathlib
import sys
file = pathlib.Path(sys.argv[1])
scope = json.loads(file.read_text())
scope['agents'].append({'name': 'beta', 'scope': 'read', 'key_file': '/run/rfactory/keys/agent-beta', 'projects': ['repo:2']})
file.write_text(json.dumps(scope))
PY
FAKE_AGENTS=on refused
fixture; sed -i 's/}$/,"agents":null}/' "$RFACTORY_CONFIG/scope.cluster.json"; FAKE_AGENTS=off refused
agent_fixture
printf '{"writes_enabled":true,"shares_enabled":true,"agents":[{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/other","projects":["repo:2"]}]}' >"$RFACTORY_CONFIG/scope.cluster.json"
chmod 600 "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGENTS=on refused
agent_fixture
printf '{"writes_enabled":true,"shares_enabled":true,"agents":[{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/agent-claude-code","projects":["repo:2"]},{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/agent-claude-code","projects":["repo:2"]}]}' >"$RFACTORY_CONFIG/scope.cluster.json"
chmod 600 "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGENTS=on refused

# the optional meetings opt-in: a boolean only
for value in true false; do
  agent_fixture; sed -i "s/\"scope\":\"read\"/\"scope\":\"read\",\"meetings\":$value/" "$RFACTORY_CONFIG/scope.cluster.json"
  FAKE_AGENTS=on run --dry-run
done
for value in '"yes"' 1 null 'true,"extra":1'; do
  agent_fixture; sed -i "s/\"scope\":\"read\"/\"scope\":\"read\",\"meetings\":$value/" "$RFACTORY_CONFIG/scope.cluster.json"
  FAKE_AGENTS=on refused
done
# #59: Atlassian bindings
R='"jira_read":{"cloud_id":"c1","email":"reader@example.test","token_file":"/run/rfactory/keys/atlassian-reader"}'
W='"jira_write":{"project":"KAN","token_file":"/run/rfactory/keys/atlassian-writer"}'
W2='"jira_write":{"project":"OTH","token_file":"/run/rfactory/keys/atlassian-writer2"}'
C='"confluence_notes":{"token_file":"/run/rfactory/keys/atlassian-notes"}'
key_file() { printf "$2" >"$RFACTORY_CONFIG/atlassian-keys/$1"; chmod 600 "$RFACTORY_CONFIG/atlassian-keys/$1"; }
# atl_fixture on|off <project bindings>...: one allowed project per argument
atl_fixture() {
  local agents=$1 allow='' extra='' n=2 bindings
  shift
  if [[ $agents == on ]]; then
    agent_fixture
    extra=',"source":{"kind":"cfactory"},"agents":[{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/agent-claude-code","projects":["repo:2"]}]'
  else
    fixture
  fi
  for bindings; do allow+="${allow:+,}{\"id\":\"repo:$n\",$bindings}"; n=$((n + 1)); done
  printf '{"writes_enabled":true,"shares_enabled":true,"projects":{"allow":[%s]}%s}' "$allow" "$extra" >"$RFACTORY_CONFIG/scope.cluster.json"
  chmod 600 "$RFACTORY_CONFIG/scope.cluster.json"
  mkdir -p "$RFACTORY_CONFIG/atlassian-keys"
  rm -rf "$FAKE_BYTES"; mkdir -p "$FAKE_BYTES"
  key_file reader 'synthetic-read-token\n'
  key_file writer 'writer@example.test:synthetic-write-token\n'
  key_file writer2 'writer2@example.test:synthetic-other-token'
  key_file notes 'synthetic-notes-token\n'
  key_file unused 'synthetic-unused-token'
}
# published <agents> "<names>" <project bindings>...: exact dry-run line, --from-file arguments and bytes
published() {
  local agents=$1 names=$2 name line='cfactory-read-key cfactory-write-key'
  shift 2
  [[ $agents == off ]] || line+=' agent-claude-code'
  for name in $names; do line+=" atlassian-$name"; done
  atl_fixture "$agents" "$@"
  cp -r "$RFACTORY_CONFIG/atlassian-keys" "$FAKE_BYTES.want"
  FAKE_AGENTS=$agents run --dry-run
  grep -qx "rfactory-keys: $line" "$root/output"
  FAKE_AGENTS=$agents FAKE_ROTATE=1 run --no-restart
  [[ $(grep -o -- '--from-file=atlassian-[^=]*=' "$FAKE_LOG" | sed 's/.*=atlassian-//; s/=$//' | tr '\n' ' ') == "${names:+$names }" ]]
  [[ $(ls "$FAKE_BYTES" | wc -l) == $(wc -w <<<"$names") ]]
  for name in $names; do
    grep -q -- "--from-file=atlassian-$name=[^ ]*/atlassian.d/$name\( \|$\)" "$FAKE_LOG"
    cmp "$FAKE_BYTES/atlassian-$name" "$FAKE_BYTES.want/$name"
  done
  rm -rf "$FAKE_BYTES.want"
}
for a in on off; do
  published $a 'reader' "$R"
  published $a 'reader writer' "$R,$W"
  published $a 'notes' "$C"
  published $a 'notes reader writer' "$R,$W,$C"
done
# project settings without key files are accepted with agents on; one whose keys are not published here is refused
published on '' '"build_agents":["claude","codex"],"hearing_capture":true'
atl_fixture on '"github_read":{}'; FAKE_AGENTS=on refused
# a reader and a writer shared by two repositories of one Jira project are published once
published off 'reader writer' "$R,$W" "$R,$W"
# one value under two names inside one group
atl_fixture off "$R" "${R/atlassian-reader/atlassian-writer2}"
key_file writer2 'synthetic-read-token'
run --dry-run

# refused <project bindings>..., after changing the fixture with $break
bad() {
  local agents=off
  atl_fixture "$agents" "$@"
  eval "$break"
  FAKE_AGENTS=$agents refused
  grep -q '^invalid Atlassian binding or credential: ' "$root/output"
}
for path in /run/rfactory/keys/other /etc/atlassian-reader /run/rfactory/keys/atlassian-../roles.env /run/rfactory/keys/atlassian-UP "/run/rfactory/keys/atlassian-$(printf 'a%.0s' {1..33})"; do
  break=: bad "${R/\/run\/rfactory\/keys\/atlassian-reader/$path}"
done
break='rm "$RFACTORY_CONFIG/atlassian-keys/reader"' bad "$R"
break='chmod 644 "$RFACTORY_CONFIG/atlassian-keys/reader"' bad "$R"
break='mv "$RFACTORY_CONFIG/atlassian-keys/reader" "$RFACTORY_CONFIG/real"; ln -s ../real "$RFACTORY_CONFIG/atlassian-keys/reader"' bad "$R"
break='rm "$RFACTORY_CONFIG/atlassian-keys/reader"; mkfifo -m 600 "$RFACTORY_CONFIG/atlassian-keys/reader"' bad "$R"
for value in 'short' 'synthetic read token' '' '\xff\xfesynthetic'; do
  break="key_file reader '$value'" bad "$R"
done
for value in 'synthetic-write-token' 'writer@example.test:short' 'writer:synthetic-write-token' 'writer@example.test:synthetic-write-token\n\n' 'writer@example.test:synthetic-write-token\nwriter@example.test:synthetic-write-token' ' writer@example.test:synthetic-write-token'; do
  break="key_file writer '$value'" bad "$R,$W"
done
for value in 'short' 'synthetic:notes-token' 'synthetic notes token' 'synthetic-notes-token\n\n' 'synthetic-n\xc3\xb6tes-token'; do
  break="key_file notes '$value'" bad "$C"
done
# reuse
break="key_file writer 'writer@example.test:synthetic-read-token'" bad "$R,$W"
break="key_file notes 'synthetic-read-token'" bad "$R,$C"
break="key_file notes 'synthetic-write-token'" bad "$R,$W,$C"
# a read or confluence token equal to a whole write pair
break="key_file reader 'writer@example.test:synthetic-write-token'" bad "$R,$W"
break="key_file writer 'Reader@Example.Test:synthetic-write-token'" bad "$R,$W"
break="key_file writer2 'writer2@example.test:synthetic-write-token'" bad "$R,$W" "$R,$W2"
break="key_file writer2 'WRITER@example.test:synthetic-other-token'" bad "$R,$W" "$R,$W2"
break=: bad "$R,${C/atlassian-notes/atlassian-reader}"
break=: bad "$R,${W/atlassian-writer/atlassian-reader}"
break=: bad "$R,$W" "$R,${W2/atlassian-writer2/atlassian-writer}"
# every declared binding needs its file
break='rm "$RFACTORY_CONFIG/atlassian-keys/writer2"' bad "$R,$W" "$R,$W2"
for key in cfactory-read-key cfactory-write-key; do
  break="printf 'synthetic-read-token' >\"\$RFACTORY_CONFIG/$key\"" bad "$R"
done
# the app's trim() drops a byte-order mark, which would hide reuse from these comparisons
break="key_file reader '\xef\xbb\xbfsynthetic-read-token'" bad "$R"
break="key_file writer '\xef\xbb\xbfwriter@example.test:synthetic-write-token'" bad "$R,$W"
break="printf '\xef\xbb\xbfsynthetic-read-token' >\"\$RFACTORY_CONFIG/cfactory-read-key\"" bad "$R"
atl_fixture on "$R"
key_file reader "$(<"$RFACTORY_CONFIG/agent-keys/claude-code")"
FAKE_AGENTS=on refused
grep -q '^invalid Atlassian binding or credential: ' "$root/output"
# malformed shapes
for projects in '[]' '"repo:2"' 'null' '{"allow":{}}' '{"allow":["repo:2"]}' '{"allow":[{"id":"repo:2","jira_read":null}]}' '{"allow":[{"id":"repo:2","jira_read":{"token_file":7}}]}' "{\"allow\":[{\"id\":\"repo:2\",$W}]}"; do
  atl_fixture off "$R"
  printf '{"writes_enabled":true,"shares_enabled":true,"projects":%s}' "$projects" >"$RFACTORY_CONFIG/scope.cluster.json"
  refused
  grep -q '^invalid Atlassian binding or credential: ' "$root/output"
done
# agents on still refuses any other project key
atl_fixture on "$R,\"other\":1"
FAKE_AGENTS=on refused

# #219: the GitHub read token, usually a link to an agenix secret
GH='"github_read":{"owner":"o","repo":"r","token_file":"/run/rfactory/keys/github-read"}'
# gh_fixture [source members] [other scope members] [project members]
gh_fixture() {
  atl_fixture off "${3:-$R}"
  printf '{"writes_enabled":true,"shares_enabled":true,"notes_enabled":true,"lookups_enabled":true%s,"source":{"kind":"cfactory",%s},"projects":{"allow":[{"id":"repo:2",%s}]}}' \
    "${2:-}" "${1:-$GH}" "${3:-$R}" >"$RFACTORY_CONFIG/scope.cluster.json"
  gh_token 'synthetic-github-token\n'
}
gh_token() { rm -f "$RFACTORY_CONFIG/github-read"; printf "$1" >"$root/agenix"; chmod 600 "$root/agenix"; ln -s "$root/agenix" "$RFACTORY_CONFIG/github-read"; }
gh_refused() { FAKE_NOTES=on refused; grep -qx 'invalid GitHub read binding or token' "$root/output"; }
gh_fixture '' ',"close_pr_evidence_enabled":true'
FAKE_NOTES=on run --dry-run
grep -qx 'rfactory-keys: cfactory-read-key cfactory-write-key atlassian-reader github-read' "$root/output"
FAKE_NOTES=on FAKE_ROTATE=1 run --no-restart
[[ $(<"$root/agenix") == rotated-after-validation ]]
cmp "$FAKE_BYTES/github-read" <(printf 'synthetic-github-token\n')
if grep -q synthetic-github-token "$FAKE_LOG"; then echo 'GitHub token appeared in arguments' >&2; exit 1; fi
gh_fixture '"key_file":"x"'; FAKE_NOTES=on run --dry-run # not named in the scope: not published
if grep -q github-read "$root/output"; then echo 'an unnamed GitHub token was published' >&2; exit 1; fi
gh_fixture; chmod 644 "$root/agenix"; gh_refused
gh_fixture; rm "$root/agenix"; gh_refused
for value in '' 'short' 'synthetic with space' 'synthetic:github-token' 'synthetic-read-token' 'synthetic-read-token\n' '\xef\xbb\xbfsynthetic-github-token'; do
  gh_fixture; gh_token "$value"; gh_refused
done
for key in cfactory-read-key cfactory-write-key; do
  gh_fixture; printf 'synthetic-github-token' >"$RFACTORY_CONFIG/$key"; gh_refused
done
gh_fixture '' '' "$R,$W"; gh_token 'synthetic-write-token'; gh_refused
gh_fixture '' '' "$C"; gh_token 'synthetic-notes-token'; gh_refused
for bad in "${GH/github-read\"/other\"}" "${GH/\"o\"/\"..\"}" "${GH/\"r\"/7}" '"github_read":null' '"github_read":{}'; do
  [[ $bad != "$GH" ]]
  gh_fixture "$bad"; gh_refused
done
gh_fixture '' '' "$GH"; gh_refused
gh_fixture '' ',"close_pr_evidence_enabled":"true"'; gh_refused
gh_fixture '"key_file":"x"' ',"close_pr_evidence_enabled":true'; gh_refused
gh_fixture; sed -i 's/"lookups_enabled":true/"lookups_enabled":false/' "$RFACTORY_CONFIG/scope.cluster.json"; gh_refused
gh_fixture '' ',"close_pr_evidence_enabled":true'; sed -i 's/"notes_enabled":true/"notes_enabled":false/' "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_NOTES=off refused; grep -qx 'invalid GitHub read binding or token' "$root/output"
gh_fixture '' ',"close_pr_evidence_enabled":true'; sed -i 's/"writes_enabled":true/"writes_enabled":false/' "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_WRITES=off gh_refused
gh_fixture; sed -i 's/"kind":"cfactory"/"kind":"github"/' "$RFACTORY_CONFIG/scope.cluster.json"; gh_refused
# an agent key reused as the GitHub token
gh_fixture; mkdir -p "$RFACTORY_CONFIG/agent-keys"; gh_token "rfk_$(printf 'a%.0s' {1..32})"; cp "$root/agenix" "$RFACTORY_CONFIG/agent-keys/claude-code"
sed -i 's#^{#{"agents":[{"name":"claude-code","scope":"read","key_file":"/run/rfactory/keys/agent-claude-code","projects":["repo:2"]}],#' "$RFACTORY_CONFIG/scope.cluster.json"
FAKE_AGENTS=on gh_refused

echo 'bootstrap-secrets tests passed'
