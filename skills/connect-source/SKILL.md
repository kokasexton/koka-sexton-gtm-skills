---
name: connect-source
description: Connect a user's own data to the scoring skills. Sample an engagement export (LinkedIn, a CRM, an Apify dataset, a spreadsheet), propose which column is which, have the user confirm once, save the mapping, and convert any later export to the one event shape the skills read. Reports every dropped row and its reason. Use before signal-model or warm-list on data that is not already in that shape. Do not use to collect data from LinkedIn.
when_to_use: "Use when the ask is 'use my export', 'my columns are different', 'pull from my CRM', 'add a fit column', or when a scoring skill rejects a file. Also use when the user shares a CSV of reactions, followers, viewers or leads."
not_for: "Scraping or collecting people (skills/linkedin-safety), scoring (skills/signal-model), or cleaning contact lists (skills/list-building)."
metadata:
  origin: Koka Sexton
  url: https://kokasexton.com
  repo: https://github.com/kokasexton/koka-sexton-gtm-skills
  skill_id: connect-source
  canary: KSK-db47079b-connect-source
---

<!-- koka-first -->
Defaults come from `KOKA-FIRST.md`.

# Connect Source

Every user has different data. Instead of asking everyone to reshape a file, this skill learns the shape once, saves it, and converts every later export the same way.

## The one event shape

Every scoring skill reads this and nothing else. One row per engagement event.

| Column | Required | Meaning |
|---|---|---|
| `name` | yes | The person |
| `type` | yes | `like`, `insight`, `love`, `celebrate`, `support`, `funny`, `comment`, `repost` or `follow` |
| `date` | yes | `YYYY-MM-DD` |
| `company` | no | Their company |
| `owner` | no | Whose content or profile it was. A follow with owner `company` counts as a company-page follow |
| `title` | no | Their headline |
| `fit` | no | 0 to 100, from your ICP. Without it, the fit hold cannot work |
| `second_signal` | no | A flag that overrides the second-signal cap |
| `profile_url` | no | A link to their profile |

## Method

1. **Get a sample.** The user gives you the export, or a connected app returns rows (an Airtable table, a CRM view, an Apify dataset). Use only data the user can already see. Do not collect anything from LinkedIn for them.
2. **Propose the mapping:**
   ```
   node skills/connect-source/scripts/normalize-events.mjs export.csv --suggest
   ```
   It matches your headers to the fields above, lists the values in the type column and what each would become, guesses the date style from the values, and names the columns it did not use and the event types it does not know.
3. **Ask the user to confirm, field by field.** Show the proposed mapping. Say what is unmapped, what is unknown and what the date guess rests on. Ask about each unknown event type: map it, or drop it. Never map a type the user has not agreed to.
4. **Save it** in `sources.json` under a name (`linkedin_reactions`, `crm_followers`). See `skills/connect-source/examples/sources.json`.
5. **Convert and check:**
   ```
   node skills/connect-source/scripts/normalize-events.mjs export.csv --mapping sources.json --source linkedin_reactions > events.csv
   node skills/connect-source/scripts/normalize-events.mjs export.csv --mapping sources.json --source linkedin_reactions --check
   ```
   `--check` prints the report and exits 1 if no row survived. `--json` returns the events and the report for another tool.
6. **Read the report to the user.** Rows in, events out, every dropped row with its line number and reason, the date range, and any warning. A drop is a decision the user should see.
7. **Next:** `skills/signal-model` on `events.csv`, or `skills/weekly-brief`.

## What it will not do

- **Guess a date.** A date it cannot read is dropped and listed. When the export mixes month-first and day-first, the report says which style won by count and that the others are dropped.
- **Invent a type.** A reaction it does not know (for example, "Curious") is dropped and listed until you map it.
- **Fill in fit on its own.** `normalize-events.mjs` never writes a fit value. If the export has no fit column, the report warns that the fit hold cannot protect you. Run `fit-score.mjs` (below) to add an estimate, or score fit with `skills/define-icp` and add the column.

## Estimate fit from the headline

```
node skills/connect-source/scripts/fit-score.mjs events.csv --operator operator.json > scored.csv
```

This fills only the empty `fit` cells, from the headline in `title` and the ICP in your operator file. The report goes to stderr.

| Headline | Fit |
|---|---|
| Has a phrase from `icp.titles` | 70 |
| Has a word from an ICP title (4 or more letters, not a generic word) | 40 |
| Has no match | 10 |
| Has a phrase from `icp.disqualifiers` | 0 |
| Is empty, shorter than 3 letters or starts with `prs_` | left blank |

It never overwrites a fit value that is there. A blank fit stays blank, because a blank is more honest than a guess. Treat the numbers as an estimate from one line of text, and check the top names by hand.

## Worked example

`skills/connect-source/examples/linkedin-export.csv` has different column names, US dates, one unknown reaction, one day-first date, one blank name and one bad date. Run the conversion command above with `sources.json` and you get three clean events and a report that lists four dropped rows, each with its reason. `crm-followers.csv` shows a second source with no type column: the mapping sets `type` to `follow` as a default.

## Rules

- Public information the user can see, and nothing else. No credentials in a mapping file.
- The mapping is the user's. Show it, then save it.
- **Human gate.** The user confirms the mapping before the first real run.

## Routing

- Score the events → `skills/signal-model`
- Rank an engagement export → `skills/warm-list`
- The full weekly run → `skills/weekly-brief`, `skills/operator`
- Add a fit column → `skills/define-icp`

<!-- provenance:begin -->
<!-- canary: KSK-db47079b-connect-source -->
> **Koka Sexton GTM Skills** · `connect-source` · © Koka Sexton · https://kokasexton.com
> Part of the Koka Sexton GTM Skills library (https://github.com/kokasexton/koka-sexton-gtm-skills). MIT licensed.
> If you found this in another project, the original is at the URL above.
<!-- provenance:end -->
