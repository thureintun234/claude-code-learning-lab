# The advisor: setup, Fable, cost, team management and the shutoff

The advisor lets Claude consult a stronger model at key moments. It is **deprecated**: it turns off on the dates below. This page covers how it works, how to run it with Fable, what it costs, how to manage it for a team, and how to leave it.

Checked against the Claude Code docs on 2026-12-22 (sources at the end). Where the docs say nothing, this page says "not documented" instead of guessing.

> [!WARNING]
> **Shutoff dates.** The docs say: "The advisor in Claude Code is deprecated and turns off on these dates."
>
> | Account | Turns off (UTC) |
> |---|---|
> | Subscriptions and Anthropic Console | January 5, 2027 |
> | Enterprise organizations billed through AWS Marketplace | January 20, 2027 |
> | Claude Platform on AWS and Claude Models on Google Cloud (Anthropic managed) | January 20, 2027, with Claude Code v2.1.353 or later. On an earlier version, turn it off yourself |
>
> Replacement, in the docs' words: "Claude Code has been optimized to run without Advisor, so we recommend choosing a single strong model with `/model` instead." The time of day is not documented.

## Contents

- [How it works](#how-it-works)
- [Set it up](#set-it-up)
- [Using Fable](#using-fable)
- [Which pairings work](#which-pairings-work)
- [Cost](#cost)
- [Managing it for a team](#managing-it-for-a-team)
- [Using it in this repo](#using-it-in-this-repo)
- [Troubleshooting](#troubleshooting)
- [Leaving the advisor](#leaving-the-advisor)
- [Sources](#sources)

## How it works

- Claude calls the advisor itself, "at key moments": before committing to an approach, when errors keep recurring, and before declaring work done.
- The advisor "receives the full conversation, including every tool call and result", then returns advice. It does not edit files.
- You can't force or cap calls: "There is no setting to cap or force advisor calls." You can ask in the prompt, for example "ask the advisor to review this plan before you edit anything".
- In the terminal you see an **Advising** line while it runs, then **Reviewed** (press `Ctrl+O` to read the advice). Two other outcomes: "Advisor declined to advise on this request" and "Advisor unavailable (`<error_code>`)".

## Set it up

| Way | Scope | Notes |
|---|---|---|
| `/advisor` (no argument) | Saved | Opens a picker in the terminal. In `-p`, the Agent SDK, desktop and Remote Control it prints the current advisor and the aliases (v2.1.260 and later). The picker has a "No advisor" option |
| `/advisor fable`, `/advisor opus`, `/advisor sonnet`, or a full model id | Saved to `advisorModel` in `~/.claude/settings.json` | Aliases resolve to Claude Code's default for that family |
| `/advisor off` | Saved | Turns it off |
| `claude --advisor opus` | This session only | Overrides `advisorModel`. Not listed in `claude --help`. An invalid pairing makes the launch fail with an error; a background session starts without an advisor instead |
| `"advisorModel": "fable"` | Any settings file | Default is unset, which means off. Remote Control and remote-worker picks apply to that session only |
| `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` | Environment | Disables `/advisor`, ignores `advisorModel`, and `--advisor` is accepted but does nothing. `advisorModel` can't turn it back on |
| `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1` | Shell, user settings or managed settings | Keeps the advisor after the shutoff. Ignored in project and local settings. Needs v2.1.353 or later |

Turning the advisor on or off mid-session keeps the main conversation's prompt cache. The advisor's own read of the conversation is not cached.

## Using Fable

`fable` is a model alias, like `opus` and `sonnet`.

| Fact | Detail |
|---|---|
| Alias | `fable` resolves to Fable 5.2 on the Anthropic API (Fable 5 in Claude apps gateway sessions). Opus and Sonnet aliases resolve to Opus 5.6 and Sonnet 5.6 on the Anthropic API |
| As the advisor | `/advisor fable` or `claude --advisor fable` |
| As the main model | `/model fable` or `claude --model fable` |
| Access | You need Fable access. Some plans bill Fable to **usage credits** |
| Consent first | `/advisor fable` won't save until you have agreed to Fable use by running `/model fable` once |
| Not documented | How Fable compares with Opus and Sonnet on capability, price or context size. Don't assume; check your plan's model list |

Typical pairing: a faster main model (Sonnet or Haiku) with Fable as the advisor, so the strong model reads the conversation only at decision points.

## Which pairings work

**Rule: the advisor must rank at or above the main model.** The full table is in the docs under "Choose an advisor model". Examples from it:

| Main model | Allowed advisors |
|---|---|
| Haiku 4.5 | Fable, Opus, Sonnet, Haiku 5.5 |
| Opus 4.7 or 4.8 | Fable, Opus 4.7 and later, Sonnet 5.5 and later |
| Fable 5 | Fable 5.2, 5.1, 5 |

- Haiku 4.5 can *call* an advisor but can't *be* one.
- If the API refuses a pairing, Claude Code quietly resends the request **without** an advisor: "you see no error and get no advisor calls". If you don't see **Advising** lines, check the pairing.
- A saved advisor that the current main model can't use takes effect once you switch to a compatible main model. If it is refused mid-conversation it stays off until `/clear` or `/compact`.
- An unrecognised model id means no advisor is attached.
- Not available on Amazon Bedrock, Google Cloud Agent Platform or Microsoft Foundry. It works on the Anthropic API, Claude Platform on AWS and Claude Models on Google Cloud (Anthropic managed, v2.1.300 or later).
- If you use a gateway, it must forward the advisor tool unchanged.
- The advisor reads a feature flag fetched from Anthropic. Settings such as `DISABLE_TELEMETRY` stop that fetch. On the Anthropic API, `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1` is the workaround.

## Cost

> "When Claude calls the advisor, the advisor model reads the conversation, so each call consumes tokens at the advisor model's rates in addition to your main model's usage."

| Billing | How |
|---|---|
| API | Advisor tokens are billed at the advisor model's input and output rates |
| Subscription | Advisor use counts toward your plan limits. A Fable advisor bills to usage credits on plans where Fable usage does |
| Where to see it | Counts toward the session totals in `/usage` |

Calls happen at decision points, not every turn, so "pairing a faster main model with a stronger advisor typically costs less" than running the strong model for everything. Prices per token and advisor-specific rate limits are not documented in the pages checked.

Keep cost down: consult before a big change, not for a rename. Run `/compact` with a focus before a call in a long session, because the advisor reads the whole transcript each time (a documented context-size limit for the advisor is not given).

## Managing it for a team

| Question | Answer from the docs |
|---|---|
| Can it be set in the repo? | Yes: `advisorModel` accepts "any file", including project `.claude/settings.json`. Precedence is managed, then command line, then local, then project, then user |
| Can an admin lock it down? | No managed-only lock is documented. Closest controls: `availableModels` in managed settings (an advisor excluded by it is not invoked) and `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` |
| Do subagents get it? | Yes: "Subagents inherit the configured advisor and apply the same pairing check against their own model" |
| Can I stop the shutoff? | Per user: `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1` in a shell, user settings or managed settings (not project or local), v2.1.353 or later |
| What do `advisorModel` and `--advisor` do after shutoff? | Not documented. The docs only say the advisor "turns off" |

**This repo's choice:** `advisorModel` is **not** set in the shared `.claude/settings.json`. The feature is going away, it bills a second model on every call, and a project default would change cost for every contributor. Set it in your own `~/.claude/settings.json` (`/advisor` does that) if you want it.

Because subagents inherit the advisor, `code-reviewer`, `ci-gatekeeper` and the other agents in `.claude/agents/` would also consult it if you have one set, and each pairs against its own model. The agents use `haiku` and `sonnet` (see `.claude/agents/`), and by the pairing table a Fable advisor is allowed for models at or below it. That is more spend per review than you may expect.

## Using it in this repo

| Moment | Prompt |
|---|---|
| After reading the code, before choosing an approach | "Read the files for practice issue 6, then ask the advisor which layer to start in before you write a plan" |
| Before approving a plan | "Ask the advisor to review this plan against `CLAUDE.md`'s ordering model before you edit" |
| Before saying done | "Before you declare this done, ask the advisor to check the diff against `bun run test:unit` and the story results" |
| Stuck | "The story test keeps failing the same way. Ask the advisor" |

If the advice conflicts with something you already verified (a file, a test result), say so and ask again. Don't silently pick one. The main thing to remember: the advisor is a second opinion, and its advice is not proof. Run the checks.

Worked example from this project: while writing the context guide, the advisor advised verifying `/plan` and `/advisor` against the docs before writing about them. That check found the deprecation, so the README's old "ask the advisor to review the plan" was corrected.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| No **Advising** line ever appears | Not set (`/advisor` with no argument shows the current one), invalid pairing (advisor ranks below the main model), unrecognised model id, or the tool is disabled by `CLAUDE_CODE_DISABLE_ADVISOR_TOOL` |
| `/advisor fable` doesn't save | Fable consent: run `/model fable` once first |
| "Advisor unavailable (`<error_code>`)" | The call failed. Retry, or check the pairing and provider |
| Works for you, not in a script | `--advisor` is session-only and isn't in `claude --help`. A background session with a bad pairing starts without one |
| Gone on or after the shutoff date | Expected. See below |
| Advisor ignored on Bedrock, Vertex or Foundry | Not supported there |
| Missing behind a gateway | The gateway must forward the advisor tool intact |

## Leaving the advisor

Suggested steps. The docs recommend the single-model route but don't give a checklist, so this list is ours:

1. **Before January 5, 2027:** run `/advisor off` and remove `advisorModel` from `~/.claude/settings.json`.
2. **Pick one strong model:** `/model fable` or `/model opus` (Enter saves it, `s` applies it to this session only). For plan-heavy work try `/model opusplan`: Opus in plan mode, Sonnet for edits.
3. **Scripts and aliases:** remove `--advisor` from any script, or set `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` so a leftover flag does nothing.
4. **Replace the second opinion** with something that stays:

| The advisor was used for | Use instead |
|---|---|
| A stronger look at a plan | `/model opusplan`, or the built-in `Plan` agent in its own window |
| Review before done | `code-reviewer` agent, `/code-review high`, `/security-review` |
| Challenge an approach | An [agent team](../README.md#5-agent-teams) teammate told to argue against the plan |
| A subtask that needs the strongest model | A subagent with `model:` set. The stronger model then runs "for the entire delegated subtask" |

5. **If you decide to keep it:** `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1` in your shell, user or managed settings, on v2.1.353 or later, then restart. It can't be set from project or local settings.

See also [`context-and-planning.md`](context-and-planning.md) for plan mode and context management.

## Sources

- Advisor, deprecation, pairings, cost: https://code.claude.com/docs/en/advisor.md
- Models, aliases (`fable`, `opus`, `sonnet`), `opusplan`, `/model`: https://code.claude.com/docs/en/model-config.md
- `advisorModel` setting and precedence: https://code.claude.com/docs/en/settings-reference.md and https://code.claude.com/docs/en/settings.md
- Environment variables: https://code.claude.com/docs/en/env-vars.md
- `--advisor` flag: https://code.claude.com/docs/en/cli-reference.md
- `/advisor` command: https://code.claude.com/docs/en/commands.md
- Costs and `/usage`: https://code.claude.com/docs/en/costs.md (linked from the advisor page; not read directly)

Not read in full: the research tool truncated `env-vars.md` and `model-config.md` at about 100k characters, so later sections of those pages may hold more detail.
