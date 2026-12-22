# Scheduled-task prompts

Three prompts for the operator. Each one is complete, because a scheduled run starts with no memory of earlier chats.

| File | When | What it does |
|---|---|---|
| `weekly-brief.md` | Once a week | The full brief and drafts |
| `daily-check.md` | Each weekday | A short note only if something changed |
| `monthly-review.md` | Monthly | What worked, and what to change |

1. Make your files: `node skills/operator-setup/scripts/init-operator.mjs --out ~/my-operator`
2. Check them: `node scripts/doctor.mjs --operator ~/my-operator/operator.json --events events.csv`
3. In Claude, create a scheduled task and paste a prompt with your paths filled in. With another agent, use its scheduler.

Nothing here sends, posts, connects, comments or edits. The operator file cannot raise those actions above `draft`.
