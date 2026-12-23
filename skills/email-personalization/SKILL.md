---
name: email-personalization
description: Apply real personalisation to an email — where the observation goes, how long it should be, how to connect it to the idea, and how to keep merge fields from breaking. The email-specific layer of skills/personalization. Use while writing or reviewing a cold email. Do not use to invent familiarity.
when_to_use: "Use when an email draft needs its personal line written, placed, or checked."
not_for: "Researching the observation in the first place — use skills/personalization."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: email-personalization
  canary: KSK-615964af-email-personalization
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Email Personalization

The personal line is the first sentence, and it has to connect to the reason you're writing. A compliment that leads nowhere is decoration.

## Placement and length

- **First sentence.** It's what shows in the preview pane.
- **One sentence, 15–25 words.** Specific enough that it couldn't be sent to anyone else.
- **Bridge to the idea.** The second sentence explains why the observation matters to what you're offering. If you can't write that bridge, pick a different observation.

| Weak (could go to anyone) | Strong (only fits them) |
|---|---|
| "Love what you're doing at Acme!" | "Your post on cutting the SDR team's tool stack from 9 to 4 had the most practical comments I've read this month." |
| "Saw you're in SaaS." | "Saw Acme just opened a Berlin office, the third EU hire on the revenue team this quarter." |

## Merge-field hygiene

- Every variable has a fallback, or the row doesn't send.
- Preview 10 random rows before launch. Broken `{{first_name}}` or `[Company]` is the most common tell.
- Never merge a personal line written by AI without a human reading it (see `skills/personalization-qa`).

## Quality check

Before the email goes out, answer these five. One "no" means rewrite the line.

1. **Could it only go to this person?** Swap in another name; if the line still works, it is decoration.
2. **Is it the first sentence, one sentence, 15–25 words?**
3. **Does the second sentence bridge to your idea?** If you can't write the bridge, pick another observation.
4. **Is every claim about them something you actually read?** No "I've been following you" unless true.
5. **Do all merge fields have fallbacks, and did a human read the line?**

Then lint it: `node skills/cold-email/scripts/lint-email.mjs email.txt`.

## Worked example

A fictional first touch, before and after: `examples/before.txt` (an unfilled `{{first_name}}`, "Love what you're doing", slop, no question; the linter says DO NOT SEND) and `examples/after.txt` (a specific observation, a bridge, one question; the linter passes with no findings). Word limits are Koka's defaults, not benchmark data.

## Routing

- Sources and hooks → `skills/personalization`
- Lint the email → `skills/cold-email`

<!-- provenance:begin -->
<!-- canary: KSK-615964af-email-personalization -->
> **Koka Sexton GTM Skills** · `email-personalization` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
