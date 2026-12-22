# Test plan: operator layer and launch kit

This plan tests what a user does, not how the code is built. Run it with `bash tests/functional/run.sh`. The unit and MCP tests run with `npm test`.

## Scope

| Area | What it must do |
|---|---|
| connect-source | Convert any export to one event shape. List every dropped row. Never guess. |
| operator-setup | Reject any file that raises send, post, connect, comment or profile edit above draft. |
| ledger | Append one valid line at a time. Refuse bad input and leave the file unchanged. Read past a corrupt line. |
| weekly-brief | Match the committed example. Say plainly when data is missing, stale or in the wrong shape. Never claim it sent anything. |
| content-calendar | Keep the rules: no repeat pillar, no Friday, no link post, no more than five a week. |
| month-of-posts | Mark a post ready only if it is approved and clean. |
| deliverable lookup | Return the right skill for an id or a phrase. Fail with a message, not a crash. |

## Method

Each case runs a command and checks the exit code and the output. Three kinds of case:

1. **Happy path.** The shipped examples give the pinned result.
2. **Bad input.** Empty file, header only, byte-order mark and Windows line endings, missing file, invalid JSON, wrong columns, bad date, bad status, unknown names.
3. **Safety.** Hard-stop actions, formula text in a name, a name with quotes and a line break, a person already contacted.

A "clean error" means a non-zero exit and a readable message with no stack trace.

## Cases

Cases are in `tests/functional/run.sh`, numbered A1 to H1. A is connect-source, B is the operator file, C is the ledger, D is the brief, E is the calendar, F is batch-lint, G is lookup and H is install.

## Rule

A test run reports. It does not change the code under test. Defects are recorded as findings. Cases that reproduce an open finding print `FINDING` and do not fail the run. Fixes are made in a separate change, after the run. When a fix ships, the case prints `PASS` and is moved to the passing set.

## Results, 2026-12-21

| Run | Pass | Open findings |
|---|---|---|
| Run on `main` | 41 | 5 (A5, A6, D5, D6 and D8, where D8 was a mistake in the test and is corrected) |
| Run after the fixes, 2026-12-22 | 48 | 0 |

| Case | Finding | Status |
|---|---|---|
| A5 | A missing input file prints a stack trace | Fixed: one-line error, exit 2 |
| A6 | A bad mapping file prints a stack trace | Fixed: one-line error, exit 2 |
| D5 | A missing events file gives a brief headed "No one is in a target tier". It looks like a quiet week. | Fixed: the brief says no people were scored and points to the data check |
| D6 | An events file with the wrong columns is read as empty rows with no clear message | Fixed: the brief names the missing columns and says to run connect-source |
| D8 | Test used the wrong key. The repeat guard holds the person back as it should. | Test corrected, no code issue |
| E6 | Slot times move one hour across daylight saving time (09:00 to 10:00 ET) | By design: slots are fixed at 14:00 UTC. Pinned by a test. |

## Live run, 2026-12-22

One run of the whole path on the owner's real LinkedIn profile, in the owner's signed-in Chrome, read only.

| Step | Result |
|---|---|
| Read the profile (headline, About, Featured, Experience, followers) | Passed |
| Read recent posts with impressions and reaction counts | Passed |
| Open the reactions list of one post and read twelve people | Passed. The list loads in a dialog. Page text skips it, so it is read from a screenshot. |
| Build snapshot, pillars and a 30-day calendar for the real profile | Passed: 18 posts, four pillars |
| Draft one post and lint it | Passed: verdict "SHIP WITH EDITS" for length, not ready until approved |
| Validate the operator file | Passed |
| Convert the twelve reactors with connect-source | Passed: the suggested mapping worked with no edits, 12 in, 12 out |
| Run the weekly brief | Found two defects, both open |

Defects found on real data (both fixed afterwards):

| Finding | Result |
|---|---|
| D9: a person with no company prints as "Name, : reason" | Fixed |
| D10: six people warming on one like are counted but not listed. A good-fit person with one like appears nowhere. | Fixed: they are listed with the move, and the brief prints how many people were scored in each tier |

Findings about the data, not the tools:

- Most of the twelve people were students or had no stated role. Reactions on a post do not mean buyers. The fit score does the work.
- LinkedIn gives no export of who reacted. The list was read from the page, and the reaction date is only "3 weeks ago", so the date was entered as an estimate.

## Not covered

- Only twelve reactors from one post were read. Comments, followers and profile viewers were not.
- The scheduled tasks were not run on a scheduler.
- The tiers, weights and windows are defaults and are not validated against outcomes.
