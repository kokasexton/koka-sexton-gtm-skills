# Start here

Choose the track that matches your time.

## Track 1: See it work (1 minute)

```
git clone https://github.com/kokasexton/koka-sexton-gtm-skills && cd koka-sexton-gtm-skills
npm run demo
```

The demo runs the whole operator loop on sample data for a made-up seller. It prints who to act on, who is held back and why, what is due, and the posts for the week. It needs no keys and no network.

## Track 2: Run it on your data (10 minutes)

1. **Install.** `node scripts/setup.mjs --role founder --client claude-code` (or `sdr`, `investor`). It installs the skills, adds the MCP server and checks both.
2. **Restart your agent.**
3. **Set up your operator.** Say: "Set up my operator." The agent asks seven questions. Choose from the options it shows. If your agent has no question tool, it asks a numbered list.
4. **Bring your data.** See [get-your-data.md](get-your-data.md).
5. **Check.** `node scripts/doctor.mjs --operator ~/my-operator/operator.json --events events.csv`.
6. **Run.** Say: "Run my weekly brief."

## Track 3: Run it every week

1. Run `node scripts/setup.mjs --hook ~/my-operator/operator.json`. It prints a Claude Code SessionStart hook. Paste it into `.claude/settings.json`. When a session opens, your agent sees a short brief and offers help.
2. Copy a prompt from [templates/scheduled-tasks](../templates/scheduled-tasks/README.md) into a scheduled task. Fill in your paths.

## What it will not do

It will not send, post, connect, comment or edit your profile. It drafts. You do those steps. The operator file cannot raise those actions above `draft`.

## If something is wrong

Run `node scripts/doctor.mjs`. Each problem prints the fix.
