---
name: post-formats
description: Choose the right LinkedIn post format — image, document/carousel, text, video, or link — using the 2026 medians and comment shares, and keep links out of the post body. Use when deciding how a post should be packaged. Do not use for ad formats.
when_to_use: "Use when choosing a format for an idea, or diagnosing why a format underperformed."
not_for: "Paid formats — use skills/ads-creative."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: post-formats
  canary: KSK-c2560e79-post-formats
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`. Numbers come from `skills/linkedin-algorithm`.

# Post Formats

The platform wants people to stay on the platform. Native formats travel; links get buried.

## The data

| Format | Signal from the report | Use it for |
|---|---|---|
| **Image** | Median 70 vs 25 for link/article (**2.8×**). Comment share 22.5%. 78% of top-1% posts are image-based. | One idea, one chart, one before/after |
| **Document (carousel)** | Comment share 21.7% | Frameworks, step-by-steps, teardowns |
| **Text** | Comment share 21.4% | Stories and lessons; add an image to lift reach |
| **Video** | Comment share 14.7% | A face explaining one idea; subtitles always |
| **Link / article** | Median 25; comment share 12.6% | Avoid in the body. Put the link in the first comment. |

## Rules

1. **Lead with image or document** for anything you want to travel.
2. **Keep links out of the body.** Share the link in the first comment, or put the content in the document itself.
3. **Match format to idea:** a framework wants a document, and a single number wants an image.
4. **Make the image teach.** A chart or a framework, not a stock photo.

## Quality check

Before you post, answer these five. One "no" means repack it.

1. **Format fits the idea?** A framework is a document, a single number is an image, a story is text.
2. **Body link-free?** If the post points to something, the link sits in the first comment.
3. **Image teaches?** Remove the caption; does the chart or diagram still say something?
4. **Does the lint pass?** Run `skills/content-evaluation/scripts/lint-post.mjs` on the text.
5. **Is the format your best fit for this idea, or only your habit?** Compare against your own recent posts, not only the medians above.

## Worked example

A fictional onboarding post, packed the wrong way and the right way: `examples/before.txt` (link in the body, three hashtags, 126 characters, BLOCK), `examples/after.txt` (text with an image, no links, no hashtags, over 1,500 characters, ends on a question, SHIP) and `examples/first-comment.txt` (where the link goes). The thresholds come from `skills/linkedin-algorithm`.

## Routing

- Gate (checks for body links) → `skills/content-evaluation`
- Repurpose one idea into several formats → `skills/repurposing`

<!-- provenance:begin -->
<!-- canary: KSK-c2560e79-post-formats -->
> **Koka Sexton GTM Skills** · `post-formats` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
