---
name: follow-up
description: Touches 2 and 3 of a cold sequence — each adds something new (a data point, a teardown, a different angle) instead of "bumping this to the top of your inbox". Includes the value-rotation plan and a break-up note that doesn't guilt. Use after a first touch got no reply. Do not use after any reply — that's a conversation now.
when_to_use: "Use when email 1 got no reply and you're writing the next 1–2 touches."
not_for: "Anyone who replied, even with 'not now'. Respond to what they said instead."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: follow-up
  canary: KSK-108576b9-follow-up
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Follow-up

A follow-up that says "just following up" tells them you have nothing new. Every touch has to earn its place by adding value.

## The value-rotation plan

| Touch | Angle | Example |
|---|---|---|
| 1 | The signal (see `skills/first-touch`) | "Saw your post on rebuilding the SDR team…" |
| 2 | **New evidence**: a data point or a peer pattern | "One number that surprised me: commenters were 26% more senior than likers…" |
| 3 | **A useful asset + an easy out** | "Here's the 1-page teardown either way. If it's not a priority, I'll close the loop." |

Default spacing is 3–5 business days between touches. Reply in the same thread for touch 2. Touch 3 can be a new thread with a new subject.

## Rules

- **Never repeat the pitch.** Each touch must stand on its own.
- **Shorter each time.** Touch 3 can be three lines.
- **No guilt.** Don't write "I haven't heard back" or "Did you see my last email?"
- **Stop on any reply**, including "not now". Ask when you can check back, then honour it.
- **Switch channel, not volume.** If email is quiet, a genuine comment on their post beats a fourth email (see `skills/linkedin`).

## Quality check

Before touch 2 or 3 goes out, answer these five. One "no" means rewrite it.

1. **Does it add something new?** A data point, a peer pattern, or an asset, never a reminder.
2. **Could it stand alone?** Read without the earlier email, it still makes sense and does not repeat the pitch.
3. **Is it shorter than the last touch?** Touch 3 can be three lines.
4. **Is it guilt-free?** No "I haven't heard back", no "bumping this", no "did you see my last email".
5. **Has anyone replied?** If yes, stop the sequence and answer what they said.

Then lint it: `node skills/cold-email/scripts/lint-email.mjs email.txt --touch 2`.

## Worked example

A fictional touch 2, before and after: `examples/before.txt` (a "just following up" bump with a fake-thread subject, slop and "I haven't heard back"; the linter says DO NOT SEND) and `examples/after.txt` (one new observation tied to what Maria said, one question; the linter passes with no findings). Word limits are Koka's defaults, not benchmark data.

## Routing

- Revive later → `skills/re-engagement`
- Lint each touch → `skills/cold-email` (`--touch 2`, `--touch 3`)

<!-- provenance:begin -->
<!-- canary: KSK-108576b9-follow-up -->
> **Koka Sexton GTM Skills** · `follow-up` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
