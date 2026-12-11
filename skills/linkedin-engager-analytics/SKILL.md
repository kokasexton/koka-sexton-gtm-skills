---
name: linkedin-engager-analytics
description: Analyze and score the engagers on a LinkedIn post — compute ICP match rate and surface the top buyer-fit profiles. Use for "who engaged with my post", "did any buyers see this", "ICP match rate". Do not use to rank a whole candidate pool.
when_to_use: "Use when a user shares a post (or asks about a recent one) and wants the engagers scored against their ICP."
not_for: "Ranking a full candidate pool — use linkedin-warm-list-builder."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: linkedin-engager-analytics
  canary: KSK-557a676e-linkedin-engager-analytics
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# LinkedIn Engager Analytics

Turn reactions and comments into buyer intelligence: what share of engagers match the ICP, and which ten are most worth warming.

## Steps

1. **Capture engagers** — reactors and commenters (public data only).
2. **Classify** each engager off their own headline: seniority, function, company, industry, region (never a self-reported label).
3. **Score** against the ICP → match rate plus tiers.
4. **Rank** the top profiles by fit × engagement depth.
5. **Report** the match rate, the seniority mix, and the top 10 with the evidence for each.

## What the data teaches

- **Commenters skew more senior than likers** — weight a comment far above a like.
- **Engagement clusters by company** — that's account-level intent, visible publicly.
- **Most engagers appear once.** The repeating few are the warmest audience in B2B.

## Quality check

Run every report through these before it goes to the user. Any "no" means redo it.

1. **Evidence?** Does every named profile show how they engaged, how often and how recently?
2. **Own headline?** Was each person classified off their own headline, not who they say they help? "Ex-VP", "assistant to the CEO" and "I help CEOs" are not buyers; a fractional exec is flagged, not hidden.
3. **Baseline?** Is the match rate set against the 1-in-3 Director+ baseline from `skills/linkedin-algorithm`, not shown as a bare percentage?
4. **Depth over count?** Do comments outrank reactions, and is "Great post!" kept below a substantive comment?
5. **Clusters?** Are 3+ engagers from one company called out as an account?
6. **True?** Is every figure from the user's own export? If there are too few engagers to say anything, say so rather than extrapolate.

## Output

A ranked engager list with per-person evidence — not just a match percentage.

## Worked example

`examples/report.md` is a fictional report built from the `warm-list` example export. Its figures are pinned to the engine by `tests/engager-analytics-examples.test.mjs`.

## Routing
- Run it on an export (classify, score, tier) → `warm-list`
- Rank them into a weekly plan → `linkedin-warm-list-builder`
- Research a top target → `linkedin-signal-stack`

<!-- provenance:begin -->
<!-- canary: KSK-557a676e-linkedin-engager-analytics -->
> **Koka Sexton GTM Skills** · `linkedin-engager-analytics` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
