---
name: linkedin-safety
description: Keep a LinkedIn account safe while doing outreach — why LinkedIn limits activity, a conservative warm-up ramp for new or quiet accounts, the behaviours that trigger restrictions, why automation tools risk the account, and what to do if restricted. Use before scaling LinkedIn outreach. Do not use to find ways around LinkedIn's limits.
when_to_use: "Use when starting or scaling manual LinkedIn outreach, warming up an account, or after a restriction warning."
not_for: "Evading LinkedIn's detection or limits. If a tactic needs to hide from LinkedIn, don't use it."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: linkedin-safety
  canary: KSK-97b25838-linkedin-safety
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. LinkedIn **doesn't publish exact limits** and changes them, so the numbers below are **Koka's conservative defaults**, not official figures.

# LinkedIn Safety

Your LinkedIn account is an asset that compounds: your network, your authority, your history. Don't risk it for a week of volume.

## What gets accounts restricted

- Lots of connection requests that **go unaccepted**, or that people mark "I don't know this person"
- Large invitation backlogs (many pending invites)
- Repetitive, identical messages sent quickly
- **Third-party automation** that clicks, scrapes, or sends as you. It's against LinkedIn's User Agreement.
- Sudden spikes in activity on a new or quiet account

## Warm-up ramp (conservative defaults)

| Week | Connection requests / day | Notes |
|---|---|---|
| 1 | ~5–10 | Mostly people who engaged with you |
| 2 | ~10–15 | Add signal-based targets |
| 3+ | ~15–20, staying well within LinkedIn's weekly invitation limit | Only if acceptance stays high |

Spread the activity through the day like a person would. Withdraw invites that have been pending for weeks.

## Keep acceptance high

Acceptance is the health metric. If it drops, **slow down and fix the targeting and the reason**, rather than pushing volume. Requests to people who engaged with you are accepted far more often than cold ones.

## If restricted

Stop all outreach, complete any verification LinkedIn asks for, remove any automation tools, and come back slowly with warm targets only.

## Quality check

Before you send a single request this week, answer these five. One "no" means fix the plan first.

1. **Is the daily number inside this week's ramp?** About 5-10 in week 1, 10-15 in week 2, 15-20 from week 3 on.
2. **Is every request sent by you, by hand?** Anything that clicks, scrapes, or sends as you is out.
3. **Does each request have a real reason?** A shared engagement or signal, not an identical note.
4. **Is the backlog under control?** Withdraw invites pending for weeks.
5. **Is acceptance holding?** If it fell, the next move is lower volume and better targeting, never more volume.

## Worked example

A fictional plan for a dormant account, before and after: `examples/before.md` (40 a day in week 1, a browser extension, one identical note, 300 pending invites, "raise volume if acceptance drops") and `examples/after.md` (the ramp, hand-sent, spread through the day, engaged people first, backlog withdrawn). The numbers are Koka's conservative defaults, not official LinkedIn limits.

## Routing

- The campaign → `skills/linkedin-outreach-campaign`
- Warm targets → `skills/warm-list`

<!-- provenance:begin -->
<!-- canary: KSK-97b25838-linkedin-safety -->
> **Koka Sexton GTM Skills** · `linkedin-safety` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
