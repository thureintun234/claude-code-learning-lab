# Contributing

Thanks for helping make this a better way to learn Claude Code. Fixes to the guide, new examples and bug fixes in the demo app are all welcome.

## Good contributions

- **Corrections.** A command, key, file name or claim in the [README](README.md) that is wrong or out of date.
- **New examples.** A skill, hook, subagent, MCP tool or prompt that teaches something the guide does not cover yet.
- **Practice tasks.** Issues labelled `good first issue` are bugs in the demo app on purpose. Fixing one with Claude Code is a good exercise.
- **Clarity.** Shorter sentences, better order, a missing step.

## Before you open a pull request

1. Fork the repo and create a branch.
2. Install dependencies:

   ```bash
   bun install
   cd mcp/issue-tracker && bun install && cd ../..
   ```
3. Make your change. Follow [`CLAUDE.md`](CLAUDE.md): use design tokens, not hardcoded values, and add stories for any component you change.
4. Run the checks CI runs:

   ```bash
   bun run lint
   bun run typecheck
   bun run test:unit      # logic and API routes, about a second
   bun run test:stories   # every story's play function plus a11y
   bun run build          # CI builds too
   ```
5. If you changed a feature the README describes, update the README in the same PR.
6. Open the PR and fill in the template. Keep it to one topic.

## Writing guidelines for the README

- Only describe something you ran yourself. Give the file to open, the steps to try and a prompt to paste.
- No emoji. Use GitHub alerts (`> [!NOTE]`, `> [!WARNING]`) for callouts.
- Prefer a short table or list over a long paragraph.
- Check that every link and `#anchor` still works.

## Never commit secrets

Do not put API keys, tokens or private keys in any file, issue or PR. The `block-secrets` hook in the plugin helps, but it is not a guarantee. If you leak a key, revoke it first, then tell us.

## Using AI to contribute

Using Claude Code to write your change is welcome. You are still responsible for it: run the checks, read the diff, and say in the PR if it was AI-assisted.

## Conduct and security

Be kind. See the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md).

By contributing you agree that your work is released under the [MIT License](LICENSE).
