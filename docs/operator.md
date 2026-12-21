# Operator guide: run the skills every week on your own data

The launch kit makes your profile, position, pillars, calendar, posts and DMs once. The operator keeps them working. It reads your fresh data, tells you what to do this week, drafts the moves, and remembers what you did.

**The operator does not send, post, connect, comment or edit your profile. You do. This is a fixed rule, not a setting.**

## What you need

1. Your launch kit files (from `skills/linkedin-launch`).
2. An engagement export from any tool you use. The columns can be any names.
3. A scheduler, if you want it to run on its own.

## Set it up once

| Step | Say | Skill | Result |
|---|---|---|---|
| 1 | "Connect my LinkedIn export" | [`connect-source`](../skills/connect-source/SKILL.md) | `sources.json`, your confirmed mapping |
| 2 | "Set up my operator" | [`operator-setup`](../skills/operator-setup/SKILL.md) | `operator.json` and `ledger.jsonl` |
| 3 | "Run my weekly brief" | [`weekly-brief`](../skills/weekly-brief/SKILL.md) | The first brief, which you check by hand |
| 4 | "Schedule it" | [`operator`](../skills/operator/SKILL.md) | A scheduled task |

### Step 1: connect your data

Your export has its own column names. The agent proposes a mapping. You confirm it once.

```
node skills/connect-source/scripts/normalize-events.mjs export.csv --suggest
node skills/connect-source/scripts/normalize-events.mjs export.csv --mapping sources.json --source linkedin_reactions > events.csv
```

The converter does not guess. It drops a row it cannot read and lists the row, the line number and the reason. Read that list. A date style that mixes month-first and day-first is the most common cause.

### Step 2: the operator file and the ledger

The operator file holds who you are, your ICP, where your files are, your cadence, your thresholds and your autonomy levels. The ledger is the operator's memory: what it drafted, what you sent, what is due.

```
node skills/operator-setup/scripts/operator-config.mjs operator.json
node skills/operator-setup/scripts/ledger.mjs ledger.jsonl add --person "Dana Okafor" --action first_dm --status sent --due 2026-12-14
```

Tell the operator when you send something. Then it logs the send and sets the follow-up date. It never logs a send you did not confirm.

### Step 3: the weekly brief

```
node skills/weekly-brief/scripts/weekly-brief.mjs operator.json --events events.csv --as-of 2026-12-07
```

The brief has six parts: who to act on, who is held back and why, follow-ups due, this week's posts, what is waiting on you, and a data check. [See an example](../skills/weekly-brief/examples/brief.md).

## Autonomy

| Level | The operator may |
|---|---|
| `observe` | Report only |
| `draft` | Prepare everything, send nothing |
| `queue` | Put an approved item in a scheduler or tracker |
| `act` | Do a low-risk step itself, such as logging a touch |

`send_message`, `post`, `connect`, `comment` and `edit_profile` stay at `draft`. The validator rejects an operator file that sets them higher. Start at `draft`. Raise one low-risk action at a time.

## Schedule it

Give your scheduler the prompt from [`skills/operator`](../skills/operator/SKILL.md). In Claude, make it a scheduled task. Each run starts fresh, so the prompt names your operator file. It must also say how to refresh each source.

| Run | When | Result |
|---|---|---|
| Daily check | Each weekday morning | A short note only when something changed |
| Weekly brief | Your `brief_day` | The brief and the drafts |
| Monthly review | The first of the month | Pillar and cadence changes, for your approval |

## Use it over MCP

These tools take text, not file paths: `normalize_events`, `weekly_brief`, `content_calendar`, `batch_lint` and `deliverable`. An agent can run the whole loop through them.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The brief says "no events were read" | The events file is empty or the path is wrong | Run the conversion again and check `--check` |
| The brief says the newest event is stale | The export is old | Export again. Do not trust the list until you do |
| Everyone is held by fit | No `fit` column, or fit is low | Add a fit score. See [`define-icp`](../skills/define-icp/SKILL.md) |
| Someone you messaged shows up again | The send was not logged | Log it with `ledger.mjs add --status sent` |
| The validator rejects the operator file | A hard-stop action is above `draft`, or a value is wrong | Read the error. Lower the level |
| A date looks wrong in `events.csv` | Month-first and day-first are mixed | Fix the export. Set `date_format` in the mapping |

## FAQ

**Does it send my messages?** No. It drafts. You send.

**Can it read my LinkedIn for me?** Only public information you can already see, from files you give it or from sources you connect. It does not collect other people's data. Follow [`linkedin-safety`](../skills/linkedin-safety/SKILL.md).

**Why does it hold someone back?** Each held person has a reason in the brief: low fit, no second signal yet, or touched too recently.

**Are the weights proven?** No. The tiers, gates and windows are Koka defaults. Change them in the operator file.
