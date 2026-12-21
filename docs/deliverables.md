# Deliverables map

Use this page to find, fast, which skill makes a deliverable and where its details are.

An agent can read the same data with the MCP tool `deliverable`, or in a terminal:

```
node scripts/deliverable.mjs                 # list all
node scripts/deliverable.mjs calendar        # one deliverable, by id
node scripts/deliverable.mjs "dm scripts"    # one deliverable, by words
```

The data is in [`deliverables.json`](../deliverables.json). A test checks every pointer on this page, so a moved heading or a missing file fails the build.

## The six launch deliverables

Run them in this order. Each step reads the files the earlier steps made.

| # | Deliverable | Skill | Reads | Makes | Details live in | Example |
|---|---|---|---|---|---|---|
| 0 | Read the profile (first step) | [`profile-read`](../skills/profile-read/SKILL.md) | your profile | `01-profile-snapshot.md` | [`linkedin-safety`](../skills/linkedin-safety/SKILL.md) | [01](../skills/linkedin-launch/examples/alex-rivera/01-profile-snapshot.md) |
| 2 | ICP definition + positioning statement | [`positioning-statement`](../skills/positioning-statement/SKILL.md) | 01 | `02-positioning.md` | [`define-icp`](../skills/define-icp/SKILL.md), [`linkedin-icp-definer`](../skills/linkedin-icp-definer/SKILL.md) | [02](../skills/linkedin-launch/examples/alex-rivera/02-positioning.md) |
| 3 | 3–5 content pillars with editorial direction | [`content-pillars`](../skills/content-pillars/SKILL.md) | 01, 02 | `03-pillars.md`, `pillars.json` | [`post-hooks`](../skills/post-hooks/SKILL.md), [`post-formats`](../skills/post-formats/SKILL.md), [`linkedin-algorithm`](../skills/linkedin-algorithm/SKILL.md) | [03](../skills/linkedin-launch/examples/alex-rivera/03-pillars.md) |
| 1 | Full LinkedIn profile rebuild | [`profile-rebuild`](../skills/profile-rebuild/SKILL.md) | 01, 02, 03 | `04-profile-rebuild.md` | [`linkedin-profile`](../skills/linkedin-profile/SKILL.md), [`linkedin-algorithm`](../skills/linkedin-algorithm/SKILL.md) | [04](../skills/linkedin-launch/examples/alex-rivera/04-profile-rebuild.md) |
| 5 | 30-day content calendar + posting schedule | [`content-calendar`](../skills/content-calendar/SKILL.md) | `pillars.json` | `05-calendar.md`, `05-calendar.csv` | [`post-scheduling`](../skills/post-scheduling/SKILL.md) | [05](../skills/linkedin-launch/examples/alex-rivera/05-calendar.md) |
| 4 | First month of posts, drafted and approved | [`month-of-posts`](../skills/month-of-posts/SKILL.md) | 03, 05 | `posts/`, `06-posts-review.md` | [`post-hooks`](../skills/post-hooks/SKILL.md), [`post-storytelling`](../skills/post-storytelling/SKILL.md), [`content-evaluation`](../skills/content-evaluation/SKILL.md) | [06](../skills/linkedin-launch/examples/alex-rivera/06-posts-review.md) |
| 6 | DM scripts for two key scenarios | [`dm-scripts`](../skills/dm-scripts/SKILL.md) | 01, 02 | `07-dm-scripts.md` | [`linkedin-outreach-campaign`](../skills/linkedin-outreach-campaign/SKILL.md), [`first-touch`](../skills/first-touch/SKILL.md), [`linkedin-safety`](../skills/linkedin-safety/SKILL.md) | [07](../skills/linkedin-launch/examples/alex-rivera/07-dm-scripts.md) |

The number in the first column is the item's place in the original six-item list. The table is in run order.

## The operate deliverable

| Deliverable | Skill | Reads | Makes | Example |
|---|---|---|---|---|
| Weekly brief from your own data | [`weekly-brief`](../skills/weekly-brief/SKILL.md) | `operator.json`, `events.csv` | the brief | [brief](../skills/weekly-brief/examples/brief.md) |

See the [operator guide](operator.md).

## Sources behind the claims

These are the published pieces the skills draw on. Each link is already cited inside the skill files.

- [LinkedIn's Algorithm Now Reads Your Profile](https://kokasexton.com/linkedin-profile-relevance-algorithm/) (Koka Sexton, Nov 2026): profile rebuild.
- [LinkedIn Profile Audit Framework](https://kokasexton.com/linkedin-profile-homepage-2026-audit/) (Koka Sexton, Jul 2026): profile rebuild.
- [LinkedIn Algorithm Report 2026](https://kokasexton.com/linkedin-algorithm-report-2026/) (Koka Sexton): pillars, calendar, posts.

## Which role pack has what

All three role packs (`sdr`, `founder`, `investor`) install the whole launch kit and the operator skills. Run `node scripts/install.mjs --pack <role>`.

## If a deliverable does not work

| Symptom | Check |
|---|---|
| The agent picks a different skill | Say the skill name: "Use content-calendar". |
| A step says an input file is missing | Run the step before it. The table shows what each step reads. |
| You need a number or rule behind a step | Open the "Details live in" skill. Use `node scripts/deliverable.mjs <id>` for the exact heading and line. |
