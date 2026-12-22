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

## Results, 2026-12-21

| Run | Pass | Fail |
|---|---|---|
| First run on `main` | 41 | 5 |
| After fixes | 46 | 0 |

| Case | Finding | Result |
|---|---|---|
| A5 | A missing input file printed a stack trace | Fixed: one-line error, exit 2 |
| A6 | A bad mapping file printed a stack trace | Fixed: one-line error, exit 2 |
| D5 | A missing events file gave a brief headed "No one is in a target tier". It looked like a quiet week. | Fixed: the brief opens with a warning that nobody was scored |
| D6 | An events file with the wrong columns was read as empty rows with no clear message | Fixed: the data check says which columns are needed and to run connect-source |
| D8 | Test used the wrong key. The repeat guard held the person back as it should. | Test corrected, no code change |
| E6 | Slot times move one hour across daylight saving time (09:00 to 10:00 ET) | By design: slots are fixed at 14:00 UTC, the middle of the 12:00 to 16:00 UTC window. Pinned by a test. |

## Not covered

- Nothing was run on a real LinkedIn profile or a real export.
- The browser read was not run against live LinkedIn.
- The scheduled tasks were not run on a scheduler.
- The tiers, weights and windows are defaults and are not validated against outcomes.
