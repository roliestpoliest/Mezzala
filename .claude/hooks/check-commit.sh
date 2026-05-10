#!/usr/bin/env bash
# PreToolUse hook: enforces Conventional Commits, line length, typecheck, tests.
# Exits 2 to block the tool call and feed stderr back to Claude.
set -uo pipefail

INPUT=$(cat)

TOOL=$(printf '%s' "$INPUT" | jq -r '.tool_name // ""')
[ "$TOOL" = "Bash" ] || exit 0

CMD=$(printf '%s' "$INPUT" | jq -r '.tool_input.command // ""')

# Only intercept actual git commit invocations. Skip help and dry-run.
if ! printf '%s' "$CMD" | grep -qE '(^|[[:space:]]|;|&&|\|\|)git[[:space:]]+commit([[:space:]]|$)'; then
  exit 0
fi
if printf '%s' "$CMD" | grep -qE 'git[[:space:]]+commit[[:space:]]+(.*[[:space:]])?(--dry-run|-h|--help)([[:space:]]|$)'; then
  exit 0
fi

fail() {
  printf 'commit blocked: %s\n' "$1" >&2
  exit 2
}

# ---------- Extract commit message ----------
MSG=""

# Form A: HEREDOC inside $(cat <<'EOF' ... EOF) or <<EOF ... EOF
if printf '%s' "$CMD" | grep -qE "<<-?[\"']?[A-Za-z_][A-Za-z0-9_]*[\"']?"; then
  MARKER=$(printf '%s' "$CMD" | grep -oE "<<-?[\"']?[A-Za-z_][A-Za-z0-9_]*[\"']?" | head -1 \
    | sed -E "s/^<<-?//; s/[\"']//g")
  MSG=$(printf '%s' "$CMD" | awk -v m="$MARKER" '
    $0 ~ "<<-?[\"'\'']?"m"[\"'\'']?"  { capture=1; next }
    capture && $0 == m                { capture=0; next }
    capture                           { print }
  ')
fi

# Form B: plain -m "..." / -m '...' (single or multiple). Falls back to shlex.
if [ -z "$MSG" ]; then
  MSG=$(python3 - <<'PY' "$CMD"
import shlex, sys
cmd = sys.argv[1]
try:
    toks = shlex.split(cmd, posix=True)
except ValueError:
    sys.exit(0)
msgs = []
i = 0
while i < len(toks):
    t = toks[i]
    if t in ("-m", "--message", "-F", "--file"):
        if i + 1 < len(toks):
            msgs.append(toks[i + 1])
            i += 2
            continue
    elif t.startswith("-m") and len(t) > 2:
        msgs.append(t[2:])
    elif t.startswith("--message="):
        msgs.append(t.split("=", 1)[1])
    i += 1
print("\n\n".join(msgs))
PY
)
fi

[ -n "$MSG" ] || fail "no commit message detected (use -m or HEREDOC)"

# ---------- Conventional Commits validation ----------
SUBJECT=$(printf '%s' "$MSG" | sed -n '1p')
TYPES='feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert'
if ! printf '%s' "$SUBJECT" | grep -qE "^(${TYPES})(\([^)]+\))?!?: .+"; then
  fail "subject must match Conventional Commits 1.0.0:
  type(scope)?(!)?: description
  allowed types: ${TYPES}
  got: ${SUBJECT}"
fi

# Breaking change: '!' in subject requires BREAKING CHANGE: footer OR token in body.
if printf '%s' "$SUBJECT" | grep -qE "^(${TYPES})(\([^)]+\))?!: "; then
  if ! printf '%s' "$MSG" | grep -qE '^BREAKING[ -]CHANGE: .+'; then
    fail "subject uses '!' but body/footer is missing 'BREAKING CHANGE: <description>' line"
  fi
fi

# ---------- Line-length validation (<100 chars each line) ----------
N=0
while IFS= read -r line; do
  N=$((N + 1))
  LEN=${#line}
  if [ "$LEN" -ge 100 ]; then
    fail "line ${N} is ${LEN} chars (must be <100): ${line}"
  fi
done <<< "$MSG"

# ---------- Project checks: typecheck + tests ----------
PROJECT_DIR=$(printf '%s' "$INPUT" | jq -r '.cwd // ""')
[ -n "$PROJECT_DIR" ] || PROJECT_DIR=$(pwd)
cd "$PROJECT_DIR" || fail "cannot enter project dir: $PROJECT_DIR"

if [ ! -d node_modules ]; then
  fail "node_modules missing — run 'pnpm install' before committing"
fi

if ! command -v pnpm >/dev/null 2>&1; then
  fail "pnpm not found on PATH"
fi

OUT=$(pnpm -s format:check 2>&1) || fail "prettier check failed (run 'pnpm format'):
${OUT}"

OUT=$(pnpm -s lint 2>&1) || fail "eslint failed (run 'pnpm lint:fix' for autofixes):
${OUT}"

OUT=$(pnpm -s typecheck 2>&1) || fail "pnpm typecheck failed:
${OUT}"

OUT=$(pnpm -s test 2>&1) || fail "pnpm test failed:
${OUT}"

exit 0
