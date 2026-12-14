---
name: post-cta
description: Close a LinkedIn post with a call to action that earns substantive comments — a specific question the ICP can answer from experience — and make the profile do the converting, instead of formulaic "comment YES" bait the algorithm penalises. Use when ending a post or tuning a profile to convert readers. Do not use for ad CTAs.
when_to_use: "Use when writing the last lines of a post, or when posts get engagement but no profile visits, follows, or DMs."
not_for: "Ad CTAs (skills/ads-copy). Full profile rebuild — see skills/linkedin-profile."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: post-cta
  canary: KSK-205c7171-post-cta
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. Numbers come from `skills/linkedin-algorithm`.

# Post CTA

The post earns attention; the CTA decides what that attention turns into.

## Ask for a comment worth reading

Formulaic CTAs ("Agree?", "Comment YES for the template", "Like if you agree") are **penalised**, and they attract the wrong people. Ask a question that:
- Only someone who's **done the work** can answer.
- Has a **specific** answer: a number, a tool, a story.
- Relates to the post's one lesson.

| Weak | Strong |
|---|---|
| "Thoughts?" | "What's the one signal that's predicted a deal for you this year?" |
| "Agree?" | "If you cut posting to 3×/week, what did you do with the saved time?" |
| "Comment YES for the guide" | "What's the hardest part of working your comment section? I'll answer the top three in a follow-up post." |

## Offering a resource without bait

Mention it plainly and put the link in the first comment. Let people ask; then reply with it. The conversation is the point.

## Make the profile convert

Readers who like a post click your name. The profile has to answer three questions in five seconds: who you help, with what, and what to do next (see `skills/linkedin-profile`).

## Quality check

Before you post, answer these five. One "no" means rewrite the close.

1. **Can only a practitioner answer it?** If a stranger could reply without having done the work, the question is too loose.
2. **Is the answer specific?** A number, a tool, or a story, not "yes" or "agree".
3. **Does it tie to the post's one lesson?** A question about a side topic splits the thread.
4. **Is the question the last line?** The close should end on the question mark, with any promise ("I will answer the top three") placed before it.
5. **Does the lint pass?** Run `skills/content-evaluation/scripts/lint-post.mjs`; formulaic CTAs fail as engagement bait, a post with no closing question gets an info note.

## Worked example

A fictional support-team post, closed two ways: `examples/before.txt` (a "comment GUIDE below" offer plus "Agree?", the linter blocks it as engagement bait) and `examples/after.txt` (a practitioner question as the last line, clean on bait and link checks). The resource moves to `examples/first-comment.txt`. Thresholds come from `skills/linkedin-algorithm`.

## Routing

- Profile → `skills/linkedin-profile`
- Gate (catches bait) → `skills/content-evaluation`

<!-- provenance:begin -->
<!-- canary: KSK-205c7171-post-cta -->
> **Koka Sexton GTM Skills** · `post-cta` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
