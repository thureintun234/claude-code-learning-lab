#!/usr/bin/env bash
# PreToolUse hook for Edit, Write and MultiEdit.
# Blocks writing likely secrets (API keys, tokens, private keys) into project files.
# Exit 2 = block; the message on stderr goes back to Claude.
input=$(cat)

if command -v jq >/dev/null 2>&1; then
  path=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
  text=$(printf '%s' "$input" | jq -r '[.tool_input.content, .tool_input.new_string, (.tool_input.edits[]?.new_string)] | map(select(. != null)) | join("\n")')
else
  exit 0   # cannot inspect without jq; do not block blindly
fi

# Notes and docs may mention key formats.
case "$path" in *.md|*.mdx|*.txt|*/block-secrets.sh) exit 0 ;; esac

patterns='sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|token|password)["'"'"' ]*[:=]["'"'"' ]*[A-Za-z0-9_\/+=-]{24,}'

if printf '%s' "$text" | grep -Eiq "$patterns"; then
  {
    echo "Blocked: this edit to ${path:-a file} looks like it contains a secret."
    echo "Put the value in your shell environment and refer to it as \${VAR} instead."
  } >&2
  exit 2
fi
exit 0
