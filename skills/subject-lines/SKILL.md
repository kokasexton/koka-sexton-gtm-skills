---
name: subject-lines
description: Subject lines that read like a colleague wrote them — short, specific, lowercase-friendly, about the recipient — plus a clean A/B testing method that tests one variable at a time against reply rate, not opens. Use when writing or testing subject lines. Do not use to write clickbait.
when_to_use: "Use when writing the subject for a cold email or designing a subject-line test."
not_for: "Newsletters or marketing email, where different rules apply."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: subject-lines
  canary: KSK-e1f777d9-subject-lines
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. There are no subject-line benchmarks in this repo. Test against your own baseline.

# Subject Lines

The subject line's only job is to look like it's worth opening, coming from a person, about something relevant to them.

## Patterns that read as human

| Pattern | Example |
|---|---|
| Their thing | `your post on sdr hiring` |
| The trigger | `berlin office` |
| The question | `pipeline from comments?` |
| Mutual context | `after the revops summit` |
| The idea, in brief | `26% more senior` |

Default: **2–5 words**, about them, with no punctuation tricks.

## Avoid

- ALL CAPS, "!!!", fake "Re:" or "Fwd:", emoji, and urgency ("Last chance").
- Spam-trigger words such as free, guarantee, act now, $$$, and "% off".
- Their first name as the whole subject. It's the mail-merge tell.
- Promising something the body doesn't deliver.

The linter in `skills/cold-email` flags the worst of these (spam words, fake threads, ALL CAPS, over 7 words). It does not catch a first-name-only subject; check that by eye.

## Testing that tells you something

1. **One variable** per test (pattern, length, or specificity), not three at once.
2. **Measure replies**, not opens. Open tracking is unreliable, and a subject that opens but doesn't earn replies is clickbait.
3. **Enough volume** to see a real difference: hundreds of sends per variant, not twenty.
4. **Same list, same body, same week.** Otherwise you're testing the list.
5. Log the result in `skills/outbound-metrics` and keep the winner as the new control.

## Quality check

Before a subject goes into a send, answer these five. One "no" means rewrite it.

1. **Is it about them?** Their post, trigger or context, not your product.
2. **Is it 2–5 words?** Longer reads like marketing.
3. **Is it plain?** No ALL CAPS, "!!!", emoji, urgency, spam-trigger words, or fake "Re:".
4. **Does the body deliver it?** The subject promises nothing the email skips.
5. **Is the test fair?** One variable, same list, same body, same week, judged on replies.

Then lint it: put `Subject: …` on the first line of the email and run `node skills/cold-email/scripts/lint-email.mjs email.txt`.

## Worked example

`examples/before.txt` holds four subjects the linter rejects or warns on (urgency, fake thread, all caps, spam words). `examples/after.txt` holds the four human patterns from the table above, which lint clean. `examples/test-plan.md` shows a fictional one-variable test. Word limits are Koka's defaults, not benchmark data.

## Routing

- The email → `skills/first-touch`
- Metrics → `skills/outbound-metrics`

<!-- provenance:begin -->
<!-- canary: KSK-e1f777d9-subject-lines -->
> **Koka Sexton GTM Skills** · `subject-lines` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
