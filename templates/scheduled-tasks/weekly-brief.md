# Weekly brief (scheduled task)

Run once a week, on the day in `cadence.brief_day`. Replace the three paths in angle brackets.

```
Run my operator. My operator file is <path to operator.json>. My events file is <path to events.csv>.
If the events file is more than 7 days old, tell me first and use my refresh steps in sources.json.
Convert any new export with skills/connect-source, then run skills/weekly-brief for today.
If a data check fails, say so at the top. Do not call an empty list a quiet week.
Draft the messages for "Act on these" with skills/dm-scripts. Log each draft in the ledger as drafted.
Do not send, post, connect, comment or edit anything.
Send me the brief and the drafts, and list what is waiting on me.
```

Check it first: `node scripts/doctor.mjs --operator <operator.json> --events <events.csv>`
