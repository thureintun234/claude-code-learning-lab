<div align="center">

# Claude Code Learning Lab

**Hands-on notes on skills, hooks, subagents, teams, plugins, CI review and design-to-code**

![Claude Code](https://img.shields.io/badge/Claude_Code-tested-d97757)
![Skills](https://img.shields.io/badge/Skills-tested-8b5cf6)
![Hooks](https://img.shields.io/badge/Hooks-tested-22c55e)
![Subagents](https://img.shields.io/badge/Subagents-tested-3b82f6)
![Plugin](https://img.shields.io/badge/Plugin-validated-f59e0b)
![Agent teams](https://img.shields.io/badge/Agent_teams-partial-lightgrey)

</div>

This repo is a record of what we tried with **Claude Code**, in the order we tried it, with the files to copy. Each section says what a feature is, how we set it up, and what we learned, including what went wrong.

The test subject is a small kanban app (see the [appendix](#appendix-the-demo-app)). It only gives Claude real code to work on, so you can ignore it.

> [!TIP]
> Start with [What we tested](#what-we-tested), then jump to a topic. To follow along, do [Get started](#get-started) first.

## Contents

| Setup | Automation | Design and docs | Reference |
|---|---|---|---|
| [Get started](#get-started) | [4. Hooks](#4-hooks) | [10. Design to code](#10-design-to-code-prototypes-ui-and-animation) | [12. Lessons](#12-lessons-and-gotchas) |
| [What we tested](#what-we-tested) | [5. Subagents](#5-subagents) | [11. More with Claude](#11-more-with-claude-docs-slides-data-and-development) | [Appendix: demo app](#appendix-the-demo-app) |
| [1. Start and /init](#1-start-claude-code-and-init) | [6. Agent teams](#6-agent-teams) | | |
| [2. Built-in skills](#2-built-in-skills-we-used) | [7. The plugin](#7-the-plugin) | | |
| [3. Custom skills](#3-custom-skills-and-the-skill-creator) | [8. MCP servers](#8-mcp-servers) | | |
| | [9. CI and AI review](#9-ci-and-ai-pull-request-review) | | |

---|---|---|---|
| [Get started](#get-started) | [4. Hooks](#4-hooks) | [9. Design to code](#10-design-to-code-prototypes-ui-and-animation) | [11. Lessons](#12-lessons-and-gotchas) |
| [What we tested](#what-we-tested) | [5. Subagents](#5-subagents) | [10. More with Claude](#11-more-with-claude-docs-slides-data-and-development) | [Appendix: demo app](#appendix-the-demo-app) |
| [1. Start and /init](#1-start-claude-code-and-init) | [6. Agent teams](#6-agent-teams) | | |
| [2. Built-in skills](#2-built-in-skills-we-used) | [7. The plugin](#7-the-plugin) | | |
| [3. Custom skills](#3-custom-skills-and-the-skill-creator) | [8. CI and AI review](#9-ci-and-ai-pull-request-review) | | |

---

## Get started

1. Install [Claude Code](https://docs.claude.com/en/docs/claude-code) and clone this repo.
2. Install the demo app's dependencies with `bun install` (see the [appendix](#appendix-the-demo-app)).
3. Run `claude` in the repo folder. It reads [`CLAUDE.md`](CLAUDE.md) and the `.claude/` folder on its own.
4. Try the plugin without installing it: `claude --plugin-dir .`

Where the Claude parts live:

```text
CLAUDE.md              What Claude loads every session
.claude/settings.json  Permissions, hooks, env flags
.claude/agents/        Subagents (6)
.claude/skills/        Project skills
.claude/approvals.yml  Claude Approvals policy (needs a paid plan)
.claude-plugin/        Plugin manifest and marketplace
.mcp.json              MCP servers shared with the team
mcp/issue-tracker/     Our own MCP server
hooks/, scripts/       Plugin hook and its script
skills/                Plugin skill (wrap-up)
.github/workflows/     CI and AI pull-request review
styles/tokens.css      Design tokens, including motion
```

---

## What we tested

| Feature | Where it lives | Status |
|---|---|---|
| `/init` and `CLAUDE.md` | `CLAUDE.md` | **Tested** |
| Built-in skills | n/a | **Tested** |
| Skill creator and custom skills | `.claude/skills/` | **Tested** |
| Hooks | `.claude/settings.json`, `hooks/` | **Tested** |
| Subagents | `.claude/agents/` | **Tested**, 6 agents |
| Agent teams | env var | **Partial**: enabled, a real team not yet verified |
| Plugin and marketplace | `.claude-plugin/` | **Validated**, not yet installed by another person |
| MCP servers | `.mcp.json`, `mcp/issue-tracker/` | **Partial**: our server tested with a client, both servers await approval inside Claude |
| CI (GitHub Actions) | `.github/workflows/ci.yml` | **Tested**, merged |
| AI review with PR-Agent and Gemini | `.github/workflows/pr-review.yml` | **Partial**: merged, a working reply not yet confirmed |
| Claude Approvals | `.claude/approvals.yml` | **Needs a paid plan**: Team or Enterprise |
| Design prototypes to code | `styles/tokens.css`, `components/ui/` | **Partial**: the code path is tested, a design canvas is not yet used |
| Docs, slides, sheets, whiteboards | n/a | **Not tried** in this repo |

---

## 1. Start Claude Code and `/init`

```bash
cd demo-issue-tracker
claude
```

Run **`/init`** once. Claude reads the repo and writes [`CLAUDE.md`](CLAUDE.md), the file it loads at the start of every session. Keep it to what a fresh session cannot work out alone: commands, architecture and rules.

> [!WARNING]
> Our first `/init` wrongly said each issue has a global order number, because Claude skipped some files. Running `/init` again made it read every source file, and the result was correct. Check the generated file against the code.

Startup habits that paid off:

- **`/fewer-permission-prompts`** scans past sessions and allows read-only commands, so you stop clicking "approve".
- **Plan first.** Type `/plan` for bigger changes, review the plan, then let Claude build.
- **Ask the advisor** to review a plan before building. It caught two wrong claims about our code in the first redesign plan.

---

## 2. Built-in skills we used

A **skill** is a packaged set of instructions that Claude loads when a task matches. Type `/` to see the list.

| Skill | Use it to | What happened here |
|---|---|---|
| `/fewer-permission-prompts` | Build an allowlist from your own transcripts | Added read-only entries to `.claude/settings.json` |
| `/doctor` | Health-check your Claude Code setup | Checked install, settings and unused extensions |
| `/insights` | Report on how you use Claude Code | Showed a plan-first style, and a gap: UI work was never checked in a browser |
| `/powerup` | Short lessons on features | Used to learn the feature set |
| `/simplify`, `/code-review` | Clean up or review the current diff | Used for reviews |
| `/claude-approvals` | Write `.claude/approvals.yml` for the Claude Approvals PR check | File written, but the check **only runs on Team and Enterprise plans** |

---

## 3. Custom skills and the skill creator

Project skills live in `.claude/skills/<name>/SKILL.md`. The frontmatter `description` decides **when Claude picks the skill**, so write it like a trigger.

```markdown
---
name: simple-code-reviewer
description: Review the user's uncommitted git changes and return a short, ranked list of issues. Use whenever the user asks to review, check or "look over" their diff...
---
```

| Skill | Purpose |
|---|---|
| `simple-code-reviewer` | Our own: reviews uncommitted changes against `CLAUDE.md`, five findings at most |
| `component-docs`, `write-stories`, `test-stories`, `ui-review` | Storybook skills: look up components, write stories, run story tests, show components in Storybook |
| `storybook-init`, `storybook-setup`, `storybook-upgrade` | Set up or upgrade Storybook |

**Making a new skill:** use the **skill creator** (`anthropic-skills:skill-creator`). It drafts the `SKILL.md`, runs test prompts with and without the skill, and helps you tune the description. That is how we built `simple-code-reviewer`.

---

## 4. Hooks

A **hook** is a command that Claude Code runs automatically on an event. Unlike a sentence in `CLAUDE.md`, a hook is enforced: the agent cannot forget it.

Our hook in [`.claude/settings.json`](.claude/settings.json) runs the typecheck after every edit:

<details>
<summary>Show the hook config</summary>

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

- **Exit code `2`** blocks and sends stderr back to Claude, so it fixes the error right away.
- Events you will meet: `PreToolUse` (can block a call before it runs), `PostToolUse`, `Stop`, `SessionStart`.
- Keep hooks fast. This one has a 90 second timeout and prints at most 30 lines.

---

## 5. Subagents

A **subagent** is a helper with its own context window, tools and model. It does a job and sends back only a summary. Each one is a file in [`.claude/agents/`](.claude/agents).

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

How to use them well:

- Run independent ones **in parallel**, then the order-dependent ones in sequence:
  > Run ci-gatekeeper and code-reviewer in parallel. When both are clean, run pr-writer, then release-checker.
- Give review agents only read tools so they cannot change files.
- Use a cheap model (haiku) for checklist jobs and keep a stronger one for real review.
- Agent files load **at session start**. Restart after adding one.

> [!NOTE]
> When we ran the squad on our own branch, `code-reviewer` found a real bug in code we had just written: an error-recovery path that brought back a card waiting to be deleted.

---

## 6. Agent teams

An **agent team** differs from subagents. The lead session spawns *teammates*: separate Claude Code sessions that share a task list and **message each other**.

| | Subagents | Agent team |
|---|---|---|
| Who coordinates | The main agent | Teammates, through messages and a task list |
| Talking | Report back to the caller only | Message each other directly |
| Cost | Lower | Higher, since each teammate is a full session |
| Best for | Focused jobs where only the result matters | Work that needs discussion and challenge |

Enable it (experimental, off by default) in `.claude/settings.json`:

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```

Then describe the team in plain language, naming agent types from `.claude/agents/`:

> CI is failing and I'm not sure why. Spawn two teammates using the ci-triager agent type. One investigates a code bug, the other flaky or environment causes. They should message each other and challenge each other's theory.

Good fits are competing-theory debugging and parallel review. Poor fits are sequential work and two teammates editing the same file. Start with three to five teammates.

> [!IMPORTANT]
> Our pre-PR check used the same agents, but they most likely ran as plain subagents, because the tool could not name teammates. Treat teams as still to test.

---

## 7. The plugin

A **plugin** bundles skills, hooks and agents so anyone can install them. Ours is `issue-tracker-flow`, defined in [`.claude-plugin/`](.claude-plugin).

```text
.claude-plugin/plugin.json        Manifest
.claude-plugin/marketplace.json   Lets people install from this repo
hooks/hooks.json                  PreToolUse hook on Bash
scripts/typecheck-gate.sh         The hook script
skills/wrap-up/SKILL.md           The wrap-up skill
```

**Install** (the repo is private, so you need GitHub access):

```text
/plugin install issue-tracker-flow --marketplace thureintun234/claude-learning
```

**Try it without installing:** `claude --plugin-dir .`

| Rule | How it works |
|---|---|
| **No commit while typecheck fails** | A `PreToolUse` hook checks every Bash call. If it is a `git commit`, it runs the typecheck. On failure it exits `2`: the commit does not happen and the errors are shown. It applies to commits Claude runs, not to commits you run in your own terminal. |
| **Wrap up an issue** | Say "wrap up the board-layout issue" or "I'm done with #3", in any wording. The skill's description matches natural phrases. It moves the card to Done, clears the assignee, and appends a one-line summary to the description. The app must be running. |

> [!NOTE]
> The tracker has **no assignee field yet**, so the skill reports that there was nothing to clear. Add the field to `lib/types.ts` and `lib/validate.ts` first if you want that step to do something.

---

## 8. MCP servers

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

### Add a server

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

### What we added

Both servers are in [`.mcp.json`](.mcp.json), so everyone who clones the repo gets them.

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

| Server | What it gives Claude | Why we added it | Status |
|---|---|---|---|
| **Playwright** (`@playwright/mcp`, version pinned) | A real browser: open a page, click, screenshot | Closes the gap our `/insights` report found: UI changes were never looked at in a browser | **Not yet run**: waiting for approval in a session |
| **issue-tracker** (ours) | Tools `list_issues`, `get_issue`, `create_issue`, `update_issue`, `delete_issue`, `reorder_column` | Teaches how to build a server, and lets the `wrap-up` skill call a tool instead of `curl` | **Server tested** with the MCP client library against the running app. Not yet used through Claude |

The first time you open Claude Code in this repo, it asks whether to trust the project's servers. Approve them, then run `/mcp` to confirm they are connected. Until you approve, `claude mcp list` shows them as pending. Reset your choice with `claude mcp reset-project-choices`.

### Build your own server

The code is in [`mcp/issue-tracker/server.ts`](mcp/issue-tracker/server.ts), about 110 lines. It has its own `package.json`, so the app's dependencies stay clean. Run `bun install` inside `mcp/issue-tracker/` once.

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

Things we learned while testing it:

- A tool's `inputSchema` (zod) rejects bad input **before your code runs**. Our `update_issue` with `status: "bogus"` never reached the API.
- When the app is down, the tool returns a clear error ("Start it with `bun run dev`") instead of crashing.
- Mark tools honestly with `readOnlyHint` and `destructiveHint`, so clients can treat them differently.
- The server holds no data. It only calls the app's HTTP API, so the app must be running.

> [!NOTE]
> The `wrap-up` skill uses these tools when the server is connected, and falls back to `curl` when it is not.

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
- Never put a secret in `.mcp.json`, because it is committed. Use `${VAR}` and keep the value in your shell.
- Review a project's `.mcp.json` before you approve it. Block one with `disabledMcpjsonServers`.
- Use read-only credentials where you can, and keep write tools prompting.
- Signing out of a remote server does not revoke its token. Run `claude mcp logout <name>` first.

### MCP, skills, hooks and plugins

| Feature | What it is | Use it when |
|---|---|---|
| **MCP server** | A program that gives Claude new tools or data | Claude needs to reach something outside the repo: a browser, an API, a service |
| **Skill** | Instructions Claude loads when a task matches | You want a repeatable way of doing something |
| **Hook** | A command that runs automatically on an event | A rule must always hold |
| **Plugin** | A bundle of skills, hooks, agents and MCP servers | You want others to install the whole setup |

### Other servers worth trying

We have not added these. Verify the install steps in each project's own docs first.

| Server | Good for | Note |
|---|---|---|
| GitHub | Reading PRs and CI logs. This repo has no `gh` CLI | Needs a token. Pass it by environment variable |
| A docs lookup server | Version-correct framework docs | Sends your queries to a third party |

---

## 9. CI and AI pull-request review

```mermaid
flowchart LR
  A[Open a PR] --> B[CI: typecheck and story tests]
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
| [`ci.yml`](.github/workflows/ci.yml) | On every PR and push to `main`: `bun install`, typecheck, install Playwright Chromium, run story tests |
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

Both routes need a paid API key, so they are not free like Gemini's tier. We **have not tested** them, so check the linked docs for current option names.

| Route | Provider | Setup |
|---|---|---|
| Keep PR-Agent, change the model | Claude, OpenAI, others | Add the provider's key as a secret, add it to the `env:` block under the name PR-Agent documents, and change `config.model`. For Claude the model string starts with `anthropic/`. Docs: [PR-Agent](https://github.com/qodo-ai/pr-agent) |
| Claude Code GitHub Action | Claude | Use [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action). Run `/install-github-app` inside Claude Code, or add an `ANTHROPIC_API_KEY` secret by hand. Comment `@claude` on a PR. It can also push fixes |
| Claude Approvals | Claude | Policy file `.claude/approvals.yml`. Team and Enterprise plans only, so inert here |

Example for the Claude route with PR-Agent (swap the Gemini lines in the `env:` block):

```yaml
config.model: "anthropic/<claude-model-id>"
ANTHROPIC.KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

> [!NOTE]
> The `ANTHROPIC.KEY` name and the `anthropic/` model prefix come from memory of PR-Agent's docs. Verify them before relying on them.

| If you want | Pick |
|---|---|
| Free and simple | Gemini with PR-Agent (this repo) |
| Best review quality, and you accept the cost | Claude through PR-Agent or the Claude Code action |
| Claude that can also edit code and answer `@claude` | The Claude Code GitHub Action |
| A merge gate with approvals | Claude Approvals, on a paid plan |

### Things that bit us

- A `/review` **comment** runs the workflow from `main`, not from your PR branch. Merge a workflow fix before testing it that way.
- Gemini model names get retired. If the review fails with a 404, update `config.model`.
- No lockfile is committed, so CI resolves fresh versions each run. That can turn CI red with no code change.
- There is **no deploy workflow** yet. Nothing ships automatically.

---

## 10. Design to code: prototypes, UI and animation

Agree on the look and the motion **before** you write components. A rejected prototype costs minutes. A rejected build costs a rewrite. Our own `/insights` report showed exactly that: two prototype directions were rejected after they were fully built.

### Which Claude feature does what

| You want | Use | Notes |
|---|---|---|
| Screens, mockups, landing pages, wireframes | **Design** artifact | A canvas of live artboards you can compare side by side |
| A reference for colours, type, spacing, radius and components | **Design System** artifact | One browsable reference that Claude reads and builds on |
| To keep a local component library in step with a design-system project | `/design-sync` | Uses the `DesignSync` tool. See the warning below |

> [!WARNING]
> Standalone Claude Design at `claude.ai/design` is **closing on December 14, 2026**. Its features now live inside Claude as the Design and Design System artifacts. The `/design-sync` flow talks to the old standalone projects, so check that it still applies to you before relying on it. We have not used it in this repo.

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
4. **Build primitives, not one-offs.** Reusable controls go in [`components/ui/`](components/ui). Use `/component-docs` first to find what already exists, so Claude reuses it.
5. **Write stories as you go.** `/write-stories` adds a story per state. `bun run test:stories` runs every play function plus an accessibility check.
6. **Look at it.** Use `/ui-review` to see the changed components rendered in Storybook, then open the real app in a browser.
7. **Add motion last, from tokens.** Animate with the motion tokens so timing stays consistent.

### Where each design decision lands in this repo

| Design decision | File | Example |
|---|---|---|
| Colour, type, spacing, radius, elevation | `styles/tokens.css` | `var(--...)` everywhere in CSS |
| Timing and easing | `styles/tokens.css` | `--dur-fast` 0.15s, `--dur-base` 0.2s, `--dur-slow` 0.45s, `--dur-landed` 0.9s, `--ease-out` |
| Reusable controls | `components/ui/*.tsx` | `Button`, `Badge`, `Select`, `SegmentedBar` |
| Status colour | `data-status` attribute | Sets `--c` for the card or pill |
| Documentation of the system | `stories/foundations/*.mdx` | Colours, typography, spacing, motion |
| Proof it still works | `*.stories.tsx` | 43 passing story tests with accessibility checks |

### Animation tips

- Put **every duration and easing in tokens** and refer to them. Then one change retunes the whole app.
- Animate `transform` and `opacity`. Avoid animating layout properties.
- Respect users who ask for less motion with `@media (prefers-reduced-motion: reduce)`.
- Drag-and-drop adds its own motion. In this app `@dnd-kit` draws the card in a `DragOverlay`, and the drop animation is set in `components/Board.tsx`.

> [!NOTE]
> That drop animation still uses a literal `240` ms and a `cubic-bezier` string instead of the tokens. It is a known leftover from the review.

> [!IMPORTANT]
> Green builds are not a visual check. Our redesign passed typecheck and 43 story tests but was never opened in a browser. Ask Claude to screenshot every changed screen before it calls the work done.

---

## 11. More with Claude: docs, slides, data and development

These features run in **claude.ai** as artifacts and connectors, so they depend on your account. We have not used them in this repo except the architecture diagram, so treat each row as a starting point.

### Documents, decks and data

| Need | Use | You get | Example prompt |
|---|---|---|---|
| Specs, memos, plans, reports | **Docs** | An editable document you and Claude edit together, with export to `.docx`, PDF or Markdown | "Write a one-page spec for adding an assignee field. Include the API change and the risks." |
| A presentation | **Slides** | A 16:9 or 4:3 deck you can page through and download as `.pptx` or PDF | "Make a 6-slide deck explaining our Claude Code setup to a new teammate." |
| Trackers and budgets | **Sheets** | A shared grid with formulas, downloadable as `.xlsx` | "Build a tracker for issues with owner, status and due date." |
| Dashboards and KPIs | **Data** | Charts, numbers and tables, each showing its source | "Show CI pass rate and PR cycle time for the last 30 days." |
| Brainstorms, flowcharts, retros | **Whiteboard** | An infinite canvas with blocks, arrows and sticky notes to rearrange together | "Set up a retro board: went well, went badly, actions." |
| Explainers and diagrams | **Page artifacts** | A page you can share | "Draw how a request flows through our API routes and store." |

> [!TIP]
> Artifacts start **private** to you. Share them only when you choose to.

### Business and planning

- **Decision records.** Ask Claude for an ADR (a short note on a decision, its options and its consequences) after every product choice. Number them so the history is easy to follow.
- **Plan before building.** Use `/plan`, then have the advisor review it. Ask for a file and line citation for every claim about the existing code, so mistakes show up early.
- **Stakeholder updates.** Give Claude a PR list or a changelog and ask for a plain-language summary for non-developers.
- **Meeting-ready output.** Ask for a Slides deck or a Docs memo instead of pasting text into chat.

### Development

| Task | Use |
|---|---|
| Review your uncommitted diff | `/simple-code-reviewer` (ours) or `/code-review` |
| Security pass on a branch | `/security-review` |
| Clean up changed code | `/simplify` |
| Run something on a timer or poll | `/loop`, `/schedule` |
| Launch the app and check a change works | `/run` |
| Build with the Claude API or SDK | the `claude-api` skill |
| See components rendered | `/ui-review` |
| Commit, push, open a PR and watch it | `/ship` (you type it) |

### A good first project

Pick a real task and chain the pieces: ask for three design directions, choose one, have Claude write the spec in a Doc, build the UI from tokens with stories, review it with the subagent squad, and open the PR with `pr-writer`. That uses sections 3, 5, 9, 10 and 11 together, and section 8 if you add an MCP server.

---

## 12. Lessons and gotchas

| Lesson | Why it matters |
|---|---|
| **Passing builds are not proof** | Typecheck and story tests passed, but the redesign was never opened in a browser. Look at UI changes. |
| **Make Claude read before it claims** | Wrong statements about the code showed up in a plan and in the first `CLAUDE.md`. |
| **Never paste secrets into chat** | Revoke any key you do. |
| **Hooks beat instructions** | If a rule must always hold, enforce it with a hook, not a sentence in `CLAUDE.md`. |
| **Cheap model for checklists, strong model for judgment** | Haiku for checks, a stronger model for review. |
| **Restart after adding agents, skills or plugins** | They load at session start. |
| **Verify agent reports** | A "PASS" means the agent ran the command, not that everything is fine. |
| **Pick a direction before building** | Rejected prototypes are cheap, rejected builds are not. |

---

## Appendix: the demo app

A minimal drag-and-drop kanban issue tracker (Next.js 15, React 19, `@dnd-kit`, Storybook 11). Issues are stored in memory and reset on server restart.

### Run it

You need [Bun](https://bun.sh) and Node 20 or newer.

```bash
bun install          # lockfiles are gitignored, so npm install works too
bun run dev          # app on http://localhost:3000
```

| Command | What it does |
|---|---|
| `bun run dev` | Start the app |
| `bun run typecheck` | Strict `tsc --noEmit` |
| `bun run storybook` | Design system on http://localhost:6006 |
| `bun run test:stories` | Every story's play function, plus an accessibility check that fails on violations |
| `bun run build` | Production build |

### Project map

```text
app/                  Next.js App Router, API routes under app/api/
components/           Board (the only stateful component), Column, IssueCard, ...
components/ui/        Reusable primitives: Button, Badge, Select, ...
lib/                  store.ts (in memory), types.ts, validate.ts
styles/               tokens.css (design tokens), fonts.ts
stories/foundations/  Colour, type, spacing and motion docs
mcp/issue-tracker/    MCP server that wraps the API (own package.json)
```

### API

| Method | Path | Body |
|---|---|---|
| `GET` | `/api/issues` | n/a |
| `POST` | `/api/issues` | `{ title, description?, status? }` |
| `PATCH` | `/api/issues/:id` | `{ title?, description?, status?, order? }` |
| `DELETE` | `/api/issues/:id` | n/a |
| `PUT` | `/api/columns/:status/reorder` | `{ orderedIds: string[] }` |

`status` is one of `backlog`, `todo`, `in_progress`, `done`. Bad input returns `400`.
