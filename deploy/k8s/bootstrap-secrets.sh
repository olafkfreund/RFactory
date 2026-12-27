#!/usr/bin/env bash
set -euo pipefail
umask 077

cfg=${RFACTORY_CONFIG:-$HOME/.config/rfactory}
rotated=0 restart=1 dry_run=0
while (($#)); do
  case $1 in
    --rotated) rotated=1; shift ;;
    --no-restart) restart=0; shift ;;
    --dry-run) dry_run=1; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

for f in scope.cluster.json cfactory-read-key cfactory-write-key stt-path keycloak-client-secret oauth2-cookie-secret roles.env desktop-runner/client.crt desktop-runner/client.key desktop-runner/ca.crt; do
  [[ -f $cfg/$f ]] || { echo "missing $cfg/$f" >&2; exit 2; }
  [[ $(stat -c %a "$cfg/$f") == 600 ]] || { echo "$cfg/$f must be mode 600" >&2; exit 2; }
done
for f in keycloak-client-secret oauth2-cookie-secret; do
  [[ -s $cfg/$f ]] || { echo "$f is empty" >&2; exit 2; }
  [[ $(tail -c1 "$cfg/$f" | od -An -c | tr -d ' ') != '\n' ]] || { echo "$f must not end with a newline" >&2; exit 2; }
done
case $(stat -c %s "$cfg/oauth2-cookie-secret") in
  16|24|32) ;;
  *) echo "oauth2-cookie-secret must be 16, 24 or 32 bytes" >&2; exit 2 ;;
esac
[[ $(stat -c %s "$cfg/stt-path") == 32 && $(<"$cfg/stt-path") =~ ^[0-9a-f]{32}$ ]] || { echo "stt-path must be 32 lowercase hex characters" >&2; exit 2; }

kubectl_cmd=(kubectl --context "${RFACTORY_KUBE_CONTEXT:-k3d-factory}" -n factory)
# The Deployment in git owns the switches; the scope must agree with them or the web app refuses to start.
env_of() {
  "${kubectl_cmd[@]}" get deploy rfactory -o "jsonpath={.spec.template.spec.containers[?(@.name==\"rfactory-web\")].env[?(@.name==\"$1\")].value}" 2>/dev/null
}
if ! writes=$(env_of RFACTORY_WRITES) || ! shares=$(env_of RFACTORY_SHARES); then
  echo "cannot read deploy/rfactory's switches; is factory-gitops synced?" >&2; exit 2
fi
# #18: an absent RFACTORY_INVESTIGATIONS is off (the web app reads it that way too)
investigations=$(env_of RFACTORY_INVESTIGATIONS) || investigations=
investigations=${investigations:-off}
# #58: an absent RFACTORY_NOTES is off too
notes=$(env_of RFACTORY_NOTES) || notes=
notes=${notes:-off}
# #131: an absent RFACTORY_AGREED_ITEMS is off too
agreed_items=$(env_of RFACTORY_AGREED_ITEMS) || { echo "cannot read deploy/rfactory's agreed items switch" >&2; exit 2; }
agreed_items=${agreed_items:-off}
# #22: an absent RFACTORY_ELEVATED_BUILDS is off too
elevated_builds=$(env_of RFACTORY_ELEVATED_BUILDS) || { echo "cannot read deploy/rfactory's elevated builds switch" >&2; exit 2; }
elevated_builds=${elevated_builds:-off}
agents=$(env_of RFACTORY_AGENTS) || agents=
agents=${agents:-off}
if [[ ! $writes =~ ^(on|off)$ || ! $shares =~ ^(on|off)$ || ! $investigations =~ ^(on|off)$ || ! $notes =~ ^(on|off)$ || ! $agreed_items =~ ^(on|off)$ || ! $elevated_builds =~ ^(on|off)$ || ! $agents =~ ^(on|off)$ ]]; then
  echo "deploy/rfactory's RFACTORY_WRITES, RFACTORY_SHARES, RFACTORY_INVESTIGATIONS, RFACTORY_NOTES, RFACTORY_AGREED_ITEMS, RFACTORY_ELEVATED_BUILDS and RFACTORY_AGENTS must be on or off" >&2; exit 2
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 - "$cfg" "$writes" "$shares" "$investigations" "$notes" "$agreed_items" "$elevated_builds" "$agents" "$tmp" <<'PY'
import json
import pathlib
import re
import sys

cfg, writes, shares, investigations, notes, agreed_items, elevated_builds, agents, tmp = sys.argv[1:]
try:
    scope = json.loads((pathlib.Path(cfg) / 'scope.cluster.json').read_text())
    if scope['writes_enabled'] is not (writes == 'on') or scope['shares_enabled'] is not (shares == 'on'):
        raise ValueError("scope's writes_enabled/shares_enabled disagree with deploy/rfactory")
    if scope.get('investigations_enabled', False) is not (investigations == 'on'):
        raise ValueError("scope's investigations_enabled disagrees with deploy/rfactory")
    if scope.get('notes_enabled', False) is not (notes == 'on'):
        raise ValueError("scope's notes_enabled disagrees with deploy/rfactory")
    if scope.get('agreed_items_enabled', False) is not (agreed_items == 'on'):
        raise ValueError("scope's agreed_items_enabled disagrees with deploy/rfactory")
    if scope.get('elevated_builds_enabled', False) is not (elevated_builds == 'on'):
        raise ValueError("scope's elevated_builds_enabled disagrees with deploy/rfactory")
    if elevated_builds == 'on' and writes != 'on':
        raise ValueError("elevated builds require writes")
    scope_agents = scope.get('agents')
    if agents == 'on':
        if not isinstance(scope_agents, list) or not 1 <= len(scope_agents) <= 10:
            raise ValueError("scope's agents disagrees with deploy/rfactory")
    elif 'agents' in scope:
        raise ValueError("scope's agents disagrees with deploy/rfactory")
    agent_names = []
    allowed = set()
    if scope_agents:
        projects = scope.get('projects')
        allow = projects.get('allow') if isinstance(projects, dict) else None
        if not isinstance(scope.get('source'), dict) or scope['source'].get('kind') != 'cfactory' or not isinstance(projects, dict) or set(projects) != {'allow'} or \
                not isinstance(allow, list) or not 1 <= len(allow) <= 50:
            raise ValueError('invalid projects')
        for project in allow:
            if not isinstance(project, dict) or not {'id'} <= set(project) <= {'id', 'jira_read', 'jira_write', 'confluence_notes', 'build_agents', 'hearing_capture'} or \
                    not isinstance(project['id'], str) or \
                    not re.fullmatch(r'repo:\d+|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}', project['id']) or project['id'] in allowed:
                raise ValueError('invalid projects')
            allowed.add(project['id'])
    for agent in scope_agents or []:
        if not isinstance(agent, dict) or set(agent) - {'meetings'} != {'name', 'key_file', 'scope', 'projects'} or \
                not isinstance(agent.get('meetings', False), bool):
            raise ValueError('invalid agent entry')
        name = agent.get('name')
        if not isinstance(name, str) or not re.fullmatch(r'[a-z0-9-]{1,32}', name) or name in agent_names:
            raise ValueError('invalid agent name')
        if agent.get('key_file') != f'/run/rfactory/keys/agent-{name}':
            raise ValueError('invalid agent key_file')
        projects = agent.get('projects')
        if agent.get('scope') not in ('read', 'write') or not isinstance(projects, list) or not projects or \
                any(not isinstance(p, str) or p not in allowed for p in projects) or len(set(projects)) != len(projects):
            raise ValueError('invalid agent scope or projects')
        agent_names.append(name)
    lines = (pathlib.Path(cfg) / 'roles.env').read_text().splitlines()
    if len(lines) != 3 or any(not line.startswith(name + '=') for line, name in zip(lines, ('ALLOWED', 'APPROVERS', 'ADMINS'))):
        raise ValueError('roles.env needs ALLOWED, APPROVERS, ADMINS in order')
    roles = [line.split('=', 1)[1].split(',') if line.split('=', 1)[1] else [] for line in lines]
    if not roles[0] or any(not re.fullmatch(r'[^,\s@]+@[^,\s@]+', email) for role in roles for email in role):
        raise ValueError('invalid role list')
    allowed = {email.lower() for email in roles[0]}
    if any(email.lower() not in allowed for role in roles[1:] for email in role):
        raise ValueError('approvers and admins must be allowed')
except (OSError, UnicodeError, json.JSONDecodeError, KeyError, TypeError, ValueError) as error:
    print(f'invalid configuration: {error}', file=sys.stderr)
    sys.exit(2)
for name, line in zip(('allowed-emails', 'approvers', 'admins'), lines):
    (pathlib.Path(tmp) / name).write_text(line.split('=', 1)[1])
(pathlib.Path(tmp) / 'agents').write_text('\n'.join(agent_names))
PY

mapfile -t agent_names <"$tmp/agents"
agent_key_names=()
agent_key_args=()
for name in "${agent_names[@]}"; do
  f="agent-keys/$name"
  [[ -f $cfg/$f ]] || { echo "missing $cfg/$f" >&2; exit 2; }
  [[ $(stat -c %a "$cfg/$f") == 600 ]] || { echo "$cfg/$f must be mode 600" >&2; exit 2; }
  agent_key_names+=("agent-$name")
  agent_key_args+=("--from-file=agent-$name=$cfg/$f")
done
python3 - "$cfg" "${agent_names[@]}" <<'PY' || { echo "invalid agent key file" >&2; exit 2; }
import pathlib
import re
import sys
try:
    keys = [(pathlib.Path(sys.argv[1]) / 'agent-keys' / name).read_text().strip() for name in sys.argv[2:]]
    valid = all(re.fullmatch(r'rfk_[A-Za-z0-9]{32,}', key) for key in keys) and len(set(keys)) == len(keys)
except (OSError, UnicodeError):
    valid = False
sys.exit(0 if valid else 1)
PY

# #59: Atlassian bindings. The bytes checked here are staged in $tmp and are the ones published.
python3 - "$cfg" "$tmp" "${agent_names[@]}" <<'PY' || exit 2
import json
import os
import pathlib
import re
import stat
import sys

cfg, tmp = map(pathlib.Path, sys.argv[1:3])
label = 'projects'


# not assert: PYTHONOPTIMIZE would strip the checks
def need(ok):
    if not ok:
        raise ValueError


try:
    scope = json.loads((cfg / 'scope.cluster.json').read_text())
    allow = []
    if 'projects' in scope:
        allow = scope['projects']['allow']
        need(isinstance(allow, list) and all(isinstance(p, dict) for p in allow))
    files, values, groups = {}, {}, {}
    readers, writers = set(), []
    for project in allow:
        for kind in ('jira_read', 'jira_write', 'confluence_notes'):
            if kind not in project:
                continue
            label = kind
            match = re.fullmatch(r'/run/rfactory/keys/atlassian-([a-z0-9-]{1,32})', project[kind]['token_file'])
            name = match[1]
            label = f'atlassian-{name}'
            if name not in files:
                fd = os.open(cfg / 'atlassian-keys' / name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
                with os.fdopen(fd, 'rb') as file:
                    mode = os.fstat(fd).st_mode
                    need(stat.S_ISREG(mode) and stat.S_IMODE(mode) == 0o600)
                    files[name] = file.read()
            text = files[name].decode()
            need('\ufeff' not in text)  # JS trim() drops it, str.strip() does not
            if kind == 'jira_read':
                group = ('read',)
                secrets = {text.strip()}
                need(re.fullmatch(r'\S{8,}', text.strip()))
                email = project[kind].get('email')
                if isinstance(email, str):
                    readers.add(email.lower())
            elif kind == 'jira_write':
                group = ('write', project['jira_read']['cloud_id'], project[kind]['project'])
                need(all(isinstance(part, str) for part in group))
                pair = re.sub(r'\r?\n\Z', '', text)
                # same shape as core/src/scope.js reads a write credential
                email, token = re.fullmatch(r'([^\s:@\x00-\x1f\x7f]+@[^\s:@\x00-\x1f\x7f]+):([^\s:\x00-\x1f\x7f]{8,})', pair).groups()
                secrets = {pair, token}
                writers.append((email.lower(), group, label))
            else:
                group = ('confluence',)
                token = re.sub(r'\r?\n\Z', '', text)
                need(re.fullmatch(r'[!-~]{8,}', token) and ':' not in token)
                secrets = {token}
            need(groups.setdefault(name, group) == group)
            values[name] = secrets
    for email, group, label in writers:
        need(email not in readers)
        need(all(other != email or theirs == group for other, theirs, _ in writers))
    others = [cfg / 'cfactory-read-key', cfg / 'cfactory-write-key'] + [cfg / 'agent-keys' / n for n in sys.argv[3:]]
    others = {path.read_bytes().decode('utf-8-sig', errors='replace').strip() for path in others}
    for name, secrets in values.items():
        label = f'atlassian-{name}'
        need(not secrets & others)
        need(all(groups[other] == groups[name] or not secrets & theirs for other, theirs in values.items()))
    (tmp / 'atlassian.d').mkdir()
    for name, data in files.items():
        (tmp / 'atlassian.d' / name).write_bytes(data)
    (tmp / 'atlassian').write_text(''.join(f'{name}\n' for name in sorted(files)))
except Exception:
    # a fixed message: an exception's own text could quote a credential
    print(f'invalid Atlassian binding or credential: {label}', file=sys.stderr)
    sys.exit(2)
PY
mapfile -t atlassian_names <"$tmp/atlassian"
atlassian_key_names=()
atlassian_key_args=()
for name in "${atlassian_names[@]}"; do
  atlassian_key_names+=("atlassian-$name")
  atlassian_key_args+=("--from-file=atlassian-$name=$tmp/atlassian.d/$name")
done

# #219: the GitHub read token. The bytes checked here are staged in $tmp and are the ones published.
python3 - "$cfg" "$tmp" "${agent_names[@]}" <<'PY' || exit 2
import json
import os
import pathlib
import re
import stat
import sys

cfg, tmp = map(pathlib.Path, sys.argv[1:3])


# not assert: PYTHONOPTIMIZE would strip the checks
def need(ok):
    if not ok:
        raise ValueError


try:
    scope = json.loads((cfg / 'scope.cluster.json').read_text())
    source = scope.get('source') or {}
    # nothing publishes per-project tokens, so the web app would not start
    need(not any('github_read' in project for project in scope.get('projects', {}).get('allow', [])))
    evidence = scope.get('close_pr_evidence_enabled', False)
    need(isinstance(evidence, bool))
    if evidence:
        need(all(scope.get(flag) is True for flag in ('notes_enabled', 'writes_enabled', 'lookups_enabled')))
        need('github_read' in source)
    if 'github_read' in source:
        read = source['github_read']
        need(source.get('kind') == 'cfactory' and scope.get('lookups_enabled') is True)
        need(all(re.fullmatch(r'(?!\.{1,2}\Z)[A-Za-z0-9_.-]+', read[key]) for key in ('owner', 'repo')))
        need(read['token_file'] == '/run/rfactory/keys/github-read')
        # a symbolic link is fine: the file can point at an agenix secret
        fd = os.open(cfg / 'github-read', os.O_RDONLY | os.O_NONBLOCK)
        with os.fdopen(fd, 'rb') as file:
            mode = os.fstat(fd).st_mode
            need(stat.S_ISREG(mode) and stat.S_IMODE(mode) == 0o600)
            data = file.read()
        text = data.decode()
        need('\ufeff' not in text)  # JS trim() drops it, str.strip() does not
        need(re.fullmatch(r'[^\s:]{8,}', text.strip()))
        # the web app does not compare a Jira read token with this one, and would send it to Jira
        others = [cfg / 'cfactory-read-key', cfg / 'cfactory-write-key'] + [cfg / 'agent-keys' / n for n in sys.argv[3:]]
        others += (tmp / 'atlassian.d').glob('*')
        for path in others:
            other = path.read_bytes().decode('utf-8-sig', errors='replace').strip()
            need(text.strip() not in (other, other.rpartition(':')[2]))
        (tmp / 'github-read').write_bytes(data)
except Exception:
    # a fixed message: an exception's own text could quote the token
    print('invalid GitHub read binding or token', file=sys.stderr)
    sys.exit(2)
PY
github_key_args=()
[[ ! -f $tmp/github-read ]] || github_key_args=("--from-file=github-read=$tmp/github-read")

names=(rfactory-config rfactory-keys rfactory-stt-path oauth2-proxy-rfactory rfactory-runner-client)
keys=(
  'scope.json allowed-emails approvers admins'
  "cfactory-read-key cfactory-write-key${agent_key_names[*]:+ ${agent_key_names[*]}}${atlassian_key_names[*]:+ ${atlassian_key_names[*]}}${github_key_args[*]:+ github-read}"
  'path'
  'client-secret cookie-secret'
  'client.crt client.key ca.crt'
)
if ((dry_run)); then
  for i in "${!names[@]}"; do echo "${names[i]}: ${keys[i]}"; done
  exit 0
fi

write_secret() {
  local name=$1 existing date=''
  shift
  existing=$("${kubectl_cmd[@]}" get secret "$name" --ignore-not-found -o name 2>/dev/null) || { echo "reading $name failed" >&2; exit 1; }
  if [[ -n $existing ]]; then
    date=$("${kubectl_cmd[@]}" get secret "$name" -o 'jsonpath={.metadata.annotations.rotation\.factory\.dev/rotated-at}' 2>/dev/null) ||
      { echo "reading $name's rotation date failed" >&2; exit 1; }
  fi
  if [[ -z $existing || $rotated == 1 ]]; then date=$(date -u +%Y-%m-%d); fi
  # one request: the new data and the (kept or new) rotation date together; replace without --force never deletes
  local annotate=(cat)
  [[ -z $date ]] || annotate=("${kubectl_cmd[@]}" annotate --local -f - --overwrite "rotation.factory.dev/rotated-at=$date" -o yaml)
  local verb=(create -f -)
  [[ -z $existing ]] || verb=(replace -f -)
  "${kubectl_cmd[@]}" create secret generic "$name" "$@" --dry-run=client -o yaml 2>/dev/null | "${annotate[@]}" 2>/dev/null |
    "${kubectl_cmd[@]}" "${verb[@]}" >/dev/null 2>&1 || { echo "writing $name failed" >&2; exit 1; }
}

write_secret rfactory-config \
  "--from-file=scope.json=$cfg/scope.cluster.json" \
  "--from-file=allowed-emails=$tmp/allowed-emails" \
  "--from-file=approvers=$tmp/approvers" \
  "--from-file=admins=$tmp/admins"
write_secret rfactory-keys \
  "--from-file=cfactory-read-key=$cfg/cfactory-read-key" \
  "--from-file=cfactory-write-key=$cfg/cfactory-write-key" \
  "${agent_key_args[@]}" \
  "${atlassian_key_args[@]}" \
  "${github_key_args[@]}"
write_secret rfactory-stt-path "--from-file=path=$cfg/stt-path"
write_secret oauth2-proxy-rfactory \
  "--from-file=client-secret=$cfg/keycloak-client-secret" \
  "--from-file=cookie-secret=$cfg/oauth2-cookie-secret"
write_secret rfactory-runner-client \
  "--from-file=client.crt=$cfg/desktop-runner/client.crt" \
  "--from-file=client.key=$cfg/desktop-runner/client.key" \
  "--from-file=ca.crt=$cfg/desktop-runner/ca.crt"
if ((restart)); then
  "${kubectl_cmd[@]}" rollout restart deploy/rfactory >/dev/null 2>&1 ||
    { echo "the Secrets are written, but restarting deploy/rfactory failed; restart it to apply them" >&2; exit 1; }
fi
