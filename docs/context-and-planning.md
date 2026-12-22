# Context management, plan mode and the advisor

A deep dive for this repo. The README gives the short version in [section 1](../README.md#1-memory-and-context) and [section 11](../README.md#11-work-through-the-whole-project). This page explains what fills the context window here, how to keep it useful, how to plan before you build, and what the advisor is (and why it is going away).

Commands and settings below were checked against the Claude Code docs on 2026-12-22 (links at the end). Sizes are **estimates**: characters divided by 4. Run `/context` for real numbers, see [Measure it](#measure-it).

## Contents

- [What fills the window in this repo](#1-what-fills-the-window-in-this-repo)
- [Measure it](#measure-it)
- [Commands](#2-commands)
- [Habits for this project](#3-habits-for-this-project)
- [Settings and environment variables](#4-settings-and-environment-variables)
- [Plan mode](#5-plan-mode)
- [A worked plan: practice issue 6](#6-a-worked-plan-practice-issue-6-wip-limit)
- [The advisor (deprecated)](#7-the-advisor)
- [Findings about this repo](#8-findings-about-this-repo)

---

## 1. What fills the window in this repo

The window holds, in rough order of "always there" to "only when needed":

| What | Where | Size (estimate) | When it loads |
|---|---|---|---|
| System prompt and built-in tools | Claude Code itself | not ours to change | Always |
| `CLAUDE.md` | repo root | about 7.8k chars, 1.9k tokens | Every session, and re-read from disk after `/compact` |
| Skill descriptions | `.claude/skills/`, `plugins/issue-tracker-flow/skills/` | 11 skills, about 2.7k chars of descriptions, 0.7k tokens | Every session (only the description, not the body) |
| Skill bodies | same | 1 to 3k chars each | Only when a skill runs |
| Subagent descriptions | `.claude/agents/` (6 agents, 1 to 2.8k chars each file) | small | The description is how Claude picks an agent; the file body runs inside the agent's own window |
| MCP tools | `.mcp.json`: Playwright, and our `issue-tracker` server (7 tools) | tool names only by default | Deferred by tool search. Full definitions load when a tool is looked up |
| Path rules | `.claude/rules/*.md`, about 0.7k chars each | 0.15 to 0.2k tokens each | Only when Claude reads, writes or edits a file that matches `paths:` |
| Your conversation | messages, file reads, command output | grows every turn | Until `/compact`, `/clear` or the window fills |

What does **not** load, though it looks like it should:

- **`AGENTS.md`.** Claude Code reads `AGENTS.md` by itself only when no `CLAUDE.md` exists. This repo has one, so `AGENTS.md` (which only holds the Storybook block) is ignored unless `CLAUDE.md` imports it with `@AGENTS.md`. Other agents such as Codex do read it.
- **`.agents/skills/`.** Claude Code reads `.claude/skills/` only. The `.agents/` folder is a copy kept for other agents, so it costs Claude nothing.
- **`README.md`** (about 47k chars, 11.7k tokens). Nothing loads it. Keep it that way: never write `@README.md` in `CLAUDE.md`, because an import is loaded in full every session.

### Designs in this repo that already save context

| Choice | Effect |
|---|---|
| Typecheck hook prints at most 30 lines (`head -30`) | A bad edit adds a short error, not a wall of `tsc` output |
| `.claude/rules/` with `paths:` | API and test guidance appear only while touching those files, not in every session |
| Subagents with read-only tools | A review reads many files in its own window and returns a summary |
| Playwright MCP writes page snapshots to files | A full accessibility tree stays out of the conversation. `.playwright-mcp/` is git-ignored for this reason |
| `CLAUDE.md` links to docs instead of copying them | This page, not `CLAUDE.md`, holds the long explanation |
| Bash output limit (default 30,000 characters) | A runaway command can't flood the window |

### The biggest files, for planning your reads

| File | Size | Advice |
|---|---|---|
| `app/globals.css` | 26 KB | Don't read it whole. Search for the class you need, or send an `Explore` agent |
| `lib/store.ts` | 10.6 KB | Read when the task touches rules or persistence |
| `components/IssueCard.tsx` | 10 KB | Read when the task touches a card |
| `README.md` | 47 KB | Never needed for code work |

## Measure it

Do this once per big task, and paste the result into your notes or a PR if the setup changes.

1. Start a fresh session in the repo and run **`/context`**. It draws a grid of what is using the window and flags problems such as memory bloat.
2. Run **`/context all`** for the per-item list.
3. Compare with the estimates above. If `CLAUDE.md` or the skill list is much bigger than expected, trim it.

To re-measure the estimates in this page:

```bash
wc -c CLAUDE.md AGENTS.md .claude/rules/*.md        # chars; divide by 4 for tokens
grep -h '^description:' .claude/skills/*/SKILL.md plugins/*/skills/*/SKILL.md | wc -c
```

## 2. Commands

| Command | What it does | Use it here when |
|---|---|---|
| `/context` (`/context all`) | Shows what fills the window, with suggestions | Before a long task, and when answers get worse |
| `/compact [focus]` | Summarises the conversation to free space. The focus text says what to keep | Mid-task and the window is filling (see the focus examples below) |
| `/clear [name]` | New conversation, empty context, project memory still loads. A name labels the old one for `/resume`. Aliases `/reset`, `/new` | Switching to an unrelated practice issue |
| `/rewind` (alias `/undo`, or press Esc twice on an empty prompt) | Restore code and conversation, or either one, or summarise from or up to a point | Claude went the wrong way. Changes made only through Bash are not tracked |
| `/resume [session]`, `claude --continue`, `claude --resume` | Reopen a session by id or name, the latest one in this folder, or pick from a list | Coming back to a half-done change tomorrow |
| `/memory` | Edit `CLAUDE.md` files, switch auto memory on or off, view its entries | Check which rules are loaded |
| `/usage` (alias `/cost`) | Session cost, plan limits and activity | Deciding whether to hand work to a cheaper model or agent |
| `/model` | Pick the model. `opusplan` is a mode, see [plan mode](#5-plan-mode) | Before a planning-heavy task |

Focus examples for `/compact`, using this repo's real decisions:

> `/compact keep the ordering model, the dropSeq guard in useBoardDrag, and the list of files I changed`

> `/compact keep the API contract (status codes 400/404/409) and the failing test names`

A compact keeps `CLAUDE.md` and path rules (they are reloaded from disk) but can lose things you said only in chat. If a decision must survive, write it into `CLAUDE.md` or a rule file.

## 3. Habits for this project

1. **One task per session.** Practice issues are independent. Finish one, commit, then `/clear` (or `/clear fix-issue-3` to name it) before the next.
2. **Search, don't read.** For `globals.css`, ask for the one class: "find the `.card` rules and show only those". Or hand the question to an agent: "Use the Explore agent, medium thoroughness: where is `--wash-06` used?". It reads in its own window and returns a few lines.
3. **Delegate reviews.** `code-reviewer` and `ci-gatekeeper` read the diff and run checks in their own windows. You get a short report instead of file dumps.
4. **Keep output short.** Run `bun run test:unit` (a second, short output) before `bun run test:stories` (long). Ask for "only the failing test names". The typecheck hook already trims itself.
5. **Name files in prompts.** "Fix the stale drop in `components/hooks/useBoardDrag.ts`" saves Claude a search. A vague prompt costs several reads.
6. **Put lasting rules in files**: a rule in `.claude/rules/` (for one area) or `CLAUDE.md` (for everything). Keep `CLAUDE.md` short: it is paid for every session. Move long explanations to `docs/` and link them.
7. **Prefer fewer, sharper MCP tools.** Our server has 7 tools for a reason. Adding 30 would make tool search do more work. Allow only the tools you use.
8. **Cap noisy tools.** If a tool returns huge text, lower `MAX_MCP_OUTPUT_TOKENS`. Text over 50,000 characters is saved to a file instead of inlined.
9. **Don't re-paste.** Say "see `lib/store.ts` line 120" instead of pasting 80 lines.
10. **Watch for symptoms**: Claude forgetting a rule you set earlier, repeating a question, or slowing down. Run `/context`, then `/compact` with a focus or `/clear`.

## 4. Settings and environment variables

These change behaviour and cost for everyone who uses the repo, so they are **not** set in the shared `.claude/settings.json`. Put them in your own `.claude/settings.local.json` (git-ignored) or your shell.

| Setting | What it does |
|---|---|
| `autoCompactWindow` setting, `/autocompact <size>` or `auto`, `--autocompact 500k` | How much context is used before auto-compaction. Default `auto` (400K on native 1M-context models, 200K on others) |
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` (1 to 100) | Compact at a percent of the window |
| `CLAUDE_CODE_AUTO_COMPACT_WINDOW` | Env form of the window size. Overrides the others |
| `DISABLE_COMPACT` | Turns compaction off |
| `ENABLE_TOOL_SEARCH` | Unset or `true`: MCP tools deferred (default). `auto` or `auto:N`: load up front while tool definitions stay under 10% of the window. `false`: load everything up front |
| `MAX_MCP_OUTPUT_TOKENS` | Cap on one MCP result |
| `BASH_MAX_OUTPUT_LENGTH` | Cap on Bash output in characters. Default 30,000, max 150,000. The `bashOutputMaxChars` setting overrides it |
| `permissions.defaultMode: "plan"` | Start every session in plan mode (see below) |

## 5. Plan mode

Plan mode lets Claude read and think but not edit. You get a written plan to review before any file changes. Use it when a change touches more than a couple of files, or when "what to change" is the hard part.

### Enter and leave

| How | Notes |
|---|---|
| `/plan [description]` | Starts planning. The description is your request |
| Shift+Tab | Cycles permission modes. Press until you see plan mode, press again to leave |
| `claude --permission-mode plan` | Start a session in plan mode. Works with `-p` for a one-off plan |
| `"permissions": { "defaultMode": "plan" }` | Every session starts in plan mode. Opt in locally, not in the shared settings |

When the plan is ready you choose: use auto mode, approve and review each edit manually, or keep planning. Esc leaves without approving. `Ctrl+G` opens the plan in your editor so you can change it first. Plans are stored under `~/.claude/plans/` (or the folder in `plansDirectory`).

### Better plans for less money

- `/model opusplan`: Opus for planning, Sonnet for the edits. Enter saves it as your default, `s` applies it to this session only. `opusplan[1m]` gives 1M context.
- The built-in **`Plan`** agent plans in its own window and returns only the plan. The built-in **`Explore`** agent searches read-only. Neither edits files.
- Planning is cheap to repeat and edits are not. Reject a weak plan, don't repair a weak change.

### What a good plan for this repo contains

Use this template (also in the `plan-feature` skill: `.claude/skills/plan-feature/SKILL.md`).

```markdown
## Goal
One sentence a user could check.

## Files to read first (and why)
- lib/types.ts, lib/store.ts, ...

## Changes, by layer (in this order)
1. Types and limits         lib/types.ts
2. Store rule               lib/store.ts            + test in tests/
3. Validation               lib/validate.ts         + test
4. Route                    app/api/**              + test in tests/api/
5. MCP server schema        mcp/issue-tracker/server.ts
6. UI + stories             components/**           (follow CLAUDE.md's Storybook steps)
7. Docs                     CLAUDE.md, README appendix, CHANGELOG

## Risks and open questions
## Proof it works
Commands to run and what each must show.
## Out of scope
```

Rules that keep a plan honest: every claim about existing code cites a file and line; the plan lists what it will **not** change; and the proof is a command, not "looks right".

### Where review fits

```text
/plan  ->  plan written  ->  REVIEW  ->  approve  ->  edits  ->  checks  ->  code-reviewer
                              ^ here
```

Review the plan before any edit. Reviewers you have: you, the `Plan` agent critiquing a plan, the `code-reviewer` agent (it reviews diffs, so use it after edits), and the [advisor](advisor.md) while it lasts.

## 6. A worked plan: practice issue 6 (WIP limit)

Task from [`practice-issues.md`](practice-issues.md): moving a fourth card into In Progress is refused with a clear message.

**Prompt**

> /plan Add a work-in-progress limit of 3 to In Progress (practice issue 6). A move that would exceed it returns 409 from the API and the board explains why. Use the template in `.claude/skills/plan-feature/SKILL.md`. Do not edit anything yet.

**What a good plan reads first**

| File | Why |
|---|---|
| `lib/types.ts` | `STATUSES` is where a `limit` would live |
| `lib/store.ts` | `update`, `reorder`, `create` and `setStatus` all move cards between columns: each path must enforce the limit |
| `lib/http.ts`, `app/api/columns/[status]/reorder/route.ts` | A `RuleError` already maps to 409. Reorder doesn't catch errors yet, so it would need `ruleFailure` |
| `components/hooks/useBoardDrag.ts` | The drop is optimistic, so a 409 must roll the card back. `recover()` already reloads |
| `components/Column.tsx` and its stories | Show `3 / 3` |
| `tests/store.test.ts`, `tests/api/routes.test.ts` | Where the new rule gets its test |

**Questions a good plan raises (and a weak one skips)**

1. Does the limit apply to a reorder inside the column? (It should not: no card enters.)
2. What about `create` with `status: "in_progress"` when it is full?
3. The drag is optimistic: where does the user see the reason, and does the card snap back?
4. Should the MCP `update_issue` tool describe the new 409?
5. Does `ISSUE_STORE_FILE` data that already has 5 cards in the column still load? (It must.)

**Proof**

- `bun run test:unit` shows the new store and route tests, which failed before the change.
- `bun run test:stories` passes, including a `Column` story for a full column.
- `bun run build` and `bun run lint` pass.
- In a browser, a fourth card dragged in snaps back and shows a message.

Then: approve, let Claude edit, run `code-reviewer`, open the PR.

## 7. The advisor

> [!WARNING]
> The advisor is **deprecated**. It turns off on **January 5, 2027 (UTC)** for subscriptions and Console accounts, and on **January 20, 2027** for some enterprise and cloud setups. The docs recommend one strong model via `/model` instead.

A second, stronger model that Claude consults at key moments (before an approach, when stuck, before done). It sees the whole conversation, edits nothing, and is billed at its own rates on top of your main model. Turn it on with `/advisor fable` (or `opus`, `sonnet`, a model id), off with `/advisor off`, per session with `claude --advisor <model>`.

The full guide is [`advisor.md`](advisor.md): Fable setup and consent, which pairings work (the advisor must rank at or above the main model), cost, team management (`advisorModel` scope and precedence, subagents inherit it), troubleshooting, and a migration checklist.

Short version for this repo: use it before choosing an approach and before declaring done, never for a small obvious change, and plan to replace it with `/model opusplan`, the built-in `Plan` agent or `code-reviewer`.

## 8. Findings about this repo

Things found while writing this page. None are fixed here: they are your call.

1. **`AGENTS.md` is not read by Claude Code in this repo.** `CLAUDE.md` exists, so the native `AGENTS.md` fallback does not apply. It only holds the Storybook block, which `CLAUDE.md` already contains. Keep it for other agents, or delete it. If you want one source, replace it with `@CLAUDE.md` or the reverse.
2. **`.agents/skills/` copies `.claude/skills/`** (installed by `skills-lock.json`). Claude ignores `.agents/`, so there is no context cost. But `write-stories` has already drifted (1155 against 1168 characters), so an update can leave the two out of step. Decide which folder is the source.
3. **`README.md` is 47k characters.** Fine as documentation, costly if anything imports it. A `docs/` split would shrink what a contributor reads.
4. **`CLAUDE.md` is 7.8k characters.** Acceptable. If it grows past about 10k, move the Ordering model section into a path rule for `components/**`.

## Sources

- Plan mode and permission modes: https://code.claude.com/docs/en/permission-modes.md
- Advisor and its deprecation (details in [`advisor.md`](advisor.md)): https://code.claude.com/docs/en/advisor.md
- Context window, `/context`, compaction: https://code.claude.com/docs/en/context-window.md
- Models, `opusplan`, `/autocompact`: https://code.claude.com/docs/en/model-config.md
- Built-in commands: https://code.claude.com/docs/en/commands.md
- Checkpointing and `/rewind`: https://code.claude.com/docs/en/checkpointing.md
- Memory, imports, rules, `AGENTS.md`: https://code.claude.com/docs/en/memory.md
- MCP tool search and output limits: https://code.claude.com/docs/en/mcp.md
- Subagents, `Explore` and `Plan`: https://code.claude.com/docs/en/sub-agents.md
- Environment variables: https://code.claude.com/docs/en/env-vars.md
