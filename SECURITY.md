# Security policy

This repo is a learning resource. It still ships hook scripts, CI workflows and an MCP server, so please report problems responsibly.

## What to report

- A real secret (API key, token, private key) committed to the repo or its history.
- A hook script, workflow or MCP tool that could run unintended commands, leak data or bypass its own check (for example `block-secrets.sh` or `typecheck-gate.sh`).
- A GitHub Actions workflow that gives a pull request from a fork access to secrets or write permissions.

## How to report

Use GitHub's private reporting: open the **Security** tab of this repo and choose **Report a vulnerability**. Please do not open a public issue for these.

Include what you found, the file and line, and how to reproduce it. You can expect a first reply within about a week. This is a volunteer project, so there is no fixed fix time.

## If you leaked a key

Revoke or rotate it with the provider first. Removing it from a later commit does not remove it from history.

## Scope

The demo app keeps data in memory and has no authentication on purpose. That is not a vulnerability. Do not deploy it as is.

Only the latest commit on `main` is supported.
