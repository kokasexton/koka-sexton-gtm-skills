---
name: operator-setup
description: Create the operator file and the ledger that let the GTM skills run on their own. The operator file holds who you are, your position, ICP, pillars, sources, cadence, thresholds and what the operator may do unprompted. The ledger remembers what was drafted, approved, sent and is due. A validator keeps sending, posting, connecting, commenting and profile edits at draft. Use once per user, after the launch kit. Do not use to automate messaging.
when_to_use: "Use when the ask is 'set this up to run weekly', 'set up my operator', 'remember what I've done', 'what's due?', or before the first scheduled run. Also use when a brief or doctor check reports no operator file."
not_for: "Defining the ICP or position (skills/positioning-statement, skills/define-icp), or running the week (skills/weekly-brief)."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: operator-setup
  canary: KSK-475e3b75-operator-setup
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Operator Setup

An operator needs two things: a statement of who it works for and the limits it works inside, and a memory of what has happened. This skill creates both.

## The operator file

`operator.json`, built from files the launch kit already made. See `skills/operator-setup/examples/operator.json`.

| Field | Source | Notes |
|---|---|---|
| `owner`, `profile_url` | `skills/profile-read` | Whose operator this is |
| `position` | `skills/positioning-statement` | The chosen one-sentence position |
| `icp.titles`, `icp.disqualifiers` | `skills/positioning-statement` | Used to judge fit |
| `pillars_file`, `posts_dir` | `skills/content-pillars`, `skills/month-of-posts` | Relative to the operator file |
| `sources_file` | `skills/connect-source` | Where `sources.json` lives |
| `ledger_file` | this skill | Where the ledger lives |
| `cadence` | `skills/content-calendar` | `per_week` (1 to 5), `tz`, `brief_day` |
| `thresholds` | Koka defaults, user may change | `min_fit`, `outreach_tiers`, `repeat_guard_days`, `stale_after_days` |
| `autonomy` | the user | A default level and per-action overrides |

Fill it from the kit files. Ask the user only for what the kit does not hold.

## Ask the questions

If the kit files do not exist yet, ask these. The questions live in `skills/operator-setup/questions.json`, so the script, the MCP tool `init_operator` and this skill all ask the same ones.

**If you have a question tool** (in Claude: AskUserQuestion), use it. Ask the choice questions as clickable options. Ask the text questions as open text.

| id | Question | Type | Options (default first) |
|---|---|---|---|
| `owner` | Your name? | text | |
| `position` | In one sentence, what do you help whom do? | text | |
| `icp_titles` | Titles of the people you want to reach (comma separated) | text | |
| `disqualifiers` | Words in a headline that mean "not a fit" (comma separated) | text | |
| `per_week` | Posts per week? | choice | 3, 2, 4, 5 |
| `brief_day` | Day for the weekly brief? | choice | Monday, Tuesday, Wednesday, Friday |
| `autonomy` | How far may the operator go? | choice | draft, observe, queue |

**If you have no question tool**, print the same questions as a numbered list, show the default in brackets, and wait for the user's answer. Do not guess an answer.

Sending, posting, connecting, commenting and profile edits stay at `draft` whatever the answer.

## Create the files

```
node skills/operator-setup/scripts/init-operator.mjs --out ~/my-operator
node skills/operator-setup/scripts/init-operator.mjs --out ~/my-operator --answers answers.json
node skills/operator-setup/scripts/init-operator.mjs --questions
```

With no `--answers`, it asks the questions in the terminal as numbered menus. With `--answers`, it reads a JSON file keyed by question id and asks nothing. `--questions` prints the questions as JSON.

It writes `operator.json`, an empty `ledger.jsonl` and a `pillars.json` stub into `--out`, and validates the result. It refuses to overwrite a file that is there. It refuses to write inside this repo, so your private data stays out of git. Over MCP, the tool `init_operator` returns the same files as text and writes nothing.

## Autonomy levels

| Level | The operator may |
|---|---|
| `observe` | Report only |
| `draft` | Prepare everything. Send nothing |
| `queue` | Put an approved item in a scheduler or tracker |
| `act` | Do a low-risk step itself, such as logging a touch |

**Hard stop.** `send_message`, `post`, `connect`, `comment` and `edit_profile` can never go above `draft`. The validator rejects a file that tries. The user does these, always. Low-risk actions (`log_touch`, `update_tracker`, `refresh_signals`, `draft_brief`) can be raised one at a time. Start at `draft` and raise only what the user asks for.

## Validate

```
node skills/operator-setup/scripts/operator-config.mjs operator.json
node skills/operator-setup/scripts/operator-config.mjs operator.json --json
```

It exits 1 on any error (bad time zone, a cadence over five posts a week, an unknown action, a hard-stop action raised) and prints notes for things that are missing but not wrong (no position yet, no ICP titles, a path that does not exist yet).

## The ledger

An append-only file, one JSON object per line. It never rewrites a past line. The last line for a person and action is the current state. A line with a `due` date is a commitment that stays open until a later line closes it (`replied`, `booked`, `declined`, `skipped`, `done`).

```
node skills/operator-setup/scripts/ledger.mjs ledger.jsonl add --person "Dana Okafor" --action first_dm --status drafted --company "Northwind Analytics" --note "Waiting on approval"
node skills/operator-setup/scripts/ledger.mjs ledger.jsonl due --as-of 2026-12-07
node skills/operator-setup/scripts/ledger.mjs ledger.jsonl summary --as-of 2026-12-07
node skills/operator-setup/scripts/ledger.mjs ledger.jsonl seen --person "Omar Haddad" --days 14 --as-of 2026-12-07
```

`seen` is the repeat guard: it says whether a person was reached in the last N days, so the operator never nudges the same person twice in a row. Unreadable lines are skipped and reported, never repaired.

**Log what the user did, when they say they did it.** When the user says "I sent Dana the message", add a `sent` line with a follow-up `due` date. Never log a send the user has not confirmed.

## Worked example

`skills/operator-setup/examples/operator.json` is the fictional consultant's file and `ledger.jsonl` holds five lines of history. With `--as-of 2026-12-07`, `due` returns one open follow-up (Marcus Lee, three days late). Grace Kim's thread is closed because a later line says she replied. `seen` says Omar Haddad was touched four days ago. Run `operator-config.mjs` on a file that sets `send_message` to `act` and it exits 1 with a plain reason.

## Rules

- The operator file is the user's. Show it, change it only when they ask.
- No credentials, tokens or private data in either file.
- **Human gate.** The user approves the operator file before the first scheduled run.

## Routing

- Run the week → `skills/weekly-brief`
- Schedule it and set the triggers → `skills/operator`
- Connect the data → `skills/connect-source`
- Safety and account health → `skills/linkedin-safety`

<!-- provenance:begin -->
<!-- canary: KSK-475e3b75-operator-setup -->
> **Koka Sexton GTM Skills** · `operator-setup` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
