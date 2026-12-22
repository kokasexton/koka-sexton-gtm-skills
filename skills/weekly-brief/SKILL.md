---
name: weekly-brief
description: Produce the one-page brief that tells a user what to do this week, from their own files: who to act on (scored, gated on fit and a second signal, and checked against the repeat guard), who is held back and why, follow-ups due, this week's posts and their status, what is waiting on the user, and a data check that says what is stale or missing. Draft-only. Use on a schedule or on request. Do not use to send anything.
when_to_use: "Use when the ask is 'what should I do this week?', 'run my weekly brief', 'who do I follow up with?', 'who should I reach out to?', 'what is due?', or when a scheduled task fires or a session-start brief shows people to act on."
not_for: "Scoring alone (skills/signal-model), writing the posts (skills/month-of-posts), or one person's research (skills/linkedin-signal-stack)."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: weekly-brief
  canary: KSK-47818b7e-weekly-brief
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Weekly Brief

A brief is the operator's main output. It turns the user's own files into one page of decisions. It asks the user to do things. It does none of them.

## Inputs

- `operator.json` from `skills/operator-setup`.
- An events CSV in the one event shape from `skills/connect-source`. Convert fresh exports first.
- Named in the operator file: the ledger, the pillars file and the posts folder. A missing file is reported in the brief, never assumed.

## Run it

```
node skills/weekly-brief/scripts/weekly-brief.mjs operator.json --events events.csv --as-of 2026-12-07
node skills/weekly-brief/scripts/weekly-brief.mjs operator.json --events events.csv --as-of 2026-12-07 --json
```

`--as-of` defaults to today. Paths inside the operator file are relative to that file. The script exits 2 if the operator file is invalid or unreadable.

## What it contains

1. **Act on these.** People in the target tiers, clear of the fit hold and the repeat guard, each with the tier play and a note if a draft is already waiting.
2. **Held back.** People held by fit, people reached within the repeat-guard window, and people capped at Warming because there is no second signal yet. Each has a reason. Nobody disappears without one.
3. **Follow-ups due.** Open commitments from the ledger, oldest first, with days late.
4. **Posts this week.** Calendar slots, matched by date to the post files, with the verdict from the batch lint (ready, not approved, blocked, unfilled placeholder, or no draft yet).
5. **Waiting on you.** Drafts to approve and posts to fix or write.
6. **Data check.** A newest-event age against `stale_after_days`, a missing fit column, an empty ledger, missing files, unreadable ledger lines. A brief built on stale data says so at the bottom, plainly.

## After the run

1. Read the brief to the user in the order above. Lead with section 1 and section 3.
2. Draft the messages for section 1 with `skills/dm-scripts`, `skills/first-touch` or `skills/linkedin-comment-warmer`. Log each draft with `skills/operator-setup` as `drafted`.
3. Never send, post, connect or comment. The user does, then tells you. Then log it as `sent` with a follow-up `due` date.

## Start of session

```
node skills/weekly-brief/scripts/session-brief.mjs --operator operator.json --events events.csv
```

It prints two to five lines: how many people to act on, follow-ups due, posts not ready, and any data problem. It prints nothing when no operator file is set, and it always exits 0, so it can never break a session. Use it as a Claude Code SessionStart hook. The repo setup command with `--hook operator.json` prints the hook to paste. When the agent sees the lines, it offers to run the full brief. It does not send, post, connect, comment or edit anything.

## Worked example

With `skills/operator-setup/examples/operator.json`, `skills/weekly-brief/examples/events.csv` and `--as-of 2026-12-07`, the brief lists one person to act on (Dana Okafor, Urgent, draft waiting), five people held back with a reason each, one follow-up three days late (Marcus Lee) and four posts for the week: one ready, one unapproved with a placeholder, one blocked, one with no draft. `skills/weekly-brief/examples/brief.md` is that output.

## Rules

- Every figure comes from the user's files. No benchmark, no assumed rate.
- Weights, gates and windows are Koka defaults and the operator file can change them.
- **Human gate.** Nothing is sent, posted, connected, commented or edited.

## Routing

- Convert an export first → `skills/connect-source`
- Edit thresholds or autonomy → `skills/operator-setup`
- Draft the actions → `skills/dm-scripts`, `skills/first-touch`, `skills/linkedin-comment-warmer`
- Put it on a schedule → `skills/operator`

<!-- provenance:begin -->
<!-- canary: KSK-47818b7e-weekly-brief -->
> **Koka Sexton GTM Skills** · `weekly-brief` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
