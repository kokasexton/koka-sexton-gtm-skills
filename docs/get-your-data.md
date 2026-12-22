# Get your data in

The operator runs on your own data. This page shows three ways to get it in. Choose the one that fits.

All three end in the same file: `events.csv`, with the columns `name, company, type, owner, date, title, fit, second_signal, profile_url`. Only `name`, `type` and `date` are required. The rest make the scoring better.

## Route 1: Read your own engagement from the page

Use this for reactions and comments on your own posts. LinkedIn has no export of who reacted, so the agent reads the list from the page.

1. Sign in to LinkedIn in the browser your agent controls (for example Claude in Chrome).
2. Say: "Read who reacted to my last post and make an events file."
3. The agent opens your post, opens the list of reactions, and reads each name and headline. It reads only. It does not press a reaction, follow, connect or message.
4. Check the date. LinkedIn shows only "3 weeks ago". The agent enters an estimated date and tells you which.

The agent can read only what you can see. It reads a few dozen people at a time. For a large list, use Route 2.

## Route 2: Use a file you already have

Use this for a CRM export, a follower export, a spreadsheet or an Apify dataset.

1. Export the file. Do not edit it.
2. Say: "Use my export at `<path>`."
3. The agent runs `normalize-events.mjs --suggest` and proposes which column is which.
4. You confirm the mapping once. It is saved in `sources.json` for the next run.
5. Every row it drops is listed with the reason. Read that list.

## Route 3: Type a list of names

Use this to try the system with no export.

1. Write one person on each line: name, company, headline, and what they did (liked, commented, replied, visited).
2. Say: "Make an events file from this list. I do not know the exact dates. Use this week."
3. The agent writes the file and marks the dates as approximate.

## After any route

1. Add fit: `node skills/connect-source/scripts/fit-score.mjs events.csv --operator operator.json > scored.csv`. It fills only empty cells and leaves a person with no headline blank.
2. Check the setup: `node scripts/doctor.mjs --operator operator.json --events scored.csv`.
3. Run the brief: say "Run my weekly brief."

## What to expect

Reactions are not pipeline. On a real profile, most people who react to a post are peers, students or people with no stated role. The fit score and the second-signal rule exist to separate them from buyers. If the brief shows few people to act on, that is the system working.
