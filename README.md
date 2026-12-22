<div align="center">

# Claude Code Learning Lab

**Learn Claude Code by using it on a real project: memory, skills, hooks, subagents, agent teams, MCP, plugins, CI review and design-to-code**

![Memory](https://img.shields.io/badge/Memory_and_context-6366f1)
![Skills](https://img.shields.io/badge/Skills-8b5cf6)
![Hooks](https://img.shields.io/badge/Hooks-22c55e)
![Subagents](https://img.shields.io/badge/Subagents-3b82f6)
![Agent teams](https://img.shields.io/badge/Agent_teams-ec4899)
![MCP](https://img.shields.io/badge/MCP-0ea5e9)
![Plugins](https://img.shields.io/badge/Plugins-f59e0b)
![CI](https://img.shields.io/badge/CI_review-d97757)

</div>

Every folder here is something you can open, run and change. Each section gives you the files to open, steps to try and a prompt to paste into Claude Code. The app being worked on is a small kanban issue tracker (see the [appendix](#appendix-the-demo-app)). It exists to give Claude real code to work on.

> [!TIP]
> New to Claude Code? Do [Get started](#get-started) and [First run](#first-run), then pick any section. They do not depend on each other.

## Contents

| Foundations | Automation | Extend | Ship and design |
|---|---|---|---|
| [Get started](#get-started) | [3. Hooks](#3-hooks) | [6. MCP servers](#6-mcp-servers) | [8. CI and AI review](#8-ci-and-ai-pull-request-review) |
| [First run](#first-run) | [4. Subagents](#4-subagents) | [7. Plugins](#7-plugins) | [9. Design to code](#9-design-to-code-prototypes-ui-and-animation) |
| [1. Memory and context](#1-memory-and-context) | [5. Agent teams](#5-agent-teams) | | [10. Artifacts and docs](#10-artifacts-docs-slides-and-more) |
| [2. Skills](#2-skills) | | | [11. Work through the whole project](#11-work-through-the-whole-project) |
| | | | [12. Lessons](#12-lessons-and-gotchas) |

## Learning path

| Feature | Open these files | Try this |
|---|---|---|
| Memory | `CLAUDE.md`, `.claude/rules/` | Run `/memory`, then `/context` |
| Context and planning | [`docs/context-and-planning.md`](docs/context-and-planning.md) | `/plan` a change, then `/compact` with a focus |
| Advisor (deprecated) | [`docs/advisor.md`](docs/advisor.md) | `/advisor fable`, then ask it to review a plan. Off from January 5, 2027 |
| Skills | `.claude/skills/`, `plugins/issue-tracker-flow/skills/` | Say "I'm done with #3" and watch `wrap-up` run |
| Hooks | `.claude/settings.json`, `plugins/issue-tracker-flow/hooks/hooks.json` | Add a type error, then ask Claude to commit |
| Subagents | `.claude/agents/` | "Run ci-gatekeeper and code-reviewer in parallel" |
| Agent teams | `.claude/settings.json` (`env`) | Spawn three teammates for one feature |
| MCP servers | `.mcp.json`, `mcp/issue-tracker/server.ts` | `/mcp`, then "list the issues" |
| Plugins | `.claude-plugin/marketplace.json`, `plugins/issue-tracker-flow/` | `claude --plugin-dir plugins/issue-tracker-flow` |
| CI and AI review | `.github/workflows/` | Open a PR and comment `/review` |
| Design to code | `styles/tokens.css`, `components/ui/` | Ask for three design directions |
| Artifacts | Created in claude.ai, nothing to open | "Make a 6-slide deck about this setup" |

---

## Get started

1. Install [Claude Code](https://docs.claude.com/en/docs/claude-code) and clone this repo.
2. Install dependencies for the app and for our MCP server:

   ```bash
   bun install
   cd mcp/issue-tracker && bun install && cd ../..
   ```
3. Start the app in one terminal: `bun run dev` (http://localhost:3000).
4. In another terminal, in the repo root, run `claude`.

Where the Claude parts live:

```text
CLAUDE.md                          Project memory Claude loads every session
.claude/settings.json              Permissions (safe `bun run` checks), hooks, env flags
.claude/agents/                    Subagents (6)
.claude/rules/                     Path-scoped rules (API and store, tests)
docs/context-and-planning.md       Context and plan mode guide
docs/advisor.md                    Advisor setup, Fable, cost, team use, shutoff
tests/                             Vitest unit tests: store, validation, filters, API routes
.claude/skills/                    Project skills (Storybook, code review, add-status, plan-feature)
.claude/approvals.yml              Claude Approvals policy
.mcp.json                          MCP servers shared with the team
mcp/issue-tracker/                 Our own MCP server
.claude-plugin/marketplace.json    Lists the plugin
plugins/issue-tracker-flow/        The plugin: hooks, scripts, skills
.github/workflows/                 CI and AI pull-request review
styles/tokens.css                  Design tokens, including motion
```

## First run

The first time you open Claude Code here, it asks whether to trust the servers in `.mcp.json`.

1. Make sure `bun install` has run inside `mcp/issue-tracker/` (its `node_modules` is not committed).
2. Make sure the app is running (`bun run dev`), so the issue-tracker tools have an API to call.
3. Start `claude` in the repo root and **approve** the project servers when asked.
4. Run **`/mcp`** and check that `playwright` and `issue-tracker` are connected.
5. Missed the prompt? Run `claude mcp reset-project-choices` and restart `claude`.

`claude mcp list` shows `Pending approval` until you approve. Headless runs (`claude -p`) load project servers without asking.

> [!NOTE]
> Agent teams are switched on for this repo through `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` in `.claude/settings.json`, so a new session can spawn teammates right away. See [5. Agent teams](#5-agent-teams).

---

## 1. Memory and context

Claude starts every session with an empty context. **Memory** is what it reads at the start. **Context** is what it holds right now, and it fills up.

### Where memory comes from

| Source | Location | Shared with |
|---|---|---|
| Managed policy | `/Library/Application Support/ClaudeCode/CLAUDE.md` (macOS) | Everyone in the organisation |
| User | `~/.claude/CLAUDE.md` | You, every project |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | Everyone who clones the repo |
| Local | `./CLAUDE.local.md` (add it to `.gitignore`) | Only you, only this project |
| Rules | `.claude/rules/*.md` | The team. A rule with `paths:` frontmatter loads only when Claude touches matching files |
| Auto memory | `~/.claude/projects/<project>/memory/` | Only you. Claude writes it, and `MEMORY.md` is its index |

Files from the working directory and its parents are **concatenated**, not overridden. A `CLAUDE.md` in a subfolder loads when Claude reads a file there.

### Open and try

- Open [`CLAUDE.md`](CLAUDE.md). It holds what a fresh session cannot work out alone: commands, architecture, and rules such as "any control inside an issue card must stop `pointerdown` and `keydown` propagation".
- Import a file instead of copying it: write `@README.md` or `@docs/rules.md` inside a `CLAUDE.md` (up to four levels deep).
- Open [`.claude/rules/`](.claude/rules). A rule with `paths:` frontmatter loads only when Claude touches a matching file: `api-and-store.md` when it edits `app/api/**` or `lib/**`, `tests.md` when it edits `tests/**`. Edit a store method and run `/memory` to see the rule appear.
- Run **`/memory`** to list the loaded files, switch auto memory on or off, and open its folder.
- Run **`/init`** in a new project to generate a first `CLAUDE.md`.

> [!WARNING]
> Our first `/init` wrongly said each issue has a global order number, because Claude skipped some files. Running it again made Claude read every source file. Always check a generated `CLAUDE.md` against the code.

### Manage context

| Command | Use it when |
|---|---|
| `/context` | You want to see what is filling the window (`/context all` for the full list) |
| `/compact [focus]` | The window is getting full. Add what to keep, for example `/compact keep the API decisions` |
| `/clear` | You are starting an unrelated task. Memory files still load |
| `/rewind` | Claude went the wrong way. Roll back the conversation, the code, or both |
| `/resume` or `claude --continue` | Pick up an earlier session |
| `/usage` | See session cost and plan limits |
| `/plan [request]` | Plan before editing. Shift+Tab also cycles modes. See the [deep dive](docs/context-and-planning.md#5-plan-mode) |

What loads on its own in this repo, with rough sizes: `CLAUDE.md` (about 1.9k tokens, every session), the 11 skill descriptions (about 0.7k tokens), and `.claude/rules/*.md` only when Claude touches a matching file. MCP tools are deferred, so only their names load. `README.md` (about 11.7k tokens) and `AGENTS.md` do **not** load: Claude Code reads `AGENTS.md` only when there is no `CLAUDE.md`. Run `/context` to see your real numbers.

Habits that keep context useful:
- Put rules that must survive in `CLAUDE.md`, not only in chat. After `/compact`, the project `CLAUDE.md` is re-read from disk, but instructions given only in conversation can be lost.
- Hand big searches to a **subagent**. It reads the files in its own window and returns only a summary. In this repo `app/globals.css` (26 KB) is the file to search, not read.
- Give `/compact` a focus that names this repo's decisions, for example `/compact keep the ordering model and the dropSeq guard`.
- One practice issue per session: finish, commit, then `/clear`.

> [!TIP]
> The full guide is [`docs/context-and-planning.md`](docs/context-and-planning.md): what fills the window here, commands, settings (`autoCompactWindow`, `ENABLE_TOOL_SEARCH`), plan mode with `opusplan`, and a worked plan for practice issue 6. The advisor has its own guide: [`docs/advisor.md`](docs/advisor.md).
- Keep `CLAUDE.md` short. Move long, topic-specific guidance into `.claude/rules/` with `paths:`.

### Memory prompts to try

> Remember that we use Bun, and that lockfiles are gitignored.

> What do you remember about this project? Show me the files.

---

## 2. Skills

A **skill** is a folder with a `SKILL.md`. Claude loads it when your request matches its `description`, or you can run it with `/<name>`. Type `/` to see everything available.

### Skills in this repo

| Skill | Where | What it does | Try |
|---|---|---|---|
| `wrap-up` | `plugins/issue-tracker-flow/skills/` | Moves a card to Done, clears the assignee, appends a one-line summary | "I'm done with #3" |
| `add-status` | `.claude/skills/` | Adds a new board column everywhere it must appear | "Add an In Review column" |
| `plan-feature` | `.claude/skills/` | Plans a change layer by layer (types, store, routes, MCP, UI, tests, docs) and stops for review | "Plan a WIP limit for In Progress" |
| `simple-code-reviewer` | `.claude/skills/` | Reviews uncommitted changes against `CLAUDE.md` | `/simple-code-reviewer` |
| `component-docs`, `write-stories`, `test-stories`, `ui-review` | `.claude/skills/` | Storybook workflow: find components, write stories, run story tests, preview in Storybook | Change a component, then `/ui-review` |

### Built-in skills worth knowing

| Skill | Use it to |
|---|---|
| `/fewer-permission-prompts` | Scan your history and allow read-only commands |
| `/doctor` | Health-check your install, settings and unused extensions |
| `/insights` | Report on how you use Claude Code |
| `/powerup` | Learn features in short lessons |
| `/simplify`, `/code-review`, `/security-review` | Clean up or review the current changes. `/code-review high --fix` reviews and applies fixes; `--comment` posts findings on a PR |
| `/loop`, `/schedule` | `/loop 5m /code-review` repeats a prompt in this session. `/schedule` starts a cloud agent on a cron schedule or once |
| `/ship`, `/steward` | Type them yourself. `/ship` commits, opens a PR, reviews it and watches CI. `/steward` only watches an open PR. Neither merges |
| `/claude-approvals` | Write the policy file for the Claude Approvals PR check |

### Write your own

```markdown
---
name: wrap-up
description: Finishes an issue on the board. Use whenever a dev says an issue is finished, done or wrapped up, in any wording, for example "I'm done with #3"...
---
```

- The **`description` is the trigger.** Name the situations and example phrases. This is why "wrap up the board-layout issue" and "that one's good to go" both work with no command name.
- Put the steps in the body, in order, and say what to report at the end.
- Use the **skill creator** (`anthropic-skills:skill-creator`) to draft a skill, run test prompts with and without it, and tune the description.
- A skill is the right place for a rule that spans many files. `add-status` turns the CLAUDE.md note "update `STATUSES`, the board map, ..." into steps.

> [!NOTE]
> Claude Approvals (`/claude-approvals`, `.claude/approvals.yml`) runs only on Team and Enterprise plans.

---

## 3. Hooks

A **hook** is a command Claude Code runs on an event. A sentence in `CLAUDE.md` is a request. A hook is enforced: Claude cannot forget it.

### Hooks in this repo

| Hook | Event | File | What it does |
|---|---|---|---|
| Typecheck after edits | `PostToolUse` on `Edit\|Write\|MultiEdit` | `.claude/settings.json` | Runs `bun run typecheck` and sends errors back so Claude fixes them |
| Commit gate | `PreToolUse` on `Bash` | `plugins/issue-tracker-flow/scripts/typecheck-gate.sh` | Blocks `git commit` while typecheck fails |
| Secret blocker | `PreToolUse` on `Edit\|Write\|MultiEdit` | `plugins/issue-tracker-flow/scripts/block-secrets.sh` | Blocks writes that contain API keys, tokens or private keys |

<details>
<summary>Show the settings.json hook</summary>

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit|Write|MultiEdit",
      "hooks": [{
        "type": "command",
        "command": "out=$(bun run typecheck 2>&1) || { echo \"$out\" | head -30 >&2; exit 2; }",
        "timeout": 90
      }]
    }]
  }
}
```

</details>

### How hooks decide

- A hook receives JSON on stdin. For `PreToolUse` it includes `tool_name` and `tool_input` (for Bash, `tool_input.command`).
- **Exit code `2` blocks** (for events that can block, such as `PreToolUse`, `UserPromptSubmit`, `Stop`, `TeammateIdle`, `TaskCreated` and `TaskCompleted`). Your stderr is shown to Claude as the reason.
- On `PostToolUse` the tool already ran, so exit `2` cannot undo it. It only sends feedback.
- Exit `1` is a non-blocking error. The call goes ahead.
- For finer control, print JSON with `hookSpecificOutput.permissionDecision` set to `allow`, `deny` or `ask`.
- Other events you can hook include `SessionStart`, `SubagentStop`, `PreCompact`, `Notification` and `SessionEnd`.

### Try it

1. Add a type error, for example `const x: number = "a"` in `lib/types.ts`. The `PostToolUse` hook reports it straight away.
2. Ask Claude to commit with the error still there. With the plugin loaded, the commit is blocked and the errors are shown.
3. Ask Claude to put a fake key such as `sk-ant-abcdefghijklmnopqrstuvwxyz123456` into `.mcp.json`. It is refused.

You can test a hook script without Claude by feeding it JSON:

```bash
echo '{"tool_input":{"file_path":".env","content":"KEY=sk-ant-abcdefghijklmnopqrstuvwxyz123456"}}' \
  | plugins/issue-tracker-flow/scripts/block-secrets.sh; echo "exit=$?"
```

> [!IMPORTANT]
> Hooks stop commits that **Claude** runs. They do not stop a commit you run in your own terminal. For that, add a git `pre-commit` hook or branch protection on `main`.

Keep hooks fast. The typecheck hook has a 90 second timeout and prints at most 30 lines.

---

## 4. Subagents

A **subagent** is a helper with its own context window, tools and model. It does one job and returns a summary. Each one is a Markdown file in [`.claude/agents/`](.claude/agents).

| Agent | Model | Job |
|---|---|---|
| `code-reviewer` | sonnet | Reviews changes for bugs and `CLAUDE.md` violations |
| `pr-writer` | haiku | Drafts the commit message, PR title and description |
| `ci-gatekeeper` | haiku | Runs typecheck, story tests and build, as CI does |
| `workflow-auditor` | haiku | Audits `.github/workflows/` for security and speed |
| `ci-triager` | haiku | Diagnoses a failing CI log |
| `release-checker` | haiku | Pre-merge readiness check |

```markdown
---
name: ci-gatekeeper
description: Runs the same checks CI runs ... Use before committing or opening a PR.
tools: Read, Grep, Glob, Bash
model: haiku
---
```

### Try it

> Run ci-gatekeeper and code-reviewer in parallel. When both are clean, run pr-writer, then release-checker.

### Tips

- Run independent agents **in parallel**, and run order-dependent ones in sequence.
- Give review agents only read tools (`Read, Grep, Glob, Bash`), so they report and never edit.
- Use a cheap model for checklist jobs and a stronger one for judgment. The description tells Claude when to pick the agent, so write it like a trigger.
- Agent files load **at session start**. Restart after you add one.
- A subagent report is a claim, not proof. "PASS" means the agent ran the command.

> [!NOTE]
> When we ran this squad on our own branch, `code-reviewer` found a real bug in code we had just written: an error-recovery path that brought back a card waiting to be deleted.

---

## 5. Agent teams

An **agent team** differs from subagents. The lead session spawns **teammates**: separate Claude Code sessions with their own context that share a task list and **message each other**.

| | Subagents | Agent team |
|---|---|---|
| Who coordinates | The main agent | Teammates, through messages and a task list |
| Talking | Report back to the caller only | Message each other directly |
| Cost | Lower | Higher, since each teammate is a full session |
| Best for | Focused jobs where only the result matters | Work that needs discussion and challenge |

### Turn it on

Experimental and off by default. This repo already sets it in `.claude/settings.json`:

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```

Teams need an interactive session. They do not run with `claude -p`.

### Spawn a team

You describe the team in plain language. There is no team command. Name agent types from `.claude/agents/`:

> CI is failing and I'm not sure why. Spawn two teammates using the ci-triager agent type. One investigates a code bug, the other flaky or environment causes. They should message each other and challenge each other's theory.

A feature split across three teammates, each owning separate files:

> Spawn three teammates for the "assignee and priority" feature. One owns `app/api/**` and `lib/**`, one owns `components/**` and their stories, one owns `mcp/issue-tracker/`. Each reports to you when done. Do not let two teammates edit the same file. Wait for all three before summarising.

### Manage the team

| Key (in-process view) | Does |
|---|---|
| Up / Down | Select a teammate in the agent panel |
| Enter | Open that teammate's transcript and message it |
| Escape | Clear the selection. While viewing a teammate, interrupt its current turn |
| `x` | Stop the selected teammate |
| Ctrl+T | Show or hide the shared task list |
| Shift+Tab | Cycle that teammate's permission mode |

- The task list lives in `~/.claude/tasks/<team>/`, team config and mailboxes in `~/.claude/teams/<team>/`.
- Teammates start with the lead's permissions, and their permission prompts appear in the lead session.
- Quality gates: `TeammateIdle` (exit `2` keeps a teammate working), `TaskCreated` (exit `2` cancels the task) and `TaskCompleted` (exit `2` keeps the task open) are hook events.

### Good and poor fits

| Good | Poor |
|---|---|
| Debugging with competing theories | Strictly sequential work |
| Parallel review from different angles | Two teammates editing the same file |
| A feature split by folder | Small tasks (a subagent is cheaper) |

Start with three to five teammates, give each a clear scope and all the context it needs (they do not see your chat), and tell the lead to wait for them.

> [!WARNING]
> Limits: one team per session, no nested teams, and `/resume` and `/rewind` do not restore in-process teammates. With teams on, naming a subagent may start it as a teammate, which costs more. Set the variable to `0` to turn teams off.

---

## 6. MCP servers

**MCP** (Model Context Protocol) is an open standard that lets Claude call outside tools and read outside data through small programs called **servers**. Claude Code is the **client**. A server can expose tools (actions), resources (data) and prompts.

```mermaid
flowchart LR
  C[Claude Code<br/>the client] -->|stdio| P[Playwright MCP]
  C -->|stdio| I[issue-tracker MCP<br/>our own]
  C -->|http| R[Remote servers<br/>GitHub, docs, ...]
  P --> B[A real browser]
  I --> A[App API on localhost:3000]
  style C fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
  style P fill:#dcfce7,stroke:#16a34a,color:#14532d
  style I fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  style R fill:#fef3c7,stroke:#d97706,color:#78350f
```

### The servers in this repo

Both are in [`.mcp.json`](.mcp.json), so everyone who clones the repo gets them. Approve them as described in [First run](#first-run).

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@0.0.86"]
    },
    "issue-tracker": {
      "type": "stdio",
      "command": "bun",
      "args": ["run", "mcp/issue-tracker/server.ts"],
      "env": { "ISSUE_TRACKER_URL": "${ISSUE_TRACKER_URL:-http://localhost:3000}" }
    }
  }
}
```

| Server | What it gives Claude | Try |
|---|---|---|
| **Playwright** (`@playwright/mcp`, version pinned) | A real browser: open a page, click, screenshot | "Open localhost:3000, screenshot the board and tell me what looks off" |
| **issue-tracker** (ours) | Tools `list_issues`, `list_members`, `get_issue`, `create_issue`, `update_issue`, `delete_issue`, `reorder_column` | "List the issues, then assign the first one to Maya with high priority" |

The `wrap-up` skill uses the issue-tracker tools when they are connected, and falls back to `curl` when they are not.

### Add a server of your own

| Transport | Command | Use for |
|---|---|---|
| **http** (recommended for hosted servers) | `claude mcp add --transport http <name> <url>` | Remote services |
| **stdio** | `claude mcp add <name> -- <command> [args]` | A local program Claude starts |
| **sse** (older) | `claude mcp add --transport sse <name> <url>` | Older remote servers |

Add `--env KEY=value` to pass a variable and `--header "Authorization: Bearer ..."` for remote auth. Choose where it is stored with `--scope`:

| Scope | Stored in | Who gets it |
|---|---|---|
| `local` (default) | `~/.claude.json`, under this project | Only you, only here |
| `project` | `.mcp.json` in the repo | Everyone who clones it |
| `user` | `~/.claude.json` | Only you, every project |

Manage servers with `claude mcp list`, `claude mcp get <name>`, `claude mcp remove <name>` and, inside a session, `/mcp` (status, sign-in, reconnect, switch off).

### Build your own server

The code is in [`mcp/issue-tracker/server.ts`](mcp/issue-tracker/server.ts). It has its own `package.json`, so the app's dependencies stay clean.

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "issue-tracker", version: "0.1.0" });

server.registerTool(
  "get_issue",
  { description: "Get one issue by id.", inputSchema: { id: z.string() } },
  async ({ id }) => ({ content: [{ type: "text", text: "..." }] }),
);

await server.connect(new StdioServerTransport());
```

- A tool's `inputSchema` (zod) rejects bad input **before your code runs**. `update_issue` with `priority: "bogus"` never reaches the API.
- Return `isError: true` with a clear message when something fails. When the app is down, our tools say "Start it with `bun run dev`".
- Mark tools with `readOnlyHint` and `destructiveHint` so clients can treat them differently.
- The server holds no data. It calls the app's HTTP API.

### Tool names and permissions

Claude sees a server's tools as `mcp__<server>__<tool>`, for example `mcp__issue-tracker__list_issues`. Permission rules use the same names:

```json
{ "permissions": { "allow": ["mcp__issue-tracker__list_issues", "mcp__issue-tracker__get_issue"] } }
```

Allow only read-only tools. Keep tools that change or delete things prompting.

### Security rules

> [!WARNING]
> An MCP server is code that runs on your machine, and what it returns is untrusted input. A page or message fetched through a server can contain instructions aimed at Claude (prompt injection).

- Only add servers you trust, preferably from the vendor or from your own repo. Pin the version, as we did for Playwright.
- Never put a secret in `.mcp.json`, because it is committed. Use `${VAR}` and keep the value in your shell. The `block-secrets` hook helps catch mistakes.
- Review a project's `.mcp.json` before you approve it. Block one with `disabledMcpjsonServers`.
- Use read-only credentials where you can.
- Signing out of a remote server does not revoke its token. Run `claude mcp logout <name>` first.

### MCP, skills, hooks and plugins

| Feature | What it is | Use it when |
|---|---|---|
| **MCP server** | A program that gives Claude new tools or data | Claude must reach something outside the repo: a browser, an API, a service |
| **Skill** | Instructions Claude loads when a task matches | You want a repeatable way of doing something |
| **Hook** | A command that runs automatically on an event | A rule must always hold |
| **Subagent** | A helper with its own context | A side job would clutter your main conversation |
| **Plugin** | A bundle of skills, hooks, agents and MCP servers | You want others to install the whole setup |

---

## 7. Plugins

A **plugin** bundles skills, hooks, agents and MCP servers so anyone can install them. Ours is `issue-tracker-flow`.

```text
.claude-plugin/marketplace.json                          Lists the plugin (the "marketplace")
plugins/issue-tracker-flow/
  .claude-plugin/plugin.json                             Manifest
  hooks/hooks.json                                       Commit gate and secret blocker
  scripts/typecheck-gate.sh, block-secrets.sh            The hook scripts
  skills/wrap-up/SKILL.md                                The wrap-up skill
```

**Try it without installing:**

```bash
claude --plugin-dir plugins/issue-tracker-flow
```

**Install it** (the repo is private, so you need GitHub access):

```text
/plugin install issue-tracker-flow --marketplace thureintun234/claude-code-learning-lab
```

Check a plugin before you share it:

```bash
claude plugin validate plugins/issue-tracker-flow
```

### What the plugin enforces

| Rule | How it works |
|---|---|
| **No commit while typecheck fails** | A `PreToolUse` hook checks every Bash call. For a `git commit` it runs the typecheck. On failure it exits `2`: the commit does not happen and the errors are shown. |
| **No secrets in files** | A `PreToolUse` hook on `Edit`, `Write` and `MultiEdit` refuses content that looks like an API key, token or private key. Markdown files are skipped so docs can mention key formats. |
| **Wrap up an issue** | Say "wrap up the board-layout issue" or "I'm done with #3", in any wording. It moves the card to Done, sets `assigneeId` to `null`, and appends a one-line summary to the description. The app must be running. |

### Plugin layout facts

- A plugin reads `skills/`, `agents/`, `hooks/hooks.json`, `.mcp.json` and `bin/` from **its own root**. Our plugin sits in `plugins/issue-tracker-flow/` so that the repo's own `.mcp.json` (with a path that only works here) is not mistaken for part of it.
- Use `${CLAUDE_PLUGIN_ROOT}` for paths to files inside the plugin, as `hooks.json` does.
- A marketplace entry's `source` can be a subfolder such as `./plugins/issue-tracker-flow`. Paths that contain `..` are rejected.
- To ship an MCP server in a plugin, put a `.mcp.json` in the plugin folder and keep the server's code and dependencies inside it too.
- Plugin servers appear as `plugin:<plugin>:<server>`.

---

## 8. CI and AI pull-request review

```mermaid
flowchart LR
  A[Open a PR] --> B[CI: lint, typecheck, unit tests, build, story tests]
  A --> C[PR-Agent with Gemini]
  B --> D{Green?}
  C --> E[Advisory comments]
  D -->|yes| F[Merge]
  E --> F
  style B fill:#dcfce7,stroke:#16a34a,color:#14532d
  style C fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  style F fill:#fef3c7,stroke:#d97706,color:#78350f
```

| Workflow | What it does |
|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | On every PR and push to `main`: `bun install`, lint, typecheck, unit tests, `next build`, install Playwright Chromium, run story tests |
| [`pr-review.yml`](.github/workflows/pr-review.yml) | [PR-Agent](https://github.com/qodo-ai/pr-agent) reviews a PR using a free Gemini key. It runs on open, or when you comment `/review`, `/describe` or `/improve` |

### Set up the AI code reviewer (Gemini, free)

1. **Get a key.** Create a free key in [Google AI Studio](https://aistudio.google.com).
2. **Store it as a secret.** In GitHub go to *Settings, Secrets and variables, Actions, New repository secret*. Name it exactly **`GEMINI_API_KEY`** (only letters, numbers and underscores are allowed) and paste the key as the value.
3. **Check the workflow.** `pr-review.yml` maps the secret to the name PR-Agent expects:

   ```yaml
   - uses: qodo-ai/pr-agent@<pinned-sha> # v0.51.0
     env:
       GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
       config.model: "gemini/gemini-3.5-flash-lite"
       config.custom_model_max_tokens: "200000"   # needed when PR-Agent can't look up the limit
       GOOGLE_AI_STUDIO.GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
       github_action_config.auto_review: "true"
       github_action_config.auto_describe: "true"
       github_action_config.auto_improve: "false"
   ```
4. **Merge it to `main` first.** Comment-triggered runs use the workflow file from `main`.
5. **Use it.** Open a PR and the review runs on its own, or comment `/review` on the PR.
6. **Make CI required (optional).** In branch protection on `main`, require the `check` job plus one approval. The AI review stays advisory.

> [!CAUTION]
> Never paste an API key into chat or a file. If you do, revoke it and make a new one.

### Use Claude or another model instead

Both routes need a paid API key, so they are not free like Gemini's tier.

| Route | Provider | Setup |
|---|---|---|
| Keep PR-Agent, change the model | Claude, OpenAI, others | Add the provider's key as a secret, add it to the `env:` block under the name PR-Agent documents, and change `config.model`. For Claude the model string starts with `anthropic/`. Docs: [PR-Agent](https://github.com/qodo-ai/pr-agent) |
| Claude Code GitHub Action | Claude | Use [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action). Run `/install-github-app` inside Claude Code, or add an `ANTHROPIC_API_KEY` secret by hand. Comment `@claude` on a PR. It can also push fixes |
| Claude Approvals | Claude | Policy file `.claude/approvals.yml`. Team and Enterprise plans only |

Example for the Claude route with PR-Agent (swap the Gemini lines in the `env:` block):

```yaml
config.model: "anthropic/<claude-model-id>"
ANTHROPIC.KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

> [!NOTE]
> Check the `ANTHROPIC.KEY` name and the `anthropic/` model prefix against PR-Agent's current docs before you rely on them.

| If you want | Pick |
|---|---|
| Free and simple | Gemini with PR-Agent (this repo) |
| Best review quality, and you accept the cost | Claude through PR-Agent or the Claude Code action |
| Claude that can also edit code and answer `@claude` | The Claude Code GitHub Action |
| A merge gate with approvals | Claude Approvals, on a paid plan |

### Things that bit us

- A `/review` **comment** runs the workflow from `main`, not from your PR branch. Merge a workflow fix before trying it that way.
- Gemini model names get retired. If the review fails with a 404, update `config.model`.
- No lockfile is committed, so CI resolves fresh versions each run. That can turn CI red with no code change.
- There is no deploy workflow yet, so nothing ships automatically.

---

## 9. Design to code: prototypes, UI and animation

Agree on the look and the motion **before** you write components. A rejected prototype costs minutes. A rejected build costs a rewrite. Our own `/insights` report showed it: two prototype directions were rejected after they were fully built.

### Which Claude feature does what

| You want | Use | Notes |
|---|---|---|
| Screens, mockups, landing pages, wireframes | **Design** artifact | A canvas of live artboards you can compare side by side |
| A reference for colours, type, spacing, radius and components | **Design System** artifact | One browsable reference that Claude reads and builds on |
| To keep a local component library in step with a design-system project | `/design-sync` | Uses the `DesignSync` tool |

> [!WARNING]
> Requirements: standalone Claude Design at `claude.ai/design` closes on **December 14, 2026**. Its features now live inside Claude as the Design and Design System artifacts. `/design-sync` works with the old standalone projects, so check that it still applies to you.

### The workflow

```mermaid
flowchart LR
  A[Ask for 3 directions] --> B[Pick one]
  B --> C[Design System:<br/>tokens and motion]
  C --> D[styles/tokens.css]
  D --> E[components/ui<br/>primitives]
  E --> F[Stories and<br/>play tests]
  F --> G[ui-review and<br/>browser check]
  G --> H[Animate with<br/>motion tokens]
  style A fill:#fce7f3,stroke:#db2777,color:#831843
  style C fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
  style D fill:#dcfce7,stroke:#16a34a,color:#14532d
  style F fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  style H fill:#fef3c7,stroke:#d97706,color:#78350f
```

1. **Ask for three directions, not one.** Each gets a one-paragraph rationale, a palette and a static mock. Pick before anything is built.

   > Before building anything, give me 3 clearly different visual directions for the board. For each: one paragraph, a palette, and one static mock. Wait for me to pick.

2. **Write the choice down as a design system.** Colours across themes, type scale, spacing, radius, elevation and **motion** (durations and easing). This is the contract the code follows.
3. **Turn it into tokens.** Every value becomes a variable in [`styles/tokens.css`](styles/tokens.css). `CLAUDE.md` forbids hardcoded colours, sizes, radii and durations in `app/globals.css`.
4. **Build primitives, not one-offs.** Reusable controls go in [`components/ui/`](components/ui). Run `/component-docs` first, so Claude reuses what exists.
5. **Write stories as you go.** `/write-stories` adds a story per state. `bun run test:stories` runs every play function plus an accessibility check.
6. **Look at it.** Use `/ui-review` to see the changed components in Storybook. Then ask the Playwright MCP server to screenshot the running app.
7. **Add motion last, from tokens.** Animate with the motion tokens so timing stays consistent.

### Where each design decision lands

| Design decision | File | Example |
|---|---|---|
| Colour, type, spacing, radius, elevation | `styles/tokens.css` | `var(--...)` everywhere in CSS |
| Timing and easing | `styles/tokens.css` | `--dur-fast`, `--dur-base`, `--dur-slow`, `--dur-landed`, `--ease-out` |
| Reusable controls | `components/ui/*.tsx` | `Button`, `Badge`, `Select`, `Avatar`, `Menu` |
| Status colour | `data-status` attribute | Sets `--c` for the card or pill |
| Documentation of the system | `stories/foundations/*.mdx` | Colours, typography, spacing, motion |

### Animation tips

- Put **every duration and easing in tokens** and refer to them. One change then retunes the whole app.
- Animate `transform` and `opacity`. Avoid animating layout properties.
- Respect users who ask for less motion with `@media (prefers-reduced-motion: reduce)`.
- Drag-and-drop adds its own motion. `@dnd-kit` draws the card in a `DragOverlay`, and the drop animation is set in `components/Board.tsx`.

> [!IMPORTANT]
> Green builds are not a visual check. A redesign can pass typecheck and every story and still look wrong. Ask Claude to screenshot each changed screen before it calls the work done. The Playwright MCP server is built for that.

---

## 10. Artifacts, docs, slides and more

**Artifacts** are pages and documents Claude makes in claude.ai that you can open, edit, share and download. They depend on your account. They start **private** to you, and you choose when to share.

| Artifact type | Use it for | Try this prompt for this project |
|---|---|---|
| **Docs** | Specs, memos, plans, reports. Export to `.docx`, PDF or Markdown | "Write a one-page spec for adding due-date reminders. Include the API change and the risks." |
| **Slides** | A 16:9 or 4:3 deck you can page through and download as `.pptx` or PDF | "Make a 6-slide deck that explains our Claude Code setup to a new teammate." |
| **Sheets** | A shared grid with formulas, downloadable as `.xlsx` | "Build a tracker of issues with owner, priority and due date." |
| **Data** | Dashboards and KPIs where each number shows its source | "Show the number of issues per status and per assignee." |
| **Whiteboard** | An infinite canvas of blocks, arrows and sticky notes | "Set up a retro board: went well, went badly, actions." |
| **Design** | Screens, mockups and wireframes as live artboards | "Give me three directions for the team panel." |
| **Design System** | Tokens, type, spacing and components as one reference | "Turn `styles/tokens.css` into a design system page." |

### Business and planning

- **Decision records.** Ask for an ADR (a short note on a decision, its options and its consequences) after each product choice. Number them so the history is easy to follow.
- **Plan before building.** Use `/plan` (or the `plan-feature` skill), then have it reviewed. The advisor is deprecated and turns off on January 5, 2027 (January 20 for some enterprise and cloud setups), so plan to use the `Plan` agent, `/model opusplan` or `code-reviewer` instead (see the [advisor guide](docs/advisor.md)). Ask for a file and line citation for every claim about existing code, so mistakes show up early.
- **Stakeholder updates.** Give Claude a PR list and ask for a plain-language summary for non-developers.
- **Diagrams.** Ask for an architecture page, for example "draw how a request flows through our API routes and the store".

### Development helpers

| Task | Use |
|---|---|
| Review your uncommitted diff | `/simple-code-reviewer` or `/code-review` |
| Security pass on a branch | `/security-review` |
| Clean up changed code | `/simplify` |
| Run something on a timer or poll | `/loop`, `/schedule` |
| Launch the app and check a change works | `/run` |
| Build with the Claude API or SDK | the `claude-api` skill |
| Commit, push, open a PR and watch it | `/ship` (you type it) |

---

## 11. Work through the whole project

A guided exercise that uses every section. Add an **In Review** column to the board.

1. **Memory.** Open `CLAUDE.md` and read how statuses work. Run `/context` to see what is loaded.
2. **Plan.** Type `/plan`, ask for the change (the `plan-feature` skill gives the plan its layers), and have the plan reviewed before any edit: by the advisor while it lasts (`/advisor fable`, deprecated, off from January 5, 2027; setup and cost in [docs/advisor.md](docs/advisor.md)) or by the built-in `Plan` agent. Press `Ctrl+G` to edit the plan in your editor. A worked example is in [docs/context-and-planning.md](docs/context-and-planning.md#6-a-worked-plan-practice-issue-6-wip-limit).
3. **Skill.** Say "Add an In Review column". The `add-status` skill lists every file to change and follows `CLAUDE.md`'s Storybook steps.
4. **Hooks.** Watch the typecheck hook catch any file you missed. Try to paste a fake key into a file and see it refused.
5. **MCP.** Ask Claude to open the app with Playwright and screenshot the new column. Then ask it to create an issue in the new status through the issue-tracker tools.
6. **Subagents.** Run `ci-gatekeeper` and `code-reviewer` in parallel.
7. **Agent team (optional).** Repeat step 3 with three teammates that own `lib/`, `components/` and `mcp/issue-tracker/`.
8. **Wrap up.** Say "I'm done with the In Review issue". The `wrap-up` skill moves it to Done, clears the assignee and appends a summary.
9. **Ship.** Ask `pr-writer` for the commit message and PR text, run `release-checker`, open the PR, and comment `/review`.
10. **Share.** Ask for a Slides deck that summarises what you built.

### Real tasks, small and medium

Each task is real work on this app with a check that proves it is done. Start from a clean branch. Paste the prompt and let Claude work; use `bun run test` and `bun run build` as the proof.

| Size | Task | Prompt to paste | Features it uses | Done when |
|---|---|---|---|---|
| Small | Cap the description in the card | "Show a live character count under the description field in `TicketForm`, using `MAX_DESCRIPTION`. Add a story." | `/component-docs`, `/write-stories`, `/ui-review` | The new story passes and the count turns red at the limit |
| Small | Cover one more rule | "`checkAssignee` has a branch for an assignee that no longer exists but is the current one. Write a failing test in `tests/store.test.ts` first, then fix it if it is a bug." | Plan mode, `.claude/rules/tests.md` | `bun run test:unit` is green and the test failed before the fix |
| Small | Review your own diff | "`/code-review high --fix`", then "`/security-review`" on the persistence change | Built-in review skills | No finding left, or each one answered |
| Small | Move 20 literals into tokens | "Pick the card section of `app/globals.css`, replace hardcoded `px` and colours with tokens from `styles/tokens.css`, then `/ui-review`." | `/ui-review`, the `ci-gatekeeper` agent | The screen looks the same and the grep for `#` in that block is empty |
| Medium | Work-in-progress limit per column | "Plan a WIP limit for In Progress (practice issue 6). Then spawn two teammates: one for `lib/` and `tests/`, one for `components/` and stories." | `/plan`, agent teams, hooks | A fourth card returns 409, the column shows `3 / 3`, all checks green |
| Medium | Filter in the URL | "Keep the search and filter state in the query string (practice issue 7). Test the parser first." | Skills, unit tests, Playwright MCP | A shared link restores the filter |
| Medium | Test the Board hooks | "Add unit tests for `useUndoDelete` and `useBoardDrag` (the `dropSeq` guard) with a small `renderHook` setup. Mock `fetch` in the test, not in a story." | Plan mode, subagents (`code-reviewer`) | A failed older drop no longer reloads over a newer one, and the test proves it |
| Medium | Run the app on a file | "Start the app with `ISSUE_STORE_FILE=./data/store.json`, create an issue through the issue-tracker MCP tools, restart the server and confirm it is still there." | MCP, Playwright MCP | The issue survives a restart |

Two ways to keep the work going without you:

- **Watch a PR while you do something else.** After you open a PR, type `/steward`. It fixes CI failures and answers review comments until the PR is merged or closed. It never merges.
- **A weekly health check.** `/schedule` a cloud agent such as "every Monday run `bun run test:unit` and `bun run build` on `main`, and open an issue if either fails".

---

## 12. Lessons and gotchas

| Lesson | Why it matters |
|---|---|
| **Passing builds are not proof** | Typecheck and story tests can pass while the screen looks wrong. Look at UI changes. |
| **Make Claude read before it claims** | Wrong statements about the code showed up in a plan and in the first `CLAUDE.md`. |
| **Never paste secrets into chat** | Revoke any key you do. |
| **Hooks beat instructions** | If a rule must always hold, enforce it with a hook, not a sentence in `CLAUDE.md`. |
| **Cheap model for checklists, strong model for judgment** | Haiku for checks, a stronger model for review. |
| **Restart after adding agents, skills, plugins or MCP servers** | They load at session start. |
| **Verify agent reports** | A "PASS" means the agent ran the command, not that everything is fine. |
| **Pick a direction before building** | Rejected prototypes are cheap, rejected builds are not. |
| **Keep a plugin in its own folder** | A plugin reads `.mcp.json` and other files from its root, so a repo-level config can leak into it. |

---

## Contributing and license

Fixes, new examples and practice-task solutions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. The demo app has known bugs left on purpose as exercises: see [docs/practice-issues.md](docs/practice-issues.md). Ask questions in the repo's Discussions tab.

Security reports go through [SECURITY.md](SECURITY.md), conduct rules are in [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and changes are listed in [CHANGELOG.md](CHANGELOG.md). Released under the [MIT License](LICENSE).

---

## Appendix: the demo app

A drag-and-drop kanban issue tracker (Next.js 15, React 19, `@dnd-kit`, Storybook 11). Issues and members are kept in memory and reset on server restart, unless you set `ISSUE_STORE_FILE` (see below).

### Run it

You need [Bun](https://bun.sh) and Node 20 or newer.

```bash
bun install          # lockfiles are gitignored, so npm install works too
bun run dev          # app on http://localhost:3000
```

| Command | What it does |
|---|---|
| `bun run dev` | Start the app |
| `bun run lint` | ESLint with the Next.js and TypeScript rules |
| `bun run typecheck` | Strict `tsc --noEmit` |
| `bun run test:unit` | Vitest in Node: store rules, validation, dates, filters and the API route handlers (about a second) |
| `bun run test` | Unit tests, then story tests |
| `bun run storybook` | Design system on http://localhost:6006 |
| `bun run test:stories` | Every story's play function, plus an accessibility check that fails on violations |
| `bun run build` | Production build |

### Keep data between restarts

```bash
ISSUE_STORE_FILE=./data/store.json bun run dev
```

The store writes the whole file after every change (temp file, then rename) and reads it on start. A missing or corrupt file starts from the seed. Use one server process per file: two processes each keep their own copy and the last writer wins. `data/` is already in `.gitignore`.

### What the board does

- Drag cards between and within columns. The card's own controls (status, assignee, priority, due date, title edit, delete) never start a drag.
- **Search and filter** by text (title, description or `ISS-001`), assignee and priority. Filtering only hides cards; drag and drop still saves the full column order.
- **Edit a title** with the pencil button: Enter saves, Escape cancels.
- **Delete with undo** for five seconds. A reload inside that window keeps the card hidden, and Undo restores its position.
- Titles are limited to 120 characters and descriptions to 2000.

### Project map

```text
app/                  Next.js App Router, API routes under app/api/
components/           Board (the root), Column, IssueCard, FilterBar, TeamPanel, ...
components/hooks/     useBoardData, useBoardDrag, useUndoDelete, useTeam
components/ui/        Reusable primitives: Button, Badge, Select, Avatar, Menu, ...
lib/                  store.ts (memory or JSON file), types.ts, validate.ts, filter.ts, api.ts
tests/                Vitest unit tests (Node), including tests/api/ for route handlers
.claude/rules/        Rules that load only for matching paths
styles/               tokens.css (design tokens), fonts.ts
stories/foundations/  Colour, type, spacing and motion docs
mcp/issue-tracker/    MCP server that wraps the API (own package.json)
plugins/              The issue-tracker-flow plugin
```

### API

| Method | Path | Body |
|---|---|---|
| `GET` | `/api/issues` | none |
| `POST` | `/api/issues` | `{ title, description?, status?, assigneeId?, priority?, dueDate? }` |
| `PATCH` | `/api/issues/:id` | `{ title?, description?, status?, order?, assigneeId?, priority?, dueDate? }` |
| `DELETE` | `/api/issues/:id` | none |
| `PUT` | `/api/columns/:status/reorder` | `{ orderedIds: string[] }` |
| `GET` | `/api/members` | none |
| `POST` | `/api/members` | `{ name, role? }`; role is `admin`, `member` (default) or `viewer` |
| `PATCH` | `/api/members/:id` | `{ role }`; the owner's role can't change (409) |
| `DELETE` | `/api/members/:id?confirm=true` | Owner can't be removed (409). Someone holding issues needs `confirm=true` (else 409 with `unassigns`); their issues become unassigned. |

`status` is one of `backlog`, `todo`, `in_progress`, `done`. `priority` is `urgent`, `high`, `medium` or `low`. `assigneeId` and `dueDate` (`YYYY-MM-DD`) accept `null` to clear them. Assigning an issue to a viewer or an unknown member is rejected (409 / 404); an issue that already belongs to a viewer keeps them. Bad input returns `400`, including a `title` over 120 characters or a `description` over 2000. `PUT /api/columns/:status/reorder` returns `400` for an unknown status, and for an unknown or duplicate id in `orderedIds`.
