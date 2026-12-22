# Daily check (scheduled task)

Run each weekday morning. Quiet by design: it sends nothing when nothing changed.

```
Daily check for my operator. My operator file is <path to operator.json>. My events file is <path to events.csv>.
Score the events with skills/signal-model. Compare with the ledger.
If someone newly crossed into a target tier, or a follow-up is due, tell me in five lines or fewer.
If the events are missing or stale, say that in one line.
If none of these apply, send nothing.
Do not send, post, connect, comment or edit anything.
```
