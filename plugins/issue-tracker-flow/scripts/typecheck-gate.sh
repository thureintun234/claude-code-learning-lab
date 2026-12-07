#!/usr/bin/env bash
# PreToolUse hook for Bash. Blocks `git commit` while typecheck fails.
# Exit 2 = block the tool call; stderr is shown to the agent and the dev.
input=$(cat)

if command -v jq >/dev/null 2>&1; then
  cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty')
else
  cmd=$(printf '%s' "$input" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("command",""))')
fi

# Only gate commands that run `git commit` (also `git -C dir commit`, chained commands).
printf '%s' "$cmd" | grep -Eq '(^|[;&|(]|&&|\|\|)[[:space:]]*git([[:space:]]+-[^[:space:]]+([[:space:]]+[^-[:space:]][^[:space:]]*)?)*[[:space:]]+commit([[:space:]]|$)' || exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ -f package.json ] || exit 0
grep -q '"typecheck"' package.json || exit 0   # no typecheck script: nothing to enforce

if command -v bun >/dev/null 2>&1; then run="bun run typecheck"; else run="npm run typecheck"; fi

if out=$($run 2>&1); then
  exit 0
fi

{
  echo "Commit blocked: typecheck is failing. Fix these errors, then commit again."
  echo "----"
  printf '%s\n' "$out" | head -40
} >&2
exit 2
