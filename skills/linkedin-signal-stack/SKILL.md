---
name: linkedin-signal-stack
description: Research a prospect and build 5+ concrete, sourced signals that make outreach feel researched rather than templated. Use for "research this person", "build a signal stack", "what do I know before reaching out". Do not use to decide who to warm first.
when_to_use: "Use when a user names a prospect and wants context for personalized outreach."
not_for: "Deciding target order — use linkedin-warm-list-builder. Writing the message — use cold-email or personalization."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: linkedin-signal-stack
  canary: KSK-84f07991-linkedin-signal-stack
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# LinkedIn Signal Stack

For a target, assemble at least five specific, sourced signals — the raw material that makes a message feel written by someone paying attention. A message that references one real thing they said beats ten templated lines.

## Signal classes (aim for 5+ across these)

1. **Their own words** — a post or comment you actually read. Quote the idea, not the sentence.
2. **Engagement** — what they engage with, whose content, how deeply.
3. **Role & timing** — a new role, promotion, or fresh mandate (buyers in their first ~90 days build stacks).
4. **Company** — funding, launch, hiring surge, tech change, press.
5. **Shared thread** — a person, project, or community you both sit in.

## Rules

- Every signal needs a source (link + date). No source, no signal.
- Signals that map to the ICP's pains and triggers outrank trivia.
- Never imply you read something you didn't.

## Output

A signal stack per target: 5+ sourced signals, plus two or three angles they unlock for outreach.

## Quality check

Before you hand a stack to `personalization` or `cold-email`, answer these five. One "no" means go back to research.

1. **Are there five or more signals?** Fewer is a hunch, not a stack.
2. **Does every signal carry a link and a date?** No source, no signal.
3. **Do they span at least three of the five classes?** Five posts from one feed is one signal five times.
4. **Did you actually read what you cite?** Never imply you read something you didn't.
5. **Does it end in two or three angles tied to the ICP's pains?** A pile of facts with no angle is trivia.

## Worked example

A fictional prospect, researched two ways: `examples/before.md` (generic facts, no sources, one class, no angles) and `examples/after.md` (five dated, sourced signals across four classes, plus two angles). All names and links are invented.

## Routing
- Where each kind of signal comes from → `personalization-sources`, `signal-sourcer`
- Write with the stack → `personalization`, `cold-email`
- Warm them first → `linkedin-comment-warmer`

<!-- provenance:begin -->
<!-- canary: KSK-84f07991-linkedin-signal-stack -->
> **Koka Sexton GTM Skills** · `linkedin-signal-stack` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
