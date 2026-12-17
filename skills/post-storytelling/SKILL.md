---
name: post-storytelling
description: Structure the body of a LinkedIn post so people keep reading — one lesson, three proven structures (Problem→Agitate→Solve, Before→After→Bridge, Attention→Interest→Desire→Action), long-form with whitespace, and a close that invites a real reply. Use when a post has a hook and needs its body. Do not use for long-form articles off LinkedIn.
when_to_use: "Use when writing or restructuring the body of a LinkedIn post."
not_for: "Blog posts and pages built to be cited by AI (skills/ai-search-visibility)."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: post-storytelling
  canary: KSK-7937fcb6-post-storytelling
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. Numbers come from `skills/linkedin-algorithm`.

# Post Storytelling

Dwell time is a ranking signal. People keep reading a post that teaches one thing clearly, with room to breathe.

## What the data says

- **Long beats short:** 1,500+ char posts earn about 2× the median of short ones (74 vs ~40).
- **Whitespace:** line breaks lift engagement +72% (62 vs 36).
- **How-to and tactical posts:** median 69. AI/automation tops the topics (76). **Teach the shift, don't provoke.**

## Pick one lesson

Say it in one sentence before you write. If you can't, you don't have a post yet; you have a topic.

## Three structures

**Problem → Agitate → Solve.** For a mistake your audience makes.
> Name the problem → show what it costs (with a number) → the fix, as steps.

**Before → After → Bridge.** For a result.
> Where you or a client started → where it ended up → exactly what changed.

**Attention → Interest → Desire → Action.** For an idea or a framework.
> The surprising fact → why it's true → what it means for them → one thing to try.

## Craft rules

- One idea per line on mobile. Short paragraphs, generous breaks.
- **Specifics over adjectives.** "12 comments from Directors" beats "amazing engagement."
- Cite every number. Source it or cut it.
- **End with a real question** the ICP can answer from experience. That's how you get substantive comments (see `skills/post-cta`).

## Quality check

Before you hand the body to the gate, answer these five. One "no" means rewrite.

1. **Can you state the lesson in one sentence?** If not, you have a topic, not a post.
2. **Is it long enough to teach it?** Aim for 1,500+ characters; the lint warns below that.
3. **Is it broken into short paragraphs?** One idea per line on mobile.
4. **Is every claim a specific?** A number, a name of a step, a thing that changed. Adjectives alone fail.
5. **Does it end on a question only a practitioner can answer?** "Thoughts?" fails.

## Worked example

A fictional onboarding post written two ways: `examples/before.txt` (one wall of adjectives, no lesson, closes on "Thoughts?") and `examples/after.txt` (Before, After, Bridge: one lesson, three numbered steps, 1,500+ characters, ends on a practitioner question). The linter returns SHIP WITH EDITS for the first and a clean SHIP for the second. `tests/post-storytelling-examples.test.mjs` pins both. Thresholds come from `skills/linkedin-algorithm`.

## Routing

- Hook → `skills/post-hooks`
- Close → `skills/post-cta`
- Gate → `skills/content-evaluation`

<!-- provenance:begin -->
<!-- canary: KSK-7937fcb6-post-storytelling -->
> **Koka Sexton GTM Skills** · `post-storytelling` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
