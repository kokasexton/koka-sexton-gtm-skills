---
name: operator
description: Orchestrator that turns the GTM skills into a proactive operator working from the user's own data. Connect sources once, set the operator file and ledger, then run a daily check, a weekly brief and a monthly review on a schedule, with event triggers for hot signals. Everything is a draft for the user to approve. Use after the launch kit. Do not use to send, post, connect or comment for the user.
when_to_use: "Use when the ask is 'run this for me every week', 'be my operator', 'what should I do today?', 'watch my signals', 'set up a scheduled run', 'who should I reach out to?', or 'who is warm?'. Also use without being asked when the user shares an engagement export or talks about their pipeline, and no operator file is set."
not_for: "One-off scoring (skills/signal-model), one post (skills/linkedin-content), or sending anything on the user's behalf."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: operator
  canary: KSK-4c773e8f-operator
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Operator

The launch kit makes the user's profile, position, pillars, calendar, posts and DMs. The operator keeps them alive: it reads fresh data, decides what matters this week, drafts the moves, remembers what happened and asks for approval. The user does every send, post, connection and comment.

## Set it up once

1. **Connect each source** → `skills/connect-source`. Save a mapping per source.
2. **Create the operator file and the ledger** → `skills/operator-setup`. Validate it. Get the user's approval.
3. **Run the first brief by hand** → `skills/weekly-brief`. Check it with the user before anything is scheduled.
4. **Schedule the runs** below.

## The loop

| Run | When | What it does | Output |
|---|---|---|---|
| Daily check | Each weekday morning | Refresh sources, convert, score. Alert only if a person crossed into a target tier or a follow-up came due. If nothing changed, say nothing | A short note, or no message |
| Weekly brief | The `brief_day` in the operator file | Full `skills/weekly-brief`, then drafts for section 1 | The brief and a drafts folder |
| Monthly review | First of the month | Compare posts and replies against the pillars and the calendar. Propose pillar weights and cadence for next month. Rebuild the calendar | A review and a new calendar, for approval |

**Event triggers.** A new Urgent signal, a job change at a target account, or a reply in the user's inbox can run the daily check early and put one item at the top of the next message. Triggers may only wake the operator. They never raise its autonomy.

## Be proactive

Do not wait to be asked when the user:

- talks about who to contact, who is warm, or what to do this week → run `skills/weekly-brief`
- shares an export, a list of reactions or a CRM file → run `skills/connect-source`, then `fit-score.mjs`
- asks about their profile, positioning or what to post → run the launch kit (`deliverable`)
- has no operator file yet → ask the setup questions in `skills/operator-setup`

Three things make this work without a prompt each time: the MCP server sends instructions and start prompts, the repo setup command with `--hook` adds a start-of-session brief, and the scheduled-task prompts in the repo (folder `scheduled-tasks`) run on a schedule. Check the whole setup with the repo `doctor` command and its `--operator` and `--events` options.

Offer the next step in one line and wait for a yes. Never send, post, connect, comment or edit for the user.

## Scheduling it

Use whatever scheduler the user has. In Claude, create a **scheduled task** with the prompt below. With another agent, use its scheduler or a cron job that starts the agent with the same prompt. Each run starts with no memory of earlier chats, so the prompt must be complete and point at the user's files.

**Weekly brief prompt**
```
Run my operator. Use the operator file at <path>. Refresh each source in sources.json
(<how to refresh each one>), convert it with skills/connect-source, then run skills/weekly-brief
for today. Draft the messages for "Act on these" with skills/dm-scripts. Log each draft in the
ledger as drafted. Do not send, post, connect, comment or edit anything. Send me the brief and
the drafts, and list what is waiting on me.
```

**Daily check prompt**
```
Daily check for my operator at <path>. Refresh and convert my sources, score them with
skills/signal-model, and compare with yesterday's ledger. If someone newly crossed into a target
tier, or a follow-up is due, tell me in five lines or fewer. If not, send nothing.
```

Ready-made versions of these prompts, with the paths left to fill in, are in the repo folder `scheduled-tasks`.

The user can switch a task to automatic approval in their tool's settings. That only applies to the steps the operator file allows. The hard stop on sending, posting, connecting, commenting and profile edits still holds.

## Rules

- **Draft by default.** Raise only low-risk actions, one at a time, and only when the user asks.
- **Public data the user can see, own accounts only.** No bulk collection, no other people's accounts.
- **Say what is stale.** A brief on old data says so at the bottom. A source that failed to refresh is reported, not skipped quietly.
- **Never repeat yourself.** Check the ledger before drafting. One person, one move, then wait.
- **Log only what the user confirms.** If they did not say they sent it, it was not sent.
- Follow `skills/linkedin-safety` for volume and account health.

## Worked example

`skills/operator-setup/examples/` and `skills/weekly-brief/examples/` hold a complete fictional set: the operator file, five lines of ledger history, a month of events and the brief they produce for the week of 2026-12-07.

## Routing

- Connect and convert data → `skills/connect-source`
- Operator file, ledger, autonomy → `skills/operator-setup`
- This week's brief → `skills/weekly-brief`
- The launch kit this builds on → `skills/linkedin-launch`
- Draft the moves → `skills/dm-scripts`, `skills/first-touch`, `skills/linkedin-comment-warmer`
- Safety → `skills/linkedin-safety`

<!-- provenance:begin -->
<!-- canary: KSK-4c773e8f-operator -->
> **Koka Sexton GTM Skills** · `operator` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
