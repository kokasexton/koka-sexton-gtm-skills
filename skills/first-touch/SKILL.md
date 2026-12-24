---
name: first-touch
description: The first cold email — built on one real signal, written in the observation → idea → ask shape, under ~120 words, with no calendar link. Includes four frameworks keyed to the signal you have, plus a pre-send checklist. Use for email 1. Do not use when there is no signal.
when_to_use: "Use when writing the opening email or first message to a prospect — for example off their recent post or a hiring announcement — and you have a signal to anchor it. Also use to say hi to a stranger without sounding like a bot, opening with something they shared."
not_for: "Follow-ups (skills/follow-up) or a list with no signal (skills/signal-sourcer)."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: first-touch
  canary: KSK-f51da38a-first-touch
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# First Touch

Email 1 has one job: earn a reply from someone who's never heard of you. The signal earns the first sentence. The idea earns the second. The ask has to be small enough to say yes to.

## Choose the framework by the signal you have

| You have… | Framework | Shape |
|---|---|---|
| Something they wrote or said | **Observation → Idea → Ask** | Quote the idea, add one, ask for their take |
| A trigger (hire, funding, launch) | **Trigger → Implication → Offer** | Name the event, what it usually means, a useful offer |
| A peer result in their world | **Peer → Pattern → Question** | What a similar team did, the pattern, "is this on your list?" |
| A clear, visible problem | **Problem → Cost → Fix-sized ask** | The problem in their words, its cost, offer the one-page fix |

## Template (Observation → Idea → Ask)

```
Subject: <3–5 words about them, lowercase is fine>

<Name>, <specific observation: what they did or said, and where>.

<One idea: a data point or pattern that connects to it, with its source>.

<One small ask, phrased as a question>?

<Your first name>
```

## Pre-send checklist

- [ ] The first sentence is about **them**, and it's true and checkable.
- [ ] Every number has a source.
- [ ] One ask, no calendar link, no attachment.
- [ ] Under ~120 words.
- [ ] `lint-email.mjs` passes (see `skills/cold-email`).
- [ ] A human read it before it sent.

## Quality check

Before the email goes out, answer these five. One "no" means rewrite it.

1. **Does the first sentence name something about them that is true and checkable?** A post, a hire, a launch. Not "love what you're doing".
2. **Did you pick the framework from the signal you actually have?** If you cannot name the signal, stop and go to `skills/signal-sourcer`.
3. **Does the idea connect to the signal?** If the second sentence would read the same for anyone, it is a pitch, not an idea.
4. **Is there one ask, small enough to say yes to, with no calendar link?**
5. **Does it pass `lint-email.mjs`, and did a human read it?**

## Worked example

A fictional first touch, before and after: `examples/before.txt` (an unfilled merge field, a template opener, slop, and a calendar link; the linter says DO NOT SEND) and `examples/after.txt` (Trigger → Implication → Offer: a visible hiring trigger, what it usually means, one question; the linter passes with no findings). Word limits are Koka's defaults, not benchmark data.

## Routing

- Next touches → `skills/follow-up`
- Subject line → `skills/subject-lines`
- Persona angle → `skills/atl-messaging`, `skills/btl-messaging`

<!-- provenance:begin -->
<!-- canary: KSK-f51da38a-first-touch -->
> **Koka Sexton GTM Skills** · `first-touch` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
