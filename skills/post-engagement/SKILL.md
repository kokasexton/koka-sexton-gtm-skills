---
name: post-engagement
description: Run the comment section like a CRM — reply to every comment with substance, comment on ICP posts, and move warm commenters to DMs at the right moment without pitching. Grounded in the data that commenters are more senior than likers. Use after posting and for daily engagement. Do not use to run engagement pods.
when_to_use: "Use for replying to comments, building a daily commenting routine, and deciding when a comment thread becomes a DM."
not_for: "Engagement pods or automated commenting — both are penalised and fill the room with the wrong people."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: post-engagement
  canary: KSK-3eea6064-post-engagement
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. Numbers come from `skills/linkedin-algorithm`.

# Post Engagement

Comments are the CRM.

## What the data says

- Commenters are **44.2% Director+ vs 35.1% of likers** (**26% more senior**).
- **78% of comments are substantive** (40+ chars). People who comment are telling you something.
- **91.9% of engagers engage with only one creator;** a hardcore few show up repeatedly. That repeating list is the warmest audience in B2B.

## On your posts

- **Reply to every comment**, with substance: answer, add a detail, ask a follow-up. Never just "Thanks!"
- **Reply to the reply.** Threads extend dwell time and signal conversation.
- **Note who's in the room.** ICP commenters go on the list (see `skills/warm-list`).

## On other people's posts (15 minutes a day)

- Comment on posts from **ICP buyers and the creators they follow**, adding a real point.
- Leave 2–3 thoughtful comments, not 30 shallow ones.
- That builds familiarity before any outreach (see `skills/linkedin-outreach-campaign`; `skills/linkedin-comment-warmer` drafts the comment).

## From comment to DM

Move to a DM only when there's a reason:
- They asked a question that needs more than a comment.
- They've engaged 2–3 times (a regular).
- You have something specific to send them.

> Thanks for the point on staffing. You asked how teams your size handle it, so I've put together the breakdown. Want it?

Never pitch in the first DM.

## Quality check

Before you close the thread, answer these five. One "no" means rewrite the reply.

1. **Does the reply add something?** An answer, a detail or a follow-up. "Thanks!" alone fails.
2. **Is it substantive?** Aim past 40 characters; most comments on the platform are (78%, see "What the data says").
3. **Does it end by inviting the next turn?** A question to the commenter extends the thread.
4. **Is the DM earned?** A question that needs more than a comment, 2-3 engagements, or something specific to send. One comment is not enough.
5. **Is the first DM free of a pitch?** No demo ask, no "15 minutes", no product line.

## Worked example

A fictional onboarding post with two comments, handled two ways: `examples/before.txt` (one-word replies and a demo ask after a single comment) and `examples/after.txt` (substantive replies that end on a question, and a DM sent only after the third engagement that offers the specific write-up the commenter asked about). `tests/post-engagement-examples.test.mjs` checks both. Numbers come from `skills/linkedin-algorithm`.

## Routing

- Score who engaged → `skills/warm-list`
- DMs and connection outreach → `skills/linkedin`

<!-- provenance:begin -->
<!-- canary: KSK-3eea6064-post-engagement -->
> **Koka Sexton GTM Skills** · `post-engagement` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
